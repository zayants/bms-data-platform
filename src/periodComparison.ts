import type {HistoryPoint,HistoryResponse,ConnectionHistoryEvent,PulseResistanceCellResult,PulseResistanceTestResult} from "./types";
import {selectComparableCellSnapshots,type OperatingPointSettings,type ComparableCellSnapshot} from "./operatingPointDiagnostics";
import {summaryOutages} from "./historyPeriodSummary";
import {pulseTestsComparable} from "./pulseResistanceDiagnostics";

export const DEFAULT_COMPARISON_SETTINGS:OperatingPointSettings={targetCurrentA:5,currentToleranceA:.5,targetSocPercent:70,socTolerancePercent:2,temperatureFilterEnabled:true,targetTemperatureC:25,temperatureToleranceC:3};
export type PeriodCellDiagnostics={cellCount:number;observedMs:number;minimumSharePercent:number[];matchedDays:number;medianDeltaMv:number|null;medianDeviationsMv:Array<number|null>};
const median=(values:number[])=>{const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);return sorted.length?sorted.length%2?sorted[Math.floor(sorted.length/2)]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2:null;};

export function createPeriodCellDiagnostics(from:number,to:number,events:ConnectionHistoryEvent[],settings:OperatingPointSettings){
  const gaps=summaryOutages(events,from,to).intervals;
  const groups=new Map<number,{observedMs:number;minimumMs:number[];days:Map<number,ComparableCellSnapshot>}>();
  let previous:HistoryPoint|null=null,gapIndex=0;
  const cellsValid=(p:HistoryPoint)=>p.cellsV&&p.cellsV.length>=4&&p.cellsV.length<=32&&p.cellsV.every(v=>Number.isFinite(v)&&v>0);
  return {
    add(point:HistoryPoint){
      if(point.timestamp<from||point.timestamp>to||!Number.isFinite(point.timestamp))return;
      const a=previous;previous=point;
      if(!cellsValid(point))return;
      const count=point.cellsV!.length;
      let group=groups.get(count);
      if(!group){group={observedMs:0,minimumMs:Array(count).fill(0),days:new Map()};groups.set(count,group);}
      const match=selectComparableCellSnapshots([point],settings).snapshots[0];
      if(match){const day=Math.floor(point.timestamp/86_400_000),old=group.days.get(day);if(!old||match.score<old.score||match.score===old.score&&match.timestamp>old.timestamp)group.days.set(day,match);}
      if(!a||!cellsValid(a)||a.cellsV!.length!==count)return;
      const elapsed=point.timestamp-a.timestamp;
      if(elapsed<=0||elapsed>90_000)return;
      while(gapIndex<gaps.length&&gaps[gapIndex].to<=a.timestamp)gapIndex++;
      if(gaps[gapIndex]&&gaps[gapIndex].from<point.timestamp&&gaps[gapIndex].to>a.timestamp)return;
      const minimum=Math.min(...a.cellsV!);
      const ties=a.cellsV!.map((v,i)=>v===minimum?i:-1).filter(i=>i>=0);
      group.observedMs+=elapsed;
      for(const cell of ties)group.minimumMs[cell]+=elapsed/ties.length;
    },
    finish():PeriodCellDiagnostics{
      const best=[...groups].sort((a,b)=>b[1].observedMs-a[1].observedMs||b[1].days.size-a[1].days.size)[0];
      if(!best)return {cellCount:0,observedMs:0,minimumSharePercent:[],matchedDays:0,medianDeltaMv:null,medianDeviationsMv:[]};
      const [cellCount,group]=best,days=[...group.days.values()];
      return {cellCount,observedMs:group.observedMs,minimumSharePercent:group.minimumMs.map(ms=>group.observedMs?ms/group.observedMs*100:0),matchedDays:days.length,medianDeltaMv:median(days.map(p=>p.deltaMv)),medianDeviationsMv:Array.from({length:cellCount},(_,cell)=>median(days.map(p=>p.deviationsMv[cell])))};
    }
  };
}

export function acceptedPulseEstimate(cell:PulseResistanceCellResult|null|undefined):number|null {
  return cell && (cell.quality==="HIGH" || cell.quality==="MEDIUM") && cell.estimateMOhm!=null && Number.isFinite(cell.estimateMOhm) && cell.estimateMOhm>0 ? cell.estimateMOhm : null;
}

export function selectPeriodPulsePair(records:PulseResistanceTestResult[],baseline:{from:number;to:number},current:{from:number;to:number}){
  records=records.filter(r=>r&&Array.isArray(r.cells)&&r.cells.length>0&&r.cells.every(c=>c&&Number.isInteger(c.index))&&new Set(r.cells.map(c=>c.index)).size===r.cells.length&&[r.completedAt,r.socPercent,r.temperatureC,r.baselineCurrentA].every(Number.isFinite));
  const before=records.filter(r=>r.completedAt>=baseline.from&&r.completedAt<=baseline.to).sort((a,b)=>b.completedAt-a.completedAt);
  const after=records.filter(r=>r.completedAt>=current.from&&r.completedAt<=current.to).sort((a,b)=>b.completedAt-a.completedAt);
  for(const latest of after)for(const earlier of before){
    if(!pulseTestsComparable(earlier,latest))continue;
    const baselineCells=new Map(earlier.cells.map(c=>[c.index,c]));
    if(!latest.cells.every(c=>baselineCells.has(c.index)))continue;
    // A pair must contain at least one accepted estimate for the same cell in both tests.
    if(latest.cells.some(c=>acceptedPulseEstimate(c)!=null&&acceptedPulseEstimate(baselineCells.get(c.index))!=null))return {baseline:earlier,current:latest};
  }
  return null;
}

export function periodCoveragePercent(observedMs:number|undefined,from:number,to:number):number {
  if(observedMs==null||!Number.isFinite(observedMs)||!Number.isFinite(from)||!Number.isFinite(to)||to<=from)return 0;
  return Math.max(0,Math.min(100,observedMs/(to-from)*100));
}

export function comparisonHistoryChanged(report:Pick<HistoryResponse,"from"|"to"|"sourceCount">,history:Pick<HistoryResponse,"from"|"to"|"sourceCount">):boolean {
  return report.sourceCount!==history.sourceCount || Math.abs(report.from-history.from)>60_000 || Math.abs(report.to-history.to)>60_000;
}
