import {describe,it,expect} from "vitest";
import {createPeriodCellDiagnostics,DEFAULT_COMPARISON_SETTINGS,selectPeriodPulsePair,acceptedPulseEstimate,periodCoveragePercent,comparisonHistoryChanged} from "./periodComparison";
import type {HistoryPoint,PulseResistanceTestResult} from "./types";
const point=(timestamp:number,cellsV=[3.2,3.3,3.3,3.3],extra:Partial<HistoryPoint>={}):HistoryPoint=>({timestamp,cellsV,packVoltageV:13.1,currentA:-5,powerW:-65.5,socPercent:70,temperatureC:25,deltaMv:100,balancing:false,alarmMask:0,...extra});
const record=(completedAt:number,socPercent=50):PulseResistanceTestResult=>({completedAt,socPercent,temperatureC:25,baselineCurrentA:10,interruptedCurrentA:0,restoredCurrentA:10,interruptionMs:1000,cells:[1,2,3,4].map(index=>({index,estimateMOhm:1,fallingEdgeMOhm:1,returnEdgeMOhm:1,edgeDifferencePercent:0,quality:"HIGH"}))});
describe("period comparison",()=>{
  it("weights minimum frequency by elapsed time and splits tied minima",()=>{
    const stats=createPeriodCellDiagnostics(0,60_000,[],DEFAULT_COMPARISON_SETTINGS);
    stats.add(point(0,[3.2,3.2,3.3,3.3]));stats.add(point(30_000,[3.3,3.2,3.3,3.3]));stats.add(point(60_000));
    expect(stats.finish().minimumSharePercent).toEqual([25,75,0,0]);
    expect(stats.finish().observedMs).toBe(60_000);
  });
  it("excludes outages and long gaps, and returns no false zero when conditions do not match",()=>{
    const stats=createPeriodCellDiagnostics(0,300_000,[{timestamp:10_000,type:"LOST",source:"bms",durationMs:null,bmsName:"BMS"},{timestamp:20_000,type:"RESTORED",durationMs:10_000,bmsName:"BMS"}],DEFAULT_COMPARISON_SETTINGS);
    [0,30_000,300_000].forEach(t=>stats.add(point(t,undefined,{socPercent:30})));
    expect(stats.finish().observedMs).toBe(0);
    expect(stats.finish().medianDeltaMv).toBeNull();
    expect(stats.finish().matchedDays).toBe(0);
  });
  it("selects one closest measurement per day and does not mix cell configurations",()=>{
    const stats=createPeriodCellDiagnostics(0,90_000,[],DEFAULT_COMPARISON_SETTINGS);
    stats.add(point(0,undefined,{currentA:-5.4}));stats.add(point(30_000,[3.29,3.3,3.3,3.3]));stats.add(point(60_000,[3.1,3.3,3.3,3.3],{socPercent:NaN}));stats.add(point(90_000,[3.2,3.3,3.3,3.3,3.3]));
    expect(stats.finish().cellCount).toBe(4);
    expect(stats.finish().matchedDays).toBe(1);
    expect(stats.finish().medianDeltaMv).toBeCloseTo(10);
  });
  it("uses only a comparable pulse pair within the two requested periods",()=>{
    const pair=selectPeriodPulsePair([record(5),record(10,80),record(25)],{from:0,to:15},{from:20,to:30});
    expect(pair?.baseline.completedAt).toBe(5);
    expect(pair?.current.completedAt).toBe(25);
    expect(selectPeriodPulsePair([record(10,80),record(25)],{from:0,to:15},{from:20,to:30})).toBeNull();
  });

  it("does not require temperature when its filter is disabled",()=>{
    for(const temperatureFilterEnabled of [true,false]){
      const stats=createPeriodCellDiagnostics(0,60_000,[],{...DEFAULT_COMPARISON_SETTINGS,temperatureFilterEnabled});
      stats.add(point(0,undefined,{temperatureC:NaN}));
      expect(stats.finish().matchedDays).toBe(temperatureFilterEnabled?0:1);
    }
  });

  it("skips rejected and invalid latest pulse tests rather than hiding a usable pair",()=>{
    const rejected=record(29);rejected.cells.forEach(c=>{c.quality="REJECTED";});
    const invalid=record(28);invalid.cells.forEach(c=>{c.estimateMOhm=NaN;});
    const pair=selectPeriodPulsePair([record(5),record(23),invalid,rejected],{from:0,to:10},{from:20,to:30});
    expect(pair?.current.completedAt).toBe(23);
    expect(selectPeriodPulsePair([record(5),rejected],{from:0,to:10},{from:20,to:30})).toBeNull();
  });

  it("requires a valid common cell, not merely the same count",()=>{
    const a=record(5),b=record(25);
    a.cells.forEach(c=>{if(c.index!==1)c.quality="REJECTED";});
    b.cells.forEach(c=>{if(c.index!==2)c.quality="REJECTED";});
    expect(selectPeriodPulsePair([a,b],{from:0,to:10},{from:20,to:30})).toBeNull();
    b.cells[0].quality="MEDIUM";
    expect(selectPeriodPulsePair([a,b],{from:0,to:10},{from:20,to:30})).not.toBeNull();
    b.cells.forEach(c=>{c.index+=10;});
    expect(selectPeriodPulsePair([a,b],{from:0,to:10},{from:20,to:30})).toBeNull();
  });

  it("never displays rejected, nonfinite or nonpositive resistance estimates",()=>{
    expect(acceptedPulseEstimate(record(1).cells[0])).toBe(1);
    for(const estimateMOhm of [null,NaN,Infinity,0,-1])expect(acceptedPulseEstimate({...record(1).cells[0],estimateMOhm})).toBeNull();
    expect(acceptedPulseEstimate({...record(1).cells[0],quality:"REJECTED"})).toBeNull();
  });

  it("reports bounded coverage and detects outdated source records or ranges",()=>{
    expect(periodCoveragePercent(25,0,100)).toBe(25);
    expect(periodCoveragePercent(undefined,0,100)).toBe(0);
    expect(periodCoveragePercent(200,0,100)).toBe(100);
    expect(periodCoveragePercent(100,100,100)).toBe(0);
    const report={from:0,to:3_600_000,sourceCount:100};
    expect(comparisonHistoryChanged(report,{...report})).toBe(false);
    expect(comparisonHistoryChanged(report,{...report,sourceCount:101})).toBe(true);
    expect(comparisonHistoryChanged(report,{...report,from:60_001,to:3_660_001})).toBe(true);
  });
});
