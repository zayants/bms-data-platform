import {describe,it,expect} from "vitest";
import {analyzeIdleVoltageDrift,type IdleDriftSettings} from "./idleVoltageDrift";
import {normalizeChartSettings} from "./chartSettings";
import {translator} from "./i18n";
import type {HistoryPoint,HistoryResponse} from "./types";
const settings:IdleDriftSettings={maximumCurrentA:.1,settlingMinutes:30,minimumObservationMinutes:60};
function history():HistoryResponse{
  const points:HistoryPoint[]=[];
  for(let seconds=0;seconds<=150*60;seconds+=30)points.push({timestamp:100_000+seconds*1000,currentA:0,temperatureC:25,balancing:false,socPercent:70,packVoltageV:13.6,powerW:0,deltaMv:0,alarmMask:0,cellsV:[3.4-seconds/3600*.01,3.4,3.4,3.4]});
  return {apiVersion:3,from:0,to:10_000_000,bucketMs:30_000,sourceCount:points.length,pointCount:points.length,points};
}
describe("voltage drift at rest",()=>{
  it("waits for settling and calculates relative drift from endpoint windows",()=>{
    const r=analyzeIdleVoltageDrift(history(),settings);expect(r).toHaveLength(1);expect(r[0].from-r[0].start).toBe(30*60_000);expect(r[0].observedHours).toBe(2);expect(r[0].cells[0].relativeMvPerHour).toBeCloseTo(-10);expect(r[0].cells[1].relativeChangeMv).toBeCloseTo(0);
  });
  it("separates common-mode voltage movement from relative cell drift",()=>{
    const h=history();h.points.forEach(p=>p.cellsV=Array(4).fill(3.4-(p.timestamp-100_000)/3_600_000*.01));const r=analyzeIdleVoltageDrift(h,settings)[0];expect(r.cells.every(c=>Math.abs(c.relativeChangeMv)<.001)).toBe(true);expect(r.cells[0].changeMv).toBeLessThan(0);
  });
  it("does not compute rates through temperature changes",()=>{
    const h=history();h.points.filter(p=>p.timestamp>6_000_000).forEach(p=>p.temperatureC=28);const r=analyzeIdleVoltageDrift(h,settings)[0];expect(r.comparable).toBe(false);expect(r.cells[0].relativeMvPerHour).toBeNull();
  });
  it("resets settling on load or balancing",()=>{
    for(const field of ["currentA","balancing"] as const){const h=history();const p=h.points[150];if(field==="currentA")p.currentA=.3;else p.balancing=true;expect(analyzeIdleVoltageDrift(h,settings)).toHaveLength(0);}
  });
  it("does not bridge connection losses or missing points",()=>{
    const h=history();h.connectionEvents=[{timestamp:4_000_000,type:"LOST",durationMs:null,bmsName:"BMS"}];expect(analyzeIdleVoltageDrift(h,settings)).toHaveLength(0);
    const sparse=history();sparse.points=sparse.points.filter((_,i)=>i%4===0);expect(analyzeIdleVoltageDrift(sparse,settings)).toHaveLength(0);
  });
  it("requires temperatures, valid cell data and explicit balancing OFF",()=>{
    for(const kind of ["temperature","cells","balancing"]){const h=history();h.points.forEach(p=>{if(kind==="temperature")p.temperatureC=NaN;else if(kind==="cells")p.cellsV=[3.4,NaN,3.4,3.4];else p.balancing=undefined as unknown as boolean;});expect(analyzeIdleVoltageDrift(h,settings)).toHaveLength(0);}
  });
  it("rejects invalid settings and short intervals",()=>{
    expect(analyzeIdleVoltageDrift(history(),{...settings,maximumCurrentA:NaN})).toHaveLength(0);const h=history();h.points=h.points.slice(0,100);expect(analyzeIdleVoltageDrift(h,settings)).toHaveLength(0);
  });
  it("has independent visibility and localized methodology",()=>{
    expect(normalizeChartSettings({historySections:{idleVoltageDrift:false}}).historySections.idleVoltageDrift).toBe(false);for(const lang of ["ru","uk"] as const)expect(translator(lang)("idleDriftMethod")).not.toBe(translator("en")("idleDriftMethod"));
  });
});
