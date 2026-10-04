import type {HistoryResponse,HistoryPoint} from "./types";

export type MosShutdownObservation={id:string;timestamp:number;previousTimestamp:number;path:"charge"|"discharge";before:HistoryPoint;at:HistoryPoint;after:HistoryPoint|null};

export function findMosShutdowns(history:HistoryResponse):MosShutdownObservation[]{
  const points=history.points.filter(p=>Number.isFinite(p.timestamp)).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const connectionEvents=(history.connectionEvents??[]).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const outages=connectionEvents.filter(e=>e.type==="LOST").map(e=>({from:e.timestamp,to:connectionEvents.find(r=>r.type==="RESTORED"&&r.source===e.source&&r.timestamp>=e.timestamp)?.timestamp??Infinity}));
  for(const e of connectionEvents)if(e.type==="RESTORED"&&e.durationMs!=null&&e.durationMs>0)outages.push({from:e.timestamp-e.durationMs,to:e.timestamp});
  const continuous=(a:HistoryPoint,b:HistoryPoint)=>b.timestamp>a.timestamp&&b.timestamp-a.timestamp<=90_000&&!outages.some(e=>a.timestamp<e.to&&b.timestamp>=e.from);
  const result:MosShutdownObservation[]=[];
  for(let i=1;i<points.length;i++){
    const before=points[i-1],at=points[i];
    if(!continuous(before,at))continue;
    for(const [path,key] of [["charge","chargeMosEnabled"],["discharge","dischargeMosEnabled"]] as const){
      if(before[key]!==true||at[key]!==false)continue;
      const next=points[i+1];
      result.push({id:`${at.timestamp}-${path}`,timestamp:at.timestamp,previousTimestamp:before.timestamp,path,before,at,after:next&&continuous(at,next)?next:null});
    }
  }
  return result;
}
