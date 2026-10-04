import {useMemo,useState} from "react";
import {EyeOff} from "lucide-react";
import {findMosShutdowns} from "./mosShutdownDiagnostics";
import {translator,type Language} from "./i18n";
import type {HistoryResponse,BmsProtectionSettings,HistoryPoint} from "./types";

export function MosShutdownPanel({history,settings,language,t,onHide,onShowGraph}:{history:HistoryResponse;settings:BmsProtectionSettings|null|undefined;language:Language;t:ReturnType<typeof translator>;onHide:()=>void;onShowGraph:(timestamp:number)=>void}){
  const observations=useMemo(()=>findMosShutdowns(history),[history]);
  const [selectedId,setSelectedId]=useState("");
  const visible=observations.slice(-100).reverse();
  const event=visible.find(e=>e.id===selectedId)??visible[0];
  const number=(n:number|null|undefined,d=2)=>n==null||!Number.isFinite(n)?"—":new Intl.NumberFormat(language,{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
  const state=(v:boolean|null|undefined)=>v===true?t("mosDiagOn"):v===false?t("mosDiagOff"):"—";
  const date=(n:number)=>new Date(n).toLocaleString(language);
  const fields:Array<[string,(p:HistoryPoint)=>string]>=[
    [t("limitingCellsCurrent"),p=>`${number(p.currentA)} A`],
    [t("mosDiagPackVoltage"),p=>`${number(p.packVoltageV)} V`],
    [t("limitingCellsSoc"),p=>`${number(p.socPercent,1)} %`],
    [t("limitingCellsTemperature"),p=>`${number(p.temperatureC,1)} °C`],
    [t("temperatureSensor1"),p=>`${number(p.temperature1C,1)} °C`],
    [t("temperatureSensor2"),p=>`${number(p.temperature2C,1)} °C`],
    [t("mosDiagImbalance"),p=>`${number(p.deltaMv,0)} mV`],
    [t("mosDiagBalance"),p=>state(p.balancing)],
    [t("mosDiagCharge"),p=>state(p.chargeMosEnabled)],
    [t("mosDiagDischarge"),p=>state(p.dischargeMosEnabled)],
    [t("mosDiagAlarmMask"),p=>Number.isFinite(p.alarmMask)?`0x${(p.alarmMask>>>0).toString(16).toUpperCase()}`:"—"],
  ];
  const samples=event?[event.before,event.at,event.after]:[];
  const cells=Math.min(32,Math.max(0,...samples.map(p=>p?.cellsV?.length??0)));
  return <section className="panel mos-shutdown-panel">
    <div className="panel-heading"><span>{t("mosDiagTitle")}</span><button type="button" className="fullscreen-chart-button hide-chart-button" onClick={onHide} aria-label={t("hideChart")}><EyeOff/></button></div>
    <p>{t("mosDiagHint")}</p>
    {!event?<p role="status">{t("mosDiagEmpty")}</p>:<>
      <div className="mos-diag-controls"><label>{t("mosDiagSelect")}<select value={event.id} onChange={e=>setSelectedId(e.target.value)}>{visible.map(e=><option key={e.id} value={e.id}>{date(e.timestamp)} · {t(e.path==="charge"?"mosDiagCharge":"mosDiagDischarge")}</option>)}</select></label><button type="button" onClick={()=>onShowGraph(event.timestamp)}>{t("mosDiagShowGraph")}</button></div>
      <p>{t("mosDiagCount")}: {observations.length}. {t("mosDiagLast100")}</p>
      <p className="mos-diag-caution">{t("mosDiagUnknownCause")}</p>
      <p>{t("mosDiagInterval")}: {date(event.previousTimestamp)} — {date(event.timestamp)}</p>
      <div className="limiting-cells-table"><table><thead><tr><th>{t("mosDiagParameter")}</th>{["mosDiagBefore","mosDiagAt","mosDiagAfter"].map((key,i)=><th key={key}>{t(key as Parameters<typeof t>[0])}<br/>{samples[i]?date(samples[i]!.timestamp):"—"}</th>)}</tr></thead><tbody>{fields.map(([label,value])=><tr key={label}><th>{label}</th>{samples.map((p,i)=><td key={i}>{p?value(p):"—"}</td>)}</tr>)}{Array.from({length:cells},(_,i)=><tr key={`c${i}`}><th>C{i+1}</th>{samples.map((p,j)=><td key={j}>{number(p?.cellsV?.[i],3)} V</td>)}</tr>)}</tbody></table></div>
      <p>{t("mosDiagAvailableLimits")}: {t("mosDiagHigh")} {number(settings?.cellOverVoltageProtectionV,3)} V · {t("mosDiagLow")} {number(settings?.cellUnderVoltageProtectionV,3)} V · {t("mosDiagRecovery")} {number(event.path==="charge"?settings?.cellOverVoltageRecoveryV:settings?.cellUnderVoltageRecoveryV,3)} V</p>
    </>}
    <details className="period-summary-method"><summary>{t("resistanceDetails")}</summary><p>{t("mosDiagMethod")}</p></details>
  </section>;
}
