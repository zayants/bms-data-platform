import {describe,it,expect} from "vitest";
import {findMosShutdowns} from "./mosShutdownDiagnostics";
import {normalizeChartSettings} from "./chartSettings";
import {translator} from "./i18n";
import type {HistoryPoint,HistoryResponse} from "./types";
const p=(timestamp:number,chargeMosEnabled?:boolean|null,dischargeMosEnabled?:boolean|null):HistoryPoint=>({timestamp,chargeMosEnabled,dischargeMosEnabled,currentA:0,packVoltageV:13.6,powerW:0,socPercent:50,temperatureC:25,deltaMv:2,balancing:false,alarmMask:0,cellsV:[3.4,3.4,3.4,3.4]});
const h=(points:HistoryPoint[]):HistoryResponse=>({apiVersion:3,from:0,to:1_000_000,bucketMs:1000,sourceCount:points.length,pointCount:points.length,points});
describe("MOS shutdown snapshots",()=>{
  it("captures both explicit paths, before and continuous after",()=>{
    const history=h([p(0,true,true),p(1000,false,false),p(2000,false,false)]);
    const events=findMosShutdowns(history);expect(events).toHaveLength(2);expect(events.map(e=>e.path)).toEqual(["charge","discharge"]);expect(events[0].before).toEqual(history.points[0]);expect(events[0].after).toEqual(history.points[2]);expect(events[0].previousTimestamp).toBe(0);
  });
  it("does not mistake zero current, unknown state or repeated OFF for an event",()=>{
    expect(findMosShutdowns(h([p(0,true),p(1000,true)]))).toHaveLength(0);
    expect(findMosShutdowns(h([p(0,null),p(1000,false),p(2000,false)]))).toHaveLength(0);
  });
  it("supports repeated shutdowns only after permission was restored",()=>{
    expect(findMosShutdowns(h([p(0,true),p(1000,false),p(2000,false),p(3000,true),p(4000,false)]))).toHaveLength(2);
  });
  it("rejects crossings across outages, long gaps and duplicate timestamps",()=>{
    expect(findMosShutdowns(h([p(0,true),p(100_000,false)]))).toHaveLength(0);
    expect(findMosShutdowns(h([p(0,true),p(0,false)]))).toHaveLength(0);
    const history=h([p(1000,true),p(2000,false)]);history.connectionEvents=[{timestamp:500,type:"LOST",durationMs:null,bmsName:"BMS"}];expect(findMosShutdowns(history)).toHaveLength(0);
    history.connectionEvents=[{timestamp:2500,type:"RESTORED",durationMs:2000,bmsName:"BMS"}];expect(findMosShutdowns(history)).toHaveLength(0);
  });
  it("leaves after snapshot absent when the next sample is separated by an outage",()=>{
    const history=h([p(0,true),p(1000,false),p(2000,false)]);history.connectionEvents=[{timestamp:1500,type:"LOST",durationMs:null,bmsName:"BMS"}];expect(findMosShutdowns(history)[0].after).toBeNull();
  });
  it("migrates and persists visibility independently, with translations",()=>{
    expect(normalizeChartSettings({}).historySections.mosShutdowns).toBe(true);
    expect(normalizeChartSettings({historySections:{mosShutdowns:false}}).historySections.mosShutdowns).toBe(false);
    for(const lang of ["ru","uk"] as const)expect(translator(lang)("mosDiagMethod")).not.toBe(translator("en")("mosDiagMethod"));
  });
});
