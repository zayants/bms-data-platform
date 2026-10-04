import {useEffect,useRef,useState} from "react";
import {EyeOff,RefreshCw} from "lucide-react";
import {readCachedHistory} from "./historyCache";
import {fetchPulseResistanceHistory,normalizeGatewayUrl} from "./gateway";
import {addClientCompatibility} from "./apiCompatibility";
import {DEFAULT_COMPARISON_SETTINGS,selectPeriodPulsePair,acceptedPulseEstimate,periodCoveragePercent,comparisonHistoryChanged} from "./periodComparison";
import type {OperatingPointSettings} from "./operatingPointDiagnostics";
import type {HistoryResponse,PulseResistanceTestResult,HistorySyncMetaResponse} from "./types";
import {translator,type Language} from "./i18n";

const localDate=(time:number)=>{const d=new Date(time);return new Date(time-d.getTimezoneOffset()*60_000).toISOString().slice(0,16);};
type Report={baseline:HistoryResponse;current:HistoryResponse;settings:OperatingPointSettings;pulse:ReturnType<typeof selectPeriodPulsePair>;calculatedAt:number;customRange:boolean};
const SETTINGS_KEY="bms-period-comparison-settings-v1";
function loadSettings():OperatingPointSettings{
  try{
    const stored=JSON.parse(localStorage.getItem(SETTINGS_KEY)??"{}");
    const settings={...DEFAULT_COMPARISON_SETTINGS};
    const bounds={targetCurrentA:[.2,2000],currentToleranceA:[.05,100],targetSocPercent:[0,100],socTolerancePercent:[.1,50],targetTemperatureC:[-80,150],temperatureToleranceC:[.1,50]} as const;
    for(const key of Object.keys(bounds) as Array<keyof typeof bounds>){if(typeof stored[key]==="number"&&Number.isFinite(stored[key]))settings[key]=Math.max(bounds[key][0],Math.min(bounds[key][1],stored[key]));}
    settings.temperatureFilterEnabled=stored.temperatureFilterEnabled!==false;
    return settings;
  }catch{return DEFAULT_COMPARISON_SETTINGS;}
}
export function PeriodComparisonPanel({history,deviceKey,gatewayUrl,isCurrent,language,t,onHide}:{history:HistoryResponse;deviceKey:string;gatewayUrl:string;isCurrent:boolean;language:Language;t:ReturnType<typeof translator>;onHide:()=>void}){
  const length=history.to-history.from;
  const [baselineFrom,setBaselineFrom]=useState(()=>localDate(history.from-length));
  const [baselineTo,setBaselineTo]=useState(()=>localDate(history.from-1));
  const [customRange,setCustomRange]=useState(false);
  const [settings,setSettings]=useState<OperatingPointSettings>(loadSettings);
  const [report,setReport]=useState<Report|null>(null);
  const [loading,setLoading]=useState(false),[error,setError]=useState(false),[invalid,setInvalid]=useState(false);
  const request=useRef(0);
  useEffect(()=>{try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{/* Comparison also works without saved preferences. */}},[settings]);
  const date=(time:number)=>new Date(time).toLocaleString(language,{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
  const n=(value:number|null|undefined,digits=1)=>value==null||!Number.isFinite(value)?"—":new Intl.NumberFormat(language,{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(value);
  const compare=async(automatic=false)=>{
    const from=customRange&&!automatic?new Date(baselineFrom).getTime():history.from-length;
    const to=customRange&&!automatic?new Date(baselineTo).getTime():history.from-1;
    if(!Number.isFinite(from)||!Number.isFinite(to)||from>=to){setInvalid(true);return;}
    setInvalid(false);setError(false);setLoading(true);setReport(null);
    const id=++request.current;
    try{
      const [baseline,current]=await Promise.all([readCachedHistory(deviceKey,from,to,50,settings),readCachedHistory(deviceKey,history.from,history.to,50,settings)]);
      let records:PulseResistanceTestResult[]=[];
      const cacheKey=`bms-period-pulse-history:${deviceKey}`;
      try{records=JSON.parse(localStorage.getItem(cacheKey)??"[]");if(!Array.isArray(records))records=[];}catch{records=[];}
      if(isCurrent){
        try{
          const meta=async()=>{
            const response=await fetch(addClientCompatibility(`${normalizeGatewayUrl(gatewayUrl)}/api/v1/history/sync-meta`),{cache:"no-store",signal:AbortSignal.timeout(5000)});
            if(!response.ok)throw new Error("meta");
            return (await response.json() as HistorySyncMetaResponse).deviceAddress.trim().toUpperCase();
          };
          if(await meta()===deviceKey){
            const response=await fetchPulseResistanceHistory(gatewayUrl,500,AbortSignal.timeout(5000));
            if(await meta()===deviceKey){
              const merged=new Map([...records,...response.records].map(record=>[record.completedAt,record]));
              records=[...merged.values()].sort((a,b)=>b.completedAt-a.completedAt).slice(0,500);
              try{localStorage.setItem(cacheKey,JSON.stringify(records));}catch{/* Results can still be displayed when storage is full. */}
            }
          }
        }catch{/* Offline comparisons use already saved tests for this battery. */}
      }
      if(id===request.current)setReport({baseline,current,settings:{...settings},pulse:selectPeriodPulsePair(records,{from,to},{from:history.from,to:history.to}),calculatedAt:Date.now(),customRange:customRange&&!automatic});
    }catch{if(id===request.current)setError(true);}
    finally{if(id===request.current)setLoading(false);}
  };
  useEffect(()=>{setReport(null);setCustomRange(false);void compare(true);return()=>{request.current++;};},[deviceKey,length]);
  const field=(key:keyof OperatingPointSettings,label:string,min:number,max:number,step:number)=><label><span>{label}</span><input type="number" min={min} max={max} step={step} value={settings[key] as number} onChange={event=>{const value=Number(event.target.value);if(Number.isFinite(value))setSettings(s=>({...s,[key]:Math.max(min,Math.min(max,value))}));}}/></label>;
  const previous=report?.baseline.periodCellDiagnostics,current=report?.current.periodCellDiagnostics;
  const compatible=Boolean(previous?.cellCount&&current?.cellCount&&previous.cellCount===current.cellCount);
  const needsRefresh=report!=null&&(comparisonHistoryChanged(report.current,history)||JSON.stringify(report.settings)!==JSON.stringify(settings)||report.customRange!==customRange||(customRange&&(new Date(baselineFrom).getTime()!==report.baseline.from||new Date(baselineTo).getTime()!==report.baseline.to)));
  const coverage=(period:HistoryResponse)=>periodCoveragePercent(period.periodSummary?.observedMs,period.from,period.to);
  const coverageWarning=report!=null&&(coverage(report.baseline)<95||coverage(report.current)<95||Math.abs(coverage(report.baseline)-coverage(report.current))>5);
  const periodInfo=(period:HistoryResponse,diagnostics:HistoryResponse["periodCellDiagnostics"],label:string)=><div><strong>{label}</strong><span>{date(period.from)} — {date(period.to)}</span><small>{t("recordedSamples")}: {n(period.sourceCount,0)} · {t("comparisonMatchedDays")}: {n(diagnostics?.matchedDays,0)}</small><small>{t("summaryObservedTime")}: {n((period.periodSummary?.observedMs??0)/3_600_000,2)} {t("summaryHours")} · {t("comparisonCoverage")}: {n(coverage(period))}%</small></div>;
  const rows=report?[
    [t("summaryCharged"),report.baseline.periodSummary?.observedMs?report.baseline.periodSummary.chargedAh:null,report.current.periodSummary?.observedMs?report.current.periodSummary.chargedAh:null,"Ah"],
    [t("summaryDischarged"),report.baseline.periodSummary?.observedMs?report.baseline.periodSummary.dischargedAh:null,report.current.periodSummary?.observedMs?report.current.periodSummary.dischargedAh:null,"Ah"],
    [t("comparisonChargedEnergy"),report.baseline.periodSummary?.observedMs?report.baseline.periodSummary.chargedKWh:null,report.current.periodSummary?.observedMs?report.current.periodSummary.chargedKWh:null,"kWh"],
    [t("comparisonDischargedEnergy"),report.baseline.periodSummary?.observedMs?report.baseline.periodSummary.dischargedKWh:null,report.current.periodSummary?.observedMs?report.current.periodSummary.dischargedKWh:null,"kWh"],
    [t("summaryMaxTemperature"),report.baseline.periodSummary?.maxTemperatureC,report.current.periodSummary?.maxTemperatureC,"°C"],
    [t("comparisonMatchedImbalance"),compatible?previous?.medianDeltaMv:null,compatible?current?.medianDeltaMv:null,"mV"],
  ] as const:[];
  return <section className="panel period-comparison-panel"><div className="panel-heading"><span>{t("periodComparisonTitle")}</span><button className="fullscreen-chart-button hide-chart-button" onClick={onHide} title={t("hideChart")} aria-label={t("hideChart")}><EyeOff/></button></div>
    <p className="comparison-intro">{t("periodComparisonHint")}</p>
    <div className="comparison-controls"><label><span>{t("comparisonBaseline")}</span><select value={customRange?"custom":"previous"} onChange={e=>{setCustomRange(e.target.value==="custom");setBaselineFrom(localDate(history.from-length));setBaselineTo(localDate(history.from-1));}}><option value="previous">{t("comparisonPreviousPeriod")}</option><option value="custom">{t("comparisonCustomDates")}</option></select></label>{customRange&&<><label><span>{t("comparisonFrom")}</span><input type="datetime-local" value={baselineFrom} onChange={e=>setBaselineFrom(e.target.value)}/></label><label><span>{t("comparisonTo")}</span><input type="datetime-local" value={baselineTo} onChange={e=>setBaselineTo(e.target.value)}/></label></>}
      {field("targetCurrentA",`${t("measurementCurrent")} · A`,.2,2000,.1)}{field("currentToleranceA",`${t("currentTolerance")} · A`,.05,100,.05)}{field("targetSocPercent",`${t("measurementSoc")} · %`,0,100,1)}{field("socTolerancePercent",`${t("socTolerance")} · %`,.1,50,.5)}
      <label className="comparison-temperature"><span>{t("temperatureFilter")}</span><input type="checkbox" checked={settings.temperatureFilterEnabled} onChange={e=>setSettings(s=>({...s,temperatureFilterEnabled:e.target.checked}))}/></label>{settings.temperatureFilterEnabled&&<>{field("targetTemperatureC",`${t("measurementTemperature")} · °C`,-80,150,1)}{field("temperatureToleranceC",`${t("temperatureTolerance")} · °C`,.1,50,.5)}</>}
      <button className="comparison-apply" onClick={()=>void compare()} disabled={loading||!deviceKey}><RefreshCw size={16} className={loading?"spin":""}/>{t("comparisonApply")}</button></div>
    {invalid&&<p role="alert" className="comparison-error">{t("comparisonInvalidRange")}</p>}{error&&<p role="alert" className="comparison-error">{t("historyError")}</p>}{loading&&<p className="comparison-intro" role="status">{t("comparisonLoading")}</p>}
    {report&&<><div className={`comparison-report-status ${needsRefresh?"outdated":""}`} role="status"><span>{t("comparisonCalculatedAt")}: {new Date(report.calculatedAt).toLocaleString(language)}</span>{needsRefresh&&<strong>{t("comparisonNeedsRefresh")}</strong>}</div><div className="comparison-ranges">{periodInfo(report.baseline,previous,t("comparisonBaseline"))}{periodInfo(report.current,current,t("comparisonCurrent"))}</div>
      {coverageWarning&&<p className="comparison-coverage-note">{t("comparisonCoverageWarning")}</p>}
      <p className="comparison-intro">{t("selectedOperatingPoint")}: {n(report.settings.targetCurrentA)} ± {n(report.settings.currentToleranceA)} A · SOC {n(report.settings.targetSocPercent)} ± {n(report.settings.socTolerancePercent)}%{report.settings.temperatureFilterEnabled?` · ${n(report.settings.targetTemperatureC)} ± ${n(report.settings.temperatureToleranceC)} °C`:""}</p>
      <div className="comparison-table"><table><thead><tr><th>{t("comparisonMetric")}</th><th>{t("comparisonBaseline")}</th><th>{t("comparisonCurrent")}</th><th>{t("comparisonChange")}</th></tr></thead><tbody>{rows.map(([label,a,b,unit])=><tr key={label}><td>{label}</td><td>{n(a,unit==="kWh"?3:2)} {unit}</td><td>{n(b,unit==="kWh"?3:2)} {unit}</td><td>{a!=null&&b!=null?`${b-a>0?"+":""}${n(b-a,unit==="kWh"?3:2)} ${unit}`:"—"}</td></tr>)}</tbody></table></div>
      <h3>{t("comparisonCellTitle")}</h3>{!compatible?<p className="comparison-intro">{t("comparisonMissingCells")}</p>:<div className="comparison-table"><table><thead><tr><th>{t("cells")}</th><th>{t("comparisonMinimumShare")} · {t("comparisonBaseline")}</th><th>{t("comparisonMinimumShare")} · {t("comparisonCurrent")}</th><th>{t("comparisonDeviation")} · {t("comparisonBaseline")}</th><th>{t("comparisonDeviation")} · {t("comparisonCurrent")}</th></tr></thead><tbody>{Array.from({length:current!.cellCount},(_,i)=><tr key={i}><td>C{i+1}</td><td>{previous!.observedMs?n(previous!.minimumSharePercent[i])+"%":"—"}</td><td>{current!.observedMs?n(current!.minimumSharePercent[i])+"%":"—"}</td><td>{n(previous!.medianDeviationsMv[i])} mV</td><td>{n(current!.medianDeviationsMv[i])} mV</td></tr>)}</tbody></table></div>}
      <h3>{t("comparisonPulseTitle")}</h3>{report.pulse?<><p className="comparison-intro">{date(report.pulse.baseline.completedAt)} → {date(report.pulse.current.completedAt)}</p><div className="comparison-table"><table><thead><tr><th>{t("cells")}</th><th>{t("comparisonBaseline")} · mΩ</th><th>{t("comparisonCurrent")} · mΩ</th><th>{t("comparisonChange")} · %</th></tr></thead><tbody>{report.pulse.current.cells.map(cell=>{const a=report.pulse!.baseline.cells.find(c=>c.index===cell.index),av=acceptedPulseEstimate(a),bv=acceptedPulseEstimate(cell);return <tr key={cell.index}><td>C{cell.index}</td><td>{n(av,3)}</td><td>{n(bv,3)}</td><td>{av!=null&&bv!=null?n((bv/av-1)*100):"—"}</td></tr>;})}</tbody></table></div></>:<p className="comparison-intro">{t("comparisonNoPulse")}</p>}
    </>}
    <details className="period-summary-method"><summary>{t("resistanceDetails")}</summary><p>{t("periodComparisonMethod")}</p></details>
  </section>;
}
