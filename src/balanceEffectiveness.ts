import type {HistoryPoint,HistoryResponse} from "./types";

type WindowReading={deltaMv:number;currentA:number;temperatureC:number;medianVoltageV:number;count:number};
export type BalanceSessionObservation={start:number;end:number|null;complete:boolean;before:WindowReading|null;after:WindowReading|null;followUp:WindowReading|null;comparable:boolean;reductionMv:number|null;extremeCells:number[]};
const median=(values:number[])=>{const sorted=values.slice().sort((a,b)=>a-b);const mid=Math.floor(sorted.length/2);return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;};
const valid=(p:HistoryPoint)=>Number.isFinite(p.currentA)&&Number.isFinite(p.temperatureC)&&p.cellsV&&p.cellsV.length>=4&&p.cellsV.length<=32&&p.cellsV.every(v=>Number.isFinite(v)&&v>0&&v<6);
function comparable(a:WindowReading,b:WindowReading){
  const mode=(n:number)=>n>.1?1:n<-.1?-1:0;
  return mode(a.currentA)===mode(b.currentA)&&Math.abs(a.currentA-b.currentA)<=Math.max(1,Math.abs(a.currentA)*.1)&&Math.abs(a.temperatureC-b.temperatureC)<=2&&Math.abs(a.medianVoltageV-b.medianVoltageV)<=.02;
}

export function analyzeBalanceEffectiveness(history:HistoryResponse):BalanceSessionObservation[]{
  const points=history.points.filter(p=>Number.isFinite(p.timestamp)).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const connection=(history.connectionEvents??[]).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const outages=connection.filter(e=>e.type==="LOST").map(e=>({from:e.timestamp,to:connection.find(r=>r.type==="RESTORED"&&r.source===e.source&&r.timestamp>=e.timestamp)?.timestamp??Infinity}));
  for(const e of connection)if(e.type==="RESTORED"&&e.durationMs!=null&&e.durationMs>0)outages.push({from:e.timestamp-e.durationMs,to:e.timestamp});
  const continuous=(a:HistoryPoint,b:HistoryPoint)=>b.timestamp>a.timestamp&&b.timestamp-a.timestamp<=90_000&&!outages.some(e=>a.timestamp<e.to&&b.timestamp>=e.from)&&a.cellsV?.length===b.cellsV?.length;
  const lowerBound=(time:number)=>{let l=0,r=points.length;while(l<r){const m=(l+r)>>>1;if(points[m].timestamp<time)l=m+1;else r=m;}return l;};
  const window=(from:number,to:number,cellCount:number):WindowReading|null=>{
    const samples=points.slice(lowerBound(from),lowerBound(to));
    if(samples.length<3||samples.at(-1)!.timestamp-samples[0].timestamp<20_000||samples[0].timestamp-from>30_000||to-samples.at(-1)!.timestamp>30_000)return null;
    if(samples.some((p,i)=>!valid(p)||p.balancing!==false||p.cellsV!.length!==cellCount||i>0&&!continuous(samples[i-1],p)))return null;
    const currents=samples.map(p=>p.currentA),temps=samples.map(p=>p.temperatureC),cellMedians=samples.map(p=>median(p.cellsV!));
    const currentA=median(currents),temperatureC=median(temps),medianVoltageV=median(cellMedians);
    if(Math.max(...currents)-Math.min(...currents)>Math.max(1,Math.abs(currentA)*.1)||Math.max(...temps)-Math.min(...temps)>2||Math.max(...cellMedians)-Math.min(...cellMedians)>.02)return null;
    return {deltaMv:median(samples.map(p=>(Math.max(...p.cellsV!)-Math.min(...p.cellsV!))*1000)),currentA,temperatureC,medianVoltageV,count:samples.length};
  };
  const sessions:BalanceSessionObservation[]=[];
  const undisturbed=(from:number,to:number)=>{
    const samples=points.slice(lowerBound(from),lowerBound(to));
    return samples.length>0&&samples.every((p,i)=>valid(p)&&p.balancing===false&&(i===0||continuous(samples[i-1],p)));
  };
  let active:{start:number;observedStart:boolean;cells:Set<number>}|null=null;
  const finish=(end:number|null,complete:boolean)=>{
    if(!active)return;
    const count=points[lowerBound(active.start)]?.cellsV?.length??0;
    const before=complete?window(active.start-60_000,active.start,count):null;
    const after=complete&&end!=null&&undisturbed(end,end+90_000)?window(end+30_000,end+90_000,count):null;
    const followUp=complete&&end!=null&&undisturbed(end,end+11*60_000)?window(end+10*60_000,end+11*60_000,count):null;
    const matched=!!before&&!!after&&comparable(before,after);
    sessions.push({start:active.start,end,complete,before,after,followUp:after&&followUp&&comparable(after,followUp)?followUp:null,comparable:matched,reductionMv:matched?before!.deltaMv-after!.deltaMv:null,extremeCells:[...active.cells].sort((a,b)=>a-b)});
    active=null;
  };
  for(let i=0;i<points.length;i++){
    const p=points[i],previous=points[i-1],linked=!!previous&&continuous(previous,p)&&!!valid(previous)&&!!valid(p);
    if(active&&!linked)finish(null,false);
    if(!valid(p))continue;
    if(p.balancing===true){
      if(!active)active={start:p.timestamp,observedStart:linked&&previous.balancing===false,cells:new Set()};
      const min=Math.min(...p.cellsV!),max=Math.max(...p.cellsV!);
      p.cellsV!.forEach((v,index)=>{if(Math.abs(v-min)<=.001||Math.abs(v-max)<=.001)active!.cells.add(index+1);});
    }else if(p.balancing===false&&active)finish(p.timestamp,active.observedStart&&linked&&p.timestamp-active.start>=30_000);
    else if(active)finish(null,false);
  }
  if(active)finish(null,false);
  return sessions;
}
