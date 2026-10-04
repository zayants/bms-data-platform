import {describe,it,expect} from "vitest";
import {analyzeCellTrends} from "./cellTrends";
import {DEFAULT_COMPARISON_SETTINGS as settings} from "./periodComparison";
import {normalizeChartSettings} from "./chartSettings";
import {translator} from "./i18n";
import type {HistoryPoint,HistoryResponse} from "./types";
const day=86_400_000;
function history():HistoryResponse{
  const points:HistoryPoint[]=[];
  for(let d=0;d<10;d++)for(const offset of [0,10_000,20_000])points.push({timestamp:day*(d+1)+offset,currentA:-5,socPercent:70,temperatureC:25,packVoltageV:13.6,powerW:-68,deltaMv:20,balancing:false,alarmMask:0,cellsV:[d<5?3.39:3.37,3.4,3.4,3.4]});
  return {apiVersion:3,from:0,to:day*11,bucketMs:1000,sourceCount:points.length,pointCount:points.length,points};
}
describe("cell deviation trends",()=>{
  it("detects relative downward shift at matching conditions",()=>{
    const r=analyzeCellTrends(history(),settings);expect(r.days).toBe(10);expect(r.adequate).toBe(true);expect(r.cells[0].change).toBeCloseTo(-20);expect(r.cells[0].status).toBe("lower");expect(r.cells[1].status).toBe("stable");
  });
  it("does not classify small datasets or disabled temperature filtering",()=>{
    const h=history();h.points=h.points.slice(0,15);expect(analyzeCellTrends(h,settings).adequate).toBe(false);
    expect(analyzeCellTrends(history(),{...settings,temperatureFilterEnabled:false}).cells[0].status).toBe("insufficient");
  });
  it("rejects balancing, unstable load and out-of-range SOC",()=>{
    for(const field of ["balancing","currentA","socPercent"] as const){const h=history();h.points.forEach((p,i)=>{if(field==="balancing")p.balancing=true;else if(field==="currentA")p.currentA=i%3===0?-8:-5;else p.socPercent=10;});expect(analyzeCellTrends(h,settings).days).toBe(0);}
  });
  it("rejects snapshots during BMS loss and too sparse sampling",()=>{
    const h=history();h.connectionEvents=[{timestamp:0,type:"LOST",durationMs:null,bmsName:"BMS"}];expect(analyzeCellTrends(h,settings).days).toBe(0);
    h.connectionEvents=[];h.points=h.points.filter((_,i)=>i%3===0);expect(analyzeCellTrends(h,settings).days).toBe(0);
  });
  it("does not interpret common-mode pack voltage rise as relative deterioration",()=>{
    const h=history();h.points.forEach(p=>p.cellsV=[3.4,3.4,3.4,3.4].map(v=>v+(p.timestamp>=6*day?.1:0)));expect(analyzeCellTrends(h,settings).cells.every(c=>c.status==="stable")).toBe(true);
  });
  it("accepts frequent samples with a stable 20-second lead-in",()=>{
    const h=history();h.points=[];for(let seconds=0;seconds<30;seconds++)h.points.push({timestamp:day+seconds*1000,currentA:-5,socPercent:70,temperatureC:25,packVoltageV:13.6,powerW:-68,deltaMv:10,balancing:false,alarmMask:0,cellsV:[3.39,3.4,3.4,3.4]});expect(analyzeCellTrends(h,settings).days).toBe(1);
  });
  it("supports independent visibility and translated explanations",()=>{
    expect(normalizeChartSettings({historySections:{cellTrends:false}}).historySections.cellTrends).toBe(false);for(const lang of ["ru","uk"] as const)expect(translator(lang)("cellTrendMethod")).not.toBe(translator("en")("cellTrendMethod"));
  });
});
