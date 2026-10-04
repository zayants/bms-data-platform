import {describe,it,expect} from "vitest";
import {analyzeBalanceEffectiveness} from "./balanceEffectiveness";
import {normalizeChartSettings} from "./chartSettings";
import {translator} from "./i18n";
import type {HistoryPoint,HistoryResponse} from "./types";
function history():HistoryResponse{
  const points:HistoryPoint[]=[];
  for(let seconds=-60;seconds<720;seconds+=20){const delta=seconds<0?.05:seconds<660?.01:.03;points.push({timestamp:100_000+seconds*1000,currentA:5,temperatureC:25,cellsV:[3.4,3.4,3.4,3.4+delta],socPercent:95,packVoltageV:13.6,powerW:68,deltaMv:999,balancing:seconds>=0&&seconds<60,alarmMask:0});}
  return {apiVersion:3,from:0,to:1_000_000,bucketMs:20_000,sourceCount:points.length,pointCount:points.length,points};
}
describe("balancing session comparison",()=>{
  it("uses cell voltages, matches windows and checks later recurrence",()=>{
    const r=analyzeBalanceEffectiveness(history());expect(r).toHaveLength(1);expect(r[0].complete).toBe(true);expect(r[0].comparable).toBe(true);expect(r[0].before?.deltaMv).toBeCloseTo(50);expect(r[0].after?.deltaMv).toBeCloseTo(10);expect(r[0].reductionMv).toBeCloseTo(40);expect(r[0].followUp?.deltaMv).toBeCloseTo(30);
  });
  it("does not attribute changed current, temperature or voltage to balancing",()=>{
    for(const field of ["currentA","temperatureC","cellsV"] as const){const h=history();h.points.filter(p=>p.timestamp>=160_000).forEach(p=>{if(field==="currentA")p.currentA=10;else if(field==="temperatureC")p.temperatureC=30;else p.cellsV=p.cellsV!.map(v=>v+.1);});expect(analyzeBalanceEffectiveness(h)[0].reductionMv).toBeNull();}
  });
  it("labels sessions starting or ending outside the history incomplete",()=>{
    const h=history();h.points=h.points.filter(p=>p.timestamp>=100_000);expect(analyzeBalanceEffectiveness(h)[0].complete).toBe(false);
    h.points=h.points.filter(p=>p.timestamp<160_000);expect(analyzeBalanceEffectiveness(h)[0].end).toBeNull();
  });
  it("does not compare sessions across connection loss",()=>{
    const h=history();h.connectionEvents=[{timestamp:130_000,type:"LOST",durationMs:null,bmsName:"BMS"}];expect(analyzeBalanceEffectiveness(h).every(s=>!s.comparable)).toBe(true);
  });
  it("requires sufficiently detailed valid windows",()=>{
    const h=history();h.points=h.points.filter((_,i)=>i%3===0);expect(analyzeBalanceEffectiveness(h).every(s=>!s.comparable)).toBe(true);
    const bad=history();bad.points[0].cellsV=[NaN,3.4,3.4,3.5];expect(analyzeBalanceEffectiveness(bad)[0].comparable).toBe(false);
  });
  it("does not report follow-up after another balancing run",()=>{
    const h=history();h.points.find(p=>p.timestamp===300_000)!.balancing=true;expect(analyzeBalanceEffectiveness(h)[0].followUp).toBeNull();
  });
  it("has independent visibility and translations",()=>{
    expect(normalizeChartSettings({historySections:{balanceEffectiveness:false}}).historySections.balanceEffectiveness).toBe(false);
    for(const lang of ["ru","uk"] as const)expect(translator(lang)("balanceEffectMethod")).not.toBe(translator("en")("balanceEffectMethod"));
  });
});
