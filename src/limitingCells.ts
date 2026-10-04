import type {HistoryResponse,BmsProtectionSettings} from "./types";

export type CellLimitObservation={timestamp:number;direction:"charge"|"discharge";cells:number[];voltageV:number;thresholdV:number;currentA:number;socPercent:number|null;temperatureC:number|null;observedAh:number;completeSession:boolean};

/** Read-only threshold observations, not a diagnosis of the cause of MOS shutdown. */
export function analyzeLimitingCells(history:HistoryResponse,settings:BmsProtectionSettings|null|undefined){
  const high=settings?.cellOverVoltageProtectionV,low=settings?.cellUnderVoltageProtectionV;
  const events:CellLimitObservation[]=[];
  const counts={charge:new Map<number,number>(),discharge:new Map<number,number>()};
  if(!Number.isFinite(high)||!Number.isFinite(low)||low!<=0||high!<=low!)return {events,counts,thresholdsAvailable:false};
  const points=history.points.filter(p=>Number.isFinite(p.timestamp)).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const connectionEvents=(history.connectionEvents??[]).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const outages=connectionEvents.filter(e=>e.type==="LOST").map(e=>({from:e.timestamp,to:connectionEvents.find(r=>r.type==="RESTORED"&&r.source===e.source&&r.timestamp>=e.timestamp)?.timestamp??Infinity}));
  for(const e of connectionEvents)if(e.type==="RESTORED"&&e.durationMs!=null&&e.durationMs>0)outages.push({from:e.timestamp-e.durationMs,to:e.timestamp});
  let direction:"charge"|"discharge"|null=null,ah=0,complete=false,armed=true;
  for(let i=0;i<points.length;i++){
    const p=points[i],prev=points[i-1];
    const valid=Number.isFinite(p.currentA)&&p.cellsV&&p.cellsV.length>=4&&p.cellsV.length<=32&&p.cellsV.every(v=>Number.isFinite(v)&&v>0&&v<6);
    const continuous=!!prev&&p.timestamp>prev.timestamp&&p.timestamp-prev.timestamp<=90_000&&!outages.some(e=>prev.timestamp<e.to&&p.timestamp>=e.from)&&prev.cellsV?.length===p.cellsV?.length;
    if(!valid){direction=null;ah=0;complete=false;armed=true;continue;}
    const next=p.currentA>.1?"charge":p.currentA<-.1?"discharge":null;
    if(!continuous||(next!==direction&&next!==null)){
      ah=0;complete=continuous&&Number.isFinite(prev?.currentA)&&Math.abs(prev.currentA)<=.1;
      armed=true;direction=next;
      continue; // No inferred crossing across gaps or at the beginning of an observed session.
    }
    if(!direction)continue;
    ah+=(Math.abs(prev.currentA)+Math.abs(p.currentA))/2*(p.timestamp-prev.timestamp)/3_600_000;
    const voltage=direction==="charge"?Math.max(...p.cellsV!):Math.min(...p.cellsV!);
    const previousVoltage=direction==="charge"?Math.max(...prev.cellsV!):Math.min(...prev.cellsV!);
    const threshold=direction==="charge"?high!:low!;
    if(direction==="charge"?voltage<threshold-.02:voltage>threshold+.02)armed=true;
    const crossed=direction==="charge"?previousVoltage<threshold&&voltage>=threshold:previousVoltage>threshold&&voltage<=threshold;
    if(armed&&crossed){
      armed=false;
      const cells=p.cellsV!.flatMap((v,index)=>Math.abs(v-voltage)<=.001?[index+1]:[]);
      for(const cell of cells)counts[direction].set(cell,(counts[direction].get(cell)??0)+1);
      events.push({timestamp:p.timestamp,direction,cells,voltageV:voltage,thresholdV:threshold,currentA:p.currentA,socPercent:Number.isFinite(p.socPercent)?p.socPercent:null,temperatureC:Number.isFinite(p.temperatureC)?p.temperatureC:null,observedAh:ah,completeSession:complete});
    }
    if(next===null){direction=null;ah=0;complete=false;armed=true;}
  }
  return {events,counts,thresholdsAvailable:true};
}
