import {describe,it,expect} from "vitest";
import {readFileSync} from "node:fs";
import {analyzeDiagnosticDataQuality} from "./diagnosticDataQuality";
import {createHistorySummary} from "./historyPeriodSummary";
import {normalizeChartSettings} from "./chartSettings";
import {translator} from "./i18n";
import type {HistoryResponse,HistoryPoint} from "./types";
const p=(timestamp:number):HistoryPoint=>({timestamp,currentA:-5,powerW:-68,packVoltageV:13.6,socPercent:70,temperatureC:25,balancing:false,chargeMosEnabled:true,dischargeMosEnabled:true,cellsV:[3.4,3.4,3.4,3.4],deltaMv:0,alarmMask:0});
const h=(points:HistoryPoint[]):HistoryResponse=>({apiVersion:3,from:0,to:300_000,bucketMs:1000,sourceCount:points.length,pointCount:points.length,points});
describe("diagnostic data quality",()=>{
  it("keeps independently stateful battery panels under distinct React keys",()=>{
    const source=readFileSync(new URL("./App.tsx",import.meta.url),"utf8");
    expect(source).toContain('<IdleVoltageDriftPanel key={`idle:${selectedBatteryKey}`}');
    expect(source).toContain('<CellTrendPanel key={`trend:${selectedBatteryKey}`}');
  });
  it("does not guess source coverage from displayed points",()=>{expect(analyzeDiagnosticDataQuality(h([p(0),p(1000)])).coverage).toBeNull();});
  it("uses only a full matching source summary",()=>{
    const history=h([p(0),p(1000)]),summary=createHistorySummary(0,300_000,[]);history.points.forEach(summary.add);history.periodSummary=summary.finish();expect(analyzeDiagnosticDataQuality(history).coverage).toBeCloseTo(1/3);
    history.periodSummary.approximate=true;expect(analyzeDiagnosticDataQuality(history).coverage).toBeNull();history.periodSummary.approximate=false;history.periodSummary.from=1;expect(analyzeDiagnosticDataQuality(history).coverage).toBeNull();
  });
  it("separates downsampling from unusually large intervals",()=>{
    const history=h([p(0),p(120_000),p(240_000)]);history.bucketMs=120_000;history.sourceCount=240;const r=analyzeDiagnosticDataQuality(history);expect(r.downsampled).toBe(true);expect(r.coarse).toBe(true);expect(r.gapCount).toBe(0);
    expect(analyzeDiagnosticDataQuality(h([p(0),p(1000),p(2000),p(200_000)])).gapCount).toBe(1);
  });
  it("counts actual BMS events, not gateway interruptions",()=>{
    const history=h([p(0),p(1000)]);history.connectionEvents=[{timestamp:100,type:"LOST",durationMs:null,bmsName:"BMS",source:"bms"},{timestamp:900,type:"RESTORED",durationMs:800,bmsName:"BMS",source:"bms"},{timestamp:1000,type:"LOST",durationMs:null,bmsName:"BMS",source:"gateway"}];const r=analyzeDiagnosticDataQuality(history);expect(r.outageCount).toBe(1);expect(r.outageMs).toBe(800);expect(r.comparablePairs).toBe(0);
  });
  it("counts invalid fields and missing MOS paths without zero substitution",()=>{
    const point=p(0);point.currentA=NaN;point.temperatureC=NaN;point.cellsV=[NaN,3.4,3.4,3.4];point.dischargeMosEnabled=null;const r=analyzeDiagnosticDataQuality(h([point]));expect(r.missingCurrent).toBe(1);expect(r.validCells).toBe(0);expect(r.readiness.mos).toBe("limited");expect(r.readiness.idle).toBe("missing");
  });
  it("flags sharp load and temperature steps in continuous pairs",()=>{
    const a=p(0),b=p(1000);b.currentA=-10;b.temperatureC=28;b.balancing=true;const r=analyzeDiagnosticDataQuality(h([a,b]));expect(r.loadChanges).toBe(1);expect(r.temperatureChanges).toBe(1);expect(r.balancingPoints).toBe(1);
  });
  it("handles empty data and invalid timestamps",()=>{const invalid=p(NaN),r=analyzeDiagnosticDataQuality(h([invalid]));expect(r.count).toBe(0);expect(r.readiness.cells).toBe("missing");expect(r.cadenceMs).toBeNull();});
  it("provides independently saved visibility and translated methodology",()=>{expect(normalizeChartSettings({historySections:{diagnosticDataQuality:false}}).historySections.diagnosticDataQuality).toBe(false);for(const lang of ["ru","uk"] as const)expect(translator(lang)("qualityMethod")).not.toBe(translator("en")("qualityMethod"));});
});
