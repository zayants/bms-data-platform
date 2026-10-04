import type { ConnectionHistoryEvent, HistoryPoint } from "./types";

export type HistoryPeriodSummary = {
  from: number; to: number; samples: number; observedMs: number;
  chargedAh: number; dischargedAh: number; chargedKWh: number; dischargedKWh: number;
  maxChargeA: number | null; maxDischargeA: number | null;
  maxTemperatureC: number | null; maxTemperature1C: number | null; maxTemperature2C: number | null;
  balancingMs: number; connectionLossCount: number; connectionLostMs: number;
  approximate: boolean;
};

/** Union of BMS outages, clipped to the period. Gateway outages do not stop phone logging. */
export function summaryOutages(events: ConnectionHistoryEvent[], from: number, to: number) {
  const sorted = events.filter(e => e.source !== "gateway" && Number.isFinite(e.timestamp))
    .sort((a,b) => a.timestamp-b.timestamp);
  const intervals: Array<{from:number;to:number}> = [];
  let lost: number | null = null;
  for (const event of sorted) {
    if (event.type === "LOST") { lost ??= event.timestamp; continue; }
    const start = lost ?? (event.durationMs != null && event.durationMs > 0 ? event.timestamp-event.durationMs : null);
    if (start != null && event.timestamp > start) intervals.push({from:start,to:event.timestamp});
    lost = null;
  }
  if (lost != null && lost < to) intervals.push({from:lost,to});
  const merged: typeof intervals = [];
  // Restorations reconstructed from duration can start before previously seen outages.
  for (const interval of intervals.sort((a,b)=>a.from-b.from||a.to-b.to)) {
    const previous=merged.at(-1);
    if (previous && interval.from <= previous.to) previous.to=Math.max(previous.to,interval.to);
    else merged.push({...interval});
  }
  return {
    intervals: merged.filter(i => i.to>from && i.from<to),
    count: merged.filter(i => i.from>=from && i.from<=to).length,
    duration: merged.reduce((sum,i) => sum+Math.max(0,Math.min(to,i.to)-Math.max(from,i.from)),0),
  };
}

// Area above zero of a linear segment; split at zero instead of cancelling charge against discharge.
function positiveArea(a:number,b:number,hours:number) {
  if (a>=0 && b>=0) return (a+b)/2*hours;
  if (a<=0 && b<=0) return 0;
  const positive=Math.max(a,b);
  return positive*positive/(2*Math.abs(b-a))*hours;
}
const finite=(value: number | null | undefined): value is number => value != null && Number.isFinite(value);
const maximum=(previous:number|null,value:number|null|undefined) => finite(value)?Math.max(previous??value,value):previous;

/** Streaming calculation: works on the full cache without retaining a year of records in RAM. */
export function createHistorySummary(from:number,to:number,events:ConnectionHistoryEvent[],options:{maxGapMs?:number;approximate?:boolean}={}) {
  const outage=summaryOutages(events,from,to);
  const result:HistoryPeriodSummary={from,to,samples:0,observedMs:0,chargedAh:0,dischargedAh:0,chargedKWh:0,dischargedKWh:0,maxChargeA:null,maxDischargeA:null,maxTemperatureC:null,maxTemperature1C:null,maxTemperature2C:null,balancingMs:0,connectionLossCount:outage.count,connectionLostMs:outage.duration,approximate:options.approximate??false};
  let previous:HistoryPoint|null=null, outageIndex=0;
  const add=(point:HistoryPoint)=>{
    if (!Number.isFinite(point.timestamp) || point.timestamp<from || point.timestamp>to) return;
    result.samples++;
    if(finite(point.currentA)) {
      result.maxChargeA=maximum(result.maxChargeA,Math.max(0,point.currentA));
      result.maxDischargeA=maximum(result.maxDischargeA,Math.max(0,-point.currentA));
    }
    result.maxTemperature1C=maximum(result.maxTemperature1C,point.temperature1C);
    result.maxTemperature2C=maximum(result.maxTemperature2C,point.temperature2C);
    for(const value of [point.temperatureC,point.temperature1C,point.temperature2C]) result.maxTemperatureC=maximum(result.maxTemperatureC,value);
    const a=previous;
    previous=point;
    if(!a) return;
    const elapsed=point.timestamp-a.timestamp;
    if(elapsed<=0 || elapsed>(options.maxGapMs??90_000)) return;
    while(outageIndex<outage.intervals.length && outage.intervals[outageIndex].to<=a.timestamp)outageIndex++;
    const gap=outage.intervals[outageIndex];
    if(gap && gap.from<point.timestamp && gap.to>a.timestamp) return;
    const powerA=finite(a.powerW)?a.powerW:a.currentA*a.packVoltageV;
    const powerB=finite(point.powerW)?point.powerW:point.currentA*point.packVoltageV;
    if(!finite(a.currentA)||!finite(point.currentA)||!finite(powerA)||!finite(powerB))return;
    const hours=elapsed/3_600_000;
    result.observedMs+=elapsed;
    result.chargedAh+=positiveArea(a.currentA,point.currentA,hours);
    result.dischargedAh+=positiveArea(-a.currentA,-point.currentA,hours);
    result.chargedKWh+=positiveArea(powerA,powerB,hours)/1000;
    result.dischargedKWh+=positiveArea(-powerA,-powerB,hours)/1000;
    if(a.balancing)result.balancingMs+=elapsed;
  };
  return {add,finish:()=>({...result})};
}
