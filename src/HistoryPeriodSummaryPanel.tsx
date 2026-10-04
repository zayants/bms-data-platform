import {useMemo} from "react";
import {BatteryCharging,Clock3,EyeOff,PlugZap,Thermometer,Unplug,Waves,Zap} from "lucide-react";
import {createHistorySummary} from "./historyPeriodSummary";
import {translator,type Language} from "./i18n";
import type {HistoryResponse} from "./types";

export function HistoryPeriodSummaryPanel({history,language,t,onHide}:{history:HistoryResponse;language:Language;t:ReturnType<typeof translator>;onHide:()=>void}) {
  const data=useMemo(()=>{
    if(history.periodSummary)return history.periodSummary;
    const summary=createHistorySummary(history.from,history.to,history.connectionEvents??[],{approximate:true,maxGapMs:Math.max(90_000,history.bucketMs*3)});
    history.points.forEach(summary.add);
    return summary.finish();
  },[history]);
  const number=(value:number|null,digits=2)=>value==null?"—":new Intl.NumberFormat(language,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
  const duration=(ms:number)=>{
    const minutes=Math.floor(ms/60_000),hours=Math.floor(minutes/60);
    if(ms>0&&minutes===0)return `< 1 ${t("summaryMinutes")}`;
    return `${hours} ${t("summaryHours")} ${minutes%60} ${t("summaryMinutes")}`;
  };
  const hasIntervals=data.observedMs>0;
  const cards=[
    {id:"charge",icon:BatteryCharging,label:t("summaryCharged"),value:`${number(hasIntervals?data.chargedAh:null)} Ah`,detail:`${number(hasIntervals?data.chargedKWh:null,3)} kWh`},
    {id:"discharge",icon:Zap,label:t("summaryDischarged"),value:`${number(hasIntervals?data.dischargedAh:null)} Ah`,detail:`${number(hasIntervals?data.dischargedKWh:null,3)} kWh`},
    {id:"charge-peak",icon:PlugZap,label:t("summaryMaxCharge"),value:`${number(data.maxChargeA,1)} A`,detail:t("summaryRecordedPeak")},
    {id:"discharge-peak",icon:Zap,label:t("summaryMaxDischarge"),value:`${number(data.maxDischargeA,1)} A`,detail:t("summaryRecordedPeak")},
    {id:"temperature",icon:Thermometer,label:t("summaryMaxTemperature"),value:`${number(data.maxTemperatureC,1)} °C`,detail:[data.maxTemperature1C!=null?`${t("temperatureSensor1")}: ${number(data.maxTemperature1C,1)} °C`:null,data.maxTemperature2C!=null?`${t("temperatureSensor2")}: ${number(data.maxTemperature2C,1)} °C`:null].filter(Boolean).join(" · ")||t("summaryRecordedPeak")},
    {id:"balance",icon:Waves,label:t("summaryBalanceTime"),value:hasIntervals?duration(data.balancingMs):"—",detail:t("summaryRecordedState")},
    {id:"outages",icon:Unplug,label:t("summaryBmsOutages"),value:number(data.connectionLossCount,0),detail:`${t("summaryOutageTime")}: ${duration(data.connectionLostMs)}`},
    {id:"observed",icon:Clock3,label:t("summaryObservedTime"),value:duration(data.observedMs),detail:`${number(data.samples,0)} ${t("recordedSamples")}`},
  ];
  const date=(timestamp:number)=>new Date(timestamp).toLocaleString(language,{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
  return <section className="panel period-summary-panel" aria-label={t("periodSummaryTitle")}>
    <div className="panel-heading"><span>{t("periodSummaryTitle")}</span><button className="fullscreen-chart-button hide-chart-button" type="button" onClick={onHide} aria-label={t("hideChart")} title={t("hideChart")}><EyeOff/></button></div>
    <p className="period-summary-range">{date(data.from)} — {date(data.to)}</p>
    <div className="period-summary-grid">{cards.map(card=><div className={`period-summary-card ${card.id}`} key={card.id}><div><card.icon size={18}/><span>{card.label}</span></div><strong>{card.value}</strong><small>{card.detail}</small></div>)}</div>
    <details className="period-summary-method"><summary>{t("resistanceDetails")}</summary><p>{t("periodSummaryMethod")}</p></details>
    <p className={`period-summary-note ${data.approximate?"approximate":""}`}>{data.approximate?t("periodSummaryApproximate"):t("periodSummaryHint")}</p>
  </section>;
}
