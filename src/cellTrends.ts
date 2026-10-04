import {selectComparableCellSnapshots,type OperatingPointSettings} from "./operatingPointDiagnostics";
import {summaryOutages} from "./historyPeriodSummary";
import type {HistoryResponse} from "./types";
const median=(v:number[])=>{const s=v.slice().sort((a,b)=>a-b),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;};
export function analyzeCellTrends(history:HistoryResponse,settings:OperatingPointSettings){
  const points=history.points.filter(p=>Number.isFinite(p.timestamp)&&p.timestamp>=history.from&&p.timestamp<=history.to).slice().sort((a,b)=>a.timestamp-b.timestamp);
  const outages=summaryOutages(history.connectionEvents??[],history.from,history.to).intervals;
  let first=0;
  const stable=points.filter((p,i)=>{
    while(first<i&&points[first].timestamp<p.timestamp-60_000)first++;
    const group=points.slice(first,i+1);
    return group.length>=3&&p.timestamp-group[0].timestamp>=20_000&&group.every((s,j)=>s.balancing===false&&Number.isFinite(s.currentA)&&Number.isFinite(s.timestamp)&&Number.isFinite(s.socPercent)&&s.socPercent>=0&&s.socPercent<=100&&s.cellsV?.length===p.cellsV?.length&&s.cellsV?.every(v=>Number.isFinite(v)&&v>.5&&v<6)&&(!settings.temperatureFilterEnabled||Number.isFinite(s.temperatureC))&&(j===0||s.timestamp>group[j-1].timestamp&&s.timestamp-group[j-1].timestamp<=90_000))&&!outages.some(g=>group[0].timestamp<g.to&&p.timestamp>=g.from)&&Math.max(...group.map(s=>s.currentA))-Math.min(...group.map(s=>s.currentA))<=Math.max(.5,Math.abs(settings.targetCurrentA)*.05)&&Math.max(...group.map(s=>s.socPercent))-Math.min(...group.map(s=>s.socPercent))<=2;
  });
  const data=selectComparableCellSnapshots(stable,settings),days=data.snapshots.length;
  const size=Math.floor(days/3),early=data.snapshots.slice(0,size),late=data.snapshots.slice(-size);
  const span=days>1?data.snapshots.at(-1)!.timestamp-data.snapshots[0].timestamp:0;
  const adequate=days>=6&&span>=7*86_400_000&&settings.temperatureFilterEnabled;
  const cells=Array.from({length:data.cellCount},(_,index)=>{
    const before=size?median(early.map(s=>s.deviationsMv[index])):null,after=size?median(late.map(s=>s.deviationsMv[index])):null;
    const noise=size?Math.max(median(early.map(s=>Math.abs(s.deviationsMv[index]-before!))),median(late.map(s=>Math.abs(s.deviationsMv[index]-after!)))):0;
    const change=before!=null&&after!=null?after-before:null,threshold=Math.max(5,noise*3);
    return {cell:index+1,before,after,change,status:!adequate?"insufficient":change! < -threshold?"lower":change! > threshold?"higher":"stable"} as const;
  });
  return {days,spanDays:span/86_400_000,earlyDays:size,lateDays:size,adequate,cells};
}
