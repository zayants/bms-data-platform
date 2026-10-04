import {describe,it,expect} from "vitest";
import {analyzeLimitingCells} from "./limitingCells";
import type {HistoryPoint,HistoryResponse,BmsProtectionSettings} from "./types";
const limits={cellOverVoltageProtectionV:3.65,cellUnderVoltageProtectionV:2.5} as BmsProtectionSettings;
const point=(timestamp:number,currentA:number,cellsV=[3.4,3.4,3.4,3.4]):HistoryPoint=>({timestamp,currentA,cellsV,packVoltageV:13.6,powerW:currentA*13.6,socPercent:50,temperatureC:25,deltaMv:0,balancing:false,alarmMask:0});
const history=(points:HistoryPoint[]):HistoryResponse=>({apiVersion:3,from:0,to:500_000,bucketMs:1000,sourceCount:points.length,pointCount:points.length,points});
describe("cells reaching battery limits",()=>{
  it("records the highest charge cell and observed pack Ah",()=>{
    const r=analyzeLimitingCells(history([point(0,0),point(1000,10),point(2000,10),point(3000,10,[3.65,3.4,3.4,3.4])]),limits);
    expect(r.events).toHaveLength(1);expect(r.events[0].cells).toEqual([1]);expect(r.events[0].completeSession).toBe(true);expect(r.events[0].observedAh).toBeCloseTo(20/3600);expect(r.counts.charge.get(1)).toBe(1);
  });
  it("records the lowest discharge cell, not the highest",()=>{
    const r=analyzeLimitingCells(history([point(0,-5),point(1000,-5,[3.3,2.49,3.2,3.1])]),limits);
    expect(r.events[0].direction).toBe("discharge");expect(r.events[0].cells).toEqual([2]);expect(r.events[0].completeSession).toBe(false);
  });
  it("captures a final zero-current sample",()=>{
    const r=analyzeLimitingCells(history([point(0,5),point(1000,0,[3.66,3.4,3.4,3.4])]),limits);
    expect(r.events).toHaveLength(1);expect(r.events[0].observedAh).toBeCloseTo(2.5/3600);
  });
  it("counts ties and suppresses chatter until 20mV recovery",()=>{
    const pts=[point(0,5),point(1000,5,[3.651,3.6505,3.4,3.4]),point(2000,5,[3.649,3.648,3.4,3.4]),point(3000,5,[3.652,3.6515,3.4,3.4]),point(4000,5),point(5000,5,[3.66,3.4,3.4,3.4])];
    const r=analyzeLimitingCells(history(pts),limits);expect(r.events).toHaveLength(2);expect(r.events[0].cells).toEqual([1,2]);
  });
  it("does not infer crossings through gaps or connection loss",()=>{
    expect(analyzeLimitingCells(history([point(0,5),point(100_000,5,[3.66,3.4,3.4,3.4])]),limits).events).toHaveLength(0);
    const h=history([point(0,5),point(1000,5,[3.66,3.4,3.4,3.4])]);h.connectionEvents=[{timestamp:500,type:"LOST",durationMs:null,bmsName:"BMS"}];expect(analyzeLimitingCells(h,limits).events).toHaveLength(0);
    h.points=[point(1000,5),point(2000,5,[3.66,3.4,3.4,3.4])];expect(analyzeLimitingCells(h,limits).events).toHaveLength(0);
  });
  it("rejects missing thresholds, invalid cells and changing pack size",()=>{
    expect(analyzeLimitingCells(history([]),null).thresholdsAvailable).toBe(false);
    for(const cells of [[NaN,3.66,3.4,3.4],[3.66,3.4,3.4],[3.66,3.4,3.4,3.4,3.4]])expect(analyzeLimitingCells(history([point(0,5),point(1000,5,cells)]),limits).events).toHaveLength(0);
  });
  it("does not treat SOC reset or constant overvoltage as a new crossing",()=>{
    const pts=[point(0,5,[3.66,3.4,3.4,3.4]),point(1000,5,[3.66,3.4,3.4,3.4])];pts[1].socPercent=100;
    expect(analyzeLimitingCells(history(pts),limits).events).toHaveLength(0);
  });
});
