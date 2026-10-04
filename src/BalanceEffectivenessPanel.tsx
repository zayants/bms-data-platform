import {useMemo} from "react";
import {EyeOff} from "lucide-react";
import {analyzeBalanceEffectiveness} from "./balanceEffectiveness";
import {translator,type Language} from "./i18n";
import type {HistoryResponse} from "./types";

export function BalanceEffectivenessPanel({history,language,t,onHide}:{history:HistoryResponse;language:Language;t:ReturnType<typeof translator>;onHide:()=>void}){
  const sessions=useMemo(()=>analyzeBalanceEffectiveness(history),[history]);
  const matched=sessions.filter(s=>s.comparable);
  const number=(n:number|null|undefined,d=1)=>n==null||!Number.isFinite(n)?"—":new Intl.NumberFormat(language,{maximumFractionDigits:d}).format(n);
  return <section className="panel balance-effectiveness-panel">
    <div className="panel-heading"><span>{t("balanceEffectTitle")}</span><button type="button" className="fullscreen-chart-button hide-chart-button" onClick={onHide} aria-label={t("hideChart")}><EyeOff/></button></div>
    <p>{t("balanceEffectHint")}</p>
    <p>{t("balanceEffectSessions")}: <strong>{sessions.length}</strong> · {t("balanceEffectMatched")}: <strong>{matched.length}</strong></p>
    {!sessions.length?<p role="status">{t("balanceEffectEmpty")}</p>:<div className="limiting-cells-table"><table><thead><tr>{["balanceEffectStart","balanceEffectDuration","balanceEffectBefore","balanceEffectAfter","balanceEffectChange","balanceEffectFollowUp","balanceEffectExtreme","balanceEffectConditions"].map(key=><th key={key}>{t(key as Parameters<typeof t>[0])}</th>)}</tr></thead><tbody>{sessions.slice(-100).reverse().map((s,i)=><tr key={`${s.start}-${i}`}><td>{new Date(s.start).toLocaleString(language)}</td><td>{s.end!=null?`${number((s.end-s.start)/60_000)} min`:"—"}</td><td>{number(s.before?.deltaMv)} mV</td><td>{number(s.after?.deltaMv)} mV</td><td>{number(s.reductionMv)} mV</td><td>{number(s.followUp?.deltaMv)} mV</td><td>{s.extremeCells.map(n=>`C${n}`).join(", ")||"—"}</td><td><details><summary>{t(!s.complete?"balanceEffectIncomplete":s.comparable?"balanceEffectComparable":"balanceEffectUnmatched")}</summary><p>{t("balanceEffectBefore")}: {number(s.before?.currentA)} A / {number(s.before?.temperatureC)} °C</p><p>{t("balanceEffectAfter")}: {number(s.after?.currentA)} A / {number(s.after?.temperatureC)} °C</p></details></td></tr>)}</tbody></table><small>{t("limitingCellsLastEvents")}</small></div>}
    <details className="period-summary-method"><summary>{t("resistanceDetails")}</summary><p>{t("balanceEffectMethod")}</p></details>
  </section>;
}
