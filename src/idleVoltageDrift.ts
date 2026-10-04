import type {HistoryResponse,HistoryPoint} from "./types";
export type IdleDriftSettings={maximumCurrentA:number;settlingMinutes:number;minimumObservationMinutes:number};
export const DEFAULT_IDLE_DRIFT_SETTINGS:IdleDriftSettings={maximumCurrentA:.1,settlingMinutes:60,minimumObservationMinutes:60};
export type IdleDriftSession={start:number;from:number;to:number;observedHours:number;maxCurrentA:number;temperatureSpanC:number;comparable:boolean;cells:Array<{cell:number;startV:number;endV:number;changeMv:number;relativeChangeMv:number;relativeMvPerHour:number|null}>};
const median=(v:number[])=>{const s=v.slice().sort((a,b)=>a-b),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;};
export function analyzeIdleVoltageDrift(history:HistoryResponse,settings:IdleDriftSettings):IdleDriftSession[]{
  if(!Number.isFinite(settings.maximumCurrentA)||settings.maximumCurrentA<.01||settings.maximumCurrentA>5||!Number.isFinite(settings.settlingMinutes)||settings.settlingMinutes<10||settings.settlingMinutes>240||!Number.isFinite(settings.minimumObservationMinutes)||settings.minimumObservationMinutes<20||settings.minimumObservationMinutes>1440)return [];
  const points=history.points.filter(p=>Number.isFinite(p.timestamp)&&p.timestamp>=history.from&&p.timestamp<=history.to).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const events=(history.connectionEvents??[]).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const outages=events.filter(e=>e.type==="LOST").map(e=>({from:e.timestamp,to:events.find(r=>r.type==="RESTORED"&&r.source===e.source&&r.timestamp>=e.timestamp)?.timestamp??Infinity}));
  for(const e of events)if(e.type==="RESTORED"&&e.durationMs!=null&&e.durationMs>0)outages.push({from:e.timestamp-e.durationMs,to:e.timestamp});
  const qualifies=(p:HistoryPoint)=>Number.isFinite(p.currentA)&&Math.abs(p.currentA)<=settings.maximumCurrentA&&p.balancing===false&&Number.isFinite(p.temperatureC)&&p.cellsV&&p.cellsV.length>=4&&p.cellsV.length<=32&&p.cellsV.every(v=>Number.isFinite(v)&&v>.5&&v<6)&&!outages.some(o=>p.timestamp>=o.from&&p.timestamp<o.to);
  const sessions:IdleDriftSession[]=[];
  let segment:HistoryPoint[]=[];
  const finish=()=>{
    if(!segment.length)return;
    const start=segment[0].timestamp,from=start+settings.settlingMinutes*60_000,to=segment.at(-1)!.timestamp;
    const observed=segment.filter(p=>p.timestamp>=from);
    if(to-from<settings.minimumObservationMinutes*60_000||observed.length<6){segment=[];return;}
    const early=observed.filter(p=>p.timestamp<from+5*60_000),late=observed.filter(p=>p.timestamp>to-5*60_000);
    const windowValid=(s:HistoryPoint[])=>s.length>=3&&s.at(-1)!.timestamp-s[0].timestamp>=20_000;
    if(!windowValid(early)||!windowValid(late)){segment=[];return;}
    const temperatureSpanC=observed.reduce((r,p)=>({min:Math.min(r.min,p.temperatureC),max:Math.max(r.max,p.temperatureC)}),{min:Infinity,max:-Infinity});
    const temperatureRange=temperatureSpanC.max-temperatureSpanC.min,comparable=temperatureRange<=2;
    const hours=(median(late.map(p=>p.timestamp))-median(early.map(p=>p.timestamp)))/3_600_000;
    const cells=Array.from({length:observed[0].cellsV!.length},(_,i)=>{
      const startV=median(early.map(p=>p.cellsV![i])),endV=median(late.map(p=>p.cellsV![i]));
      const relative=(samples:HistoryPoint[])=>median(samples.map(p=>(p.cellsV![i]-median(p.cellsV!))*1000));
      const relativeChangeMv=relative(late)-relative(early);
      return {cell:i+1,startV,endV,changeMv:(endV-startV)*1000,relativeChangeMv,relativeMvPerHour:comparable&&hours>0?relativeChangeMv/hours:null};
    });
    sessions.push({start,from,to,observedHours:(to-from)/3_600_000,maxCurrentA:observed.reduce((max,p)=>Math.max(max,Math.abs(p.currentA)),0),temperatureSpanC:temperatureRange,comparable,cells});
    segment=[];
  };
  for(const p of points){
    const prev=segment.at(-1);
    if(prev&&(p.timestamp<=prev.timestamp||p.timestamp-prev.timestamp>90_000||p.cellsV?.length!==prev.cellsV?.length||outages.some(o=>prev.timestamp<o.to&&p.timestamp>=o.from)))finish();
    if(!qualifies(p)){finish();continue;}
    segment.push(p);
  }
  finish();return sessions;
}
