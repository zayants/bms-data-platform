import {describe,it,expect} from "vitest";
import {createHistorySummary,summaryOutages} from "./historyPeriodSummary";
import type {HistoryPoint,ConnectionHistoryEvent} from "./types";
const point=(timestamp:number,currentA=10,extra:Partial<HistoryPoint>={}):HistoryPoint=>({timestamp,currentA,packVoltageV:50,powerW:currentA*50,socPercent:50,temperatureC:22,deltaMv:2,balancing:false,alarmMask:0,...extra});
const event=(timestamp:number,type:"LOST"|"RESTORED",extra:Partial<ConnectionHistoryEvent>={}):ConnectionHistoryEvent=>({timestamp,type,durationMs:null,bmsName:"BMS",...extra});
describe("period summary",()=>{
  it("integrates Ah and kWh and splits a change of sign at zero",()=>{
    const s=createHistorySummary(0,60_000,[]);
    s.add(point(0,10));s.add(point(60_000,-10));
    expect(s.finish().chargedAh).toBeCloseTo(10/240);
    expect(s.finish().dischargedAh).toBeCloseTo(10/240);
    expect(s.finish().chargedKWh).toBeCloseTo(500/240/1000);
  });
  it("excludes both long gaps and short known outages from energy and balancing",()=>{
    const s=createHistorySummary(0,300_000,[event(35_000,"LOST"),event(45_000,"RESTORED")]);
    [0,30_000,60_000,300_000].forEach(t=>s.add(point(t,10,{balancing:true})));
    expect(s.finish().observedMs).toBe(30_000);
    expect(s.finish().balancingMs).toBe(30_000);
    expect(s.finish().chargedAh).toBeCloseTo(10/120);
    expect(s.finish().connectionLostMs).toBe(10_000);
  });
  it("clips outages crossing the period and ignores gateway outages",()=>{
    const s=createHistorySummary(100,1000,[event(50,"LOST"),event(200,"RESTORED"),event(500,"LOST"),event(600,"LOST"),event(700,"RESTORED",{source:"gateway"})]);
    expect(s.finish().connectionLostMs).toBe(600);
    expect(s.finish().connectionLossCount).toBe(1);
  });
  it("can reconstruct an outage from a restoration duration",()=>{
    expect(createHistorySummary(100,1000,[event(400,"RESTORED",{durationMs:350})]).finish().connectionLostMs).toBe(300);
  });

  it("merges reconstructed outages sorted by start, even if a later restoration reaches farther back",()=>{
    const events=[event(100,"LOST"),event(200,"RESTORED"),event(300,"RESTORED",{durationMs:250})];
    expect(summaryOutages(events,0,400)).toEqual({intervals:[{from:50,to:300}],count:1,duration:250});
    expect(summaryOutages([...events].reverse(),125,250)).toEqual({intervals:[{from:50,to:300}],count:0,duration:125});
  });
  it("reports both temperature sensors and never treats a missing interval as zero usage",()=>{
    const s=createHistorySummary(0,100_000,[]);
    s.add(point(0,-8,{temperature1C:25,temperature2C:39}));s.add(point(30_000,-12,{powerW:NaN,packVoltageV:NaN,temperature1C:27,temperature2C:null}));
    expect(s.finish().maxTemperatureC).toBe(39);
    expect(s.finish().maxTemperature1C).toBe(27);
    expect(s.finish().maxDischargeA).toBe(12);
    expect(s.finish().observedMs).toBe(0);
    expect(createHistorySummary(0,100,[]).finish().maxChargeA).toBeNull();
  });
});
