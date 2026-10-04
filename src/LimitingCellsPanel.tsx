import {useMemo} from "react";
import {EyeOff} from "lucide-react";
import {analyzeLimitingCells} from "./limitingCells";
import {translator,type Language} from "./i18n";
import type {HistoryResponse,BmsProtectionSettings} from "./types";

export function LimitingCellsPanel({history,settings,language,t,onHide}:{history:HistoryResponse;settings:BmsProtectionSettings|null|undefined;language:Language;t:ReturnType<typeof translator>;onHide:()=>void}){
  const report=useMemo(()=>analyzeLimitingCells(history,settings),[history,settings]);
  const number=(n:number|null,d=2)=>n==null?"—":new Intl.NumberFormat(language,{maximumFractionDigits:d,minimumFractionDigits:d}).format(n);
  return <section className="panel limiting-cells-panel">
    <div className="panel-heading"><span>{t("limitingCellsTitle")}</span><button type="button" className="fullscreen-chart-button hide-chart-button" onClick={onHide} aria-label={t("hideChart")}><EyeOff/></button></div>
    <p>{t("limitingCellsHint")}</p>
    {!report.thresholdsAvailable?<p role="status">{t("limitingCellsNoThresholds")}</p>:<>
      <div className="limiting-cells-ranking">{(["charge","discharge"] as const).map(direction=><div key={direction}><h3>{t(direction==="charge"?"limitingCellsCharge":"limitingCellsDischarge")}</h3>{report.counts[direction].size?<ol>{[...report.counts[direction]].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).map(([cell,count])=><li key={cell}>C{cell} — {count} {t("limitingCellsObservations")}</li>)}</ol>:<p>{t("limitingCellsNoEvents")}</p>}</div>)}</div>
      {!!report.events.length&&<div className="limiting-cells-table"><table><thead><tr>{["limitingCellsTime","limitingCellsMode","limitingCellsCell","limitingCellsVoltage","limitingCellsThreshold","limitingCellsCurrent","limitingCellsSoc","limitingCellsTemperature","limitingCellsAh"].map(key=><th key={key}>{t(key as Parameters<typeof t>[0])}</th>)}</tr></thead><tbody>{report.events.slice(-100).reverse().map((e,i)=><tr key={`${e.timestamp}-${i}`}><td>{new Date(e.timestamp).toLocaleString(language)}</td><td>{t(e.direction==="charge"?"limitingCellsCharge":"limitingCellsDischarge")}</td><td>{e.cells.map(n=>`C${n}`).join(", ")}</td><td>{number(e.voltageV,3)} V</td><td>{number(e.thresholdV,3)} V</td><td>{number(e.currentA)} A</td><td>{number(e.socPercent,1)} %</td><td>{number(e.temperatureC,1)} °C</td><td>{number(e.observedAh)} Ah{!e.completeSession?" *":""}</td></tr>)}</tbody></table><small>{t("limitingCellsLastEvents")}</small></div>}
    </>}
    <details className="period-summary-method"><summary>{t("resistanceDetails")}</summary><p>{t("limitingCellsMethod")}</p></details>
  </section>;
}
