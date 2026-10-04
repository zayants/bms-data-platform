import {useMemo} from "react";
import {EyeOff} from "lucide-react";
import {analyzeDiagnosticDataQuality} from "./diagnosticDataQuality";
import {translator,type Language} from "./i18n";
import type {HistoryResponse} from "./types";
export function DiagnosticDataQualityPanel({history,language,t,onHide}:{history:HistoryResponse;language:Language;t:ReturnType<typeof translator>;onHide:()=>void}){
  const report=useMemo(()=>analyzeDiagnosticDataQuality(history),[history]);
  const n=(v:number|null,d=1)=>v==null?"—":new Intl.NumberFormat(language,{maximumFractionDigits:d}).format(v);
  const cards=[
    [t("qualityCoverage"),report.coverage==null?t("qualityUnknownCoverage"):`${n(report.coverage)} %`],
    [t("qualityCadence"),report.cadenceMs==null?"—":`${n(report.cadenceMs/1000)} s`],
    [t("qualityOutages"),`${report.outageCount} · ${n(report.outageMs/60_000)} min`],
    [t("qualityLargeIntervals"),`${report.gapCount} · ${n(report.gapTotalMs/60_000)} min`],
    [t("qualityLoadChanges"),`${report.loadChanges} / ${report.comparablePairs}`],
    [t("qualityTemperatureChanges"),String(report.temperatureChanges)],
    [t("qualityBalanceSamples"),`${report.balancingPoints} / ${report.count}`],
    [t("qualityCellSamples"),`${report.validCells} / ${report.count}`],
  ];
  const functions=[["limitingCellsTitle",report.readiness.cells],["mosDiagTitle",report.readiness.mos],["balanceEffectTitle",report.readiness.balance],["cellTrendTitle",report.readiness.trends],["idleDriftTitle",report.readiness.idle]] as const;
  return <section className="panel diagnostic-quality-panel"><div className="panel-heading"><span>{t("qualityTitle")}</span><button type="button" className="fullscreen-chart-button hide-chart-button" onClick={onHide} aria-label={t("hideChart")}><EyeOff/></button></div><p>{t("qualityHint")}</p>{report.downsampled&&<p className="quality-notice">{t("qualityDownsampled")}</p>}{report.coarse&&<p className="quality-notice">{t("qualityCoarse")}</p>}<div className="period-summary-grid">{cards.map(([label,value])=><div className="period-summary-card" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className="limiting-cells-table"><table><thead><tr><th>{t("qualityFunction")}</th><th>{t("qualityInputs")}</th></tr></thead><tbody>{functions.map(([key,state])=><tr key={key}><td>{t(key)}</td><td>{t(state==="missing"?"qualityMissing":state==="limited"?"qualityLimited":"qualityAvailable")}</td></tr>)}</tbody></table></div><p>{t("qualityMissingFields")}: {t("current")} {report.missingCurrent} · SOC {report.missingSoc} · {t("temp")} {report.missingTemperature} · {t("balance")} {report.missingBalance} · MOSFET {report.missingMos}</p><details className="period-summary-method"><summary>{t("resistanceDetails")}</summary><p>{t("qualityMethod")}</p></details></section>;
}
