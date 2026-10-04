import {summaryOutages} from "./historyPeriodSummary";
import type {HistoryResponse} from "./types";
export function analyzeDiagnosticDataQuality(history:HistoryResponse){
  const points=history.points.filter(p=>Number.isFinite(p.timestamp)&&p.timestamp>=history.from&&p.timestamp<=history.to).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const steps=points.slice(1).map((p,i)=>p.timestamp-points[i].timestamp).filter(s=>s>0).sort((a,b)=>a-b);
  const m=Math.floor(steps.length/2),cadenceMs=steps.length?steps.length%2?steps[m]:(steps[m-1]+steps[m])/2:null;
  const gapLimitMs=Math.max(90_000,Number.isFinite(history.bucketMs)?history.bucketMs*3:0,(cadenceMs??0)*3);
  const gaps=steps.filter(s=>s>gapLimitMs);
  const cellsValid=(p:typeof points[number])=>p.cellsV&&p.cellsV.length>=4&&p.cellsV.length<=32&&p.cellsV.every(v=>Number.isFinite(v)&&v>.5&&v<6);
  const validCells=points.filter(cellsValid).length;
  const missingCurrent=points.filter(p=>!Number.isFinite(p.currentA)).length;
  const missingSoc=points.filter(p=>!Number.isFinite(p.socPercent)||p.socPercent<0||p.socPercent>100).length;
  const missingTemperature=points.filter(p=>!Number.isFinite(p.temperatureC)).length;
  const missingBalance=points.filter(p=>typeof p.balancing!=="boolean").length;
  const missingMos=points.filter(p=>typeof p.chargeMosEnabled!=="boolean"&&typeof p.dischargeMosEnabled!=="boolean").length;
  const missingChargeMos=points.filter(p=>typeof p.chargeMosEnabled!=="boolean").length;
  const missingDischargeMos=points.filter(p=>typeof p.dischargeMosEnabled!=="boolean").length;
  const outages=summaryOutages(history.connectionEvents??[],history.from,history.to);
  let loadChanges=0,temperatureChanges=0,comparablePairs=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dt=b.timestamp-a.timestamp;
    if(dt<=0||dt>90_000||outages.intervals.some(g=>a.timestamp<g.to&&b.timestamp>g.from))continue;
    if(Number.isFinite(a.currentA)&&Number.isFinite(b.currentA)){comparablePairs++;if(Math.abs(b.currentA-a.currentA)>Math.max(1,Math.abs(a.currentA)*.1))loadChanges++;}
    if(Number.isFinite(a.temperatureC)&&Number.isFinite(b.temperatureC)&&Math.abs(b.temperatureC-a.temperatureC)>2)temperatureChanges++;
  }
  const summary=history.periodSummary;
  const coverage=summary&&!summary.approximate&&summary.from===history.from&&summary.to===history.to&&Number.isFinite(summary.observedMs)&&history.to>history.from?Math.max(0,Math.min(100,summary.observedMs/(history.to-history.from)*100)):null;
  const downsampled=history.sourceCount>points.length||history.bucketMs>2000;
  const coarse=cadenceMs!=null&&cadenceMs>90_000;
  const input=(missing:number)=>!points.length||missing===points.length?"missing":missing>0||coarse?"limited":"available";
  return {count:points.length,validCells,missingCurrent,missingSoc,missingTemperature,missingBalance,missingMos,missingChargeMos,missingDischargeMos,cadenceMs,gapLimitMs,gapCount:gaps.length,gapTotalMs:gaps.reduce((a,b)=>a+b,0),outageCount:outages.count,outageMs:outages.duration,coverage,downsampled,coarse,loadChanges,temperatureChanges,comparablePairs,balancingPoints:points.filter(p=>p.balancing===true).length,readiness:{cells:input(points.length-validCells),mos:missingMos===points.length?"missing":missingChargeMos>0||missingDischargeMos>0||coarse?"limited":"available",balance:input(Math.max(points.length-validCells,missingBalance,missingTemperature)),trends:input(Math.max(points.length-validCells,missingCurrent,missingSoc,missingTemperature)),idle:input(Math.max(points.length-validCells,missingCurrent,missingTemperature,missingBalance))}};
}
