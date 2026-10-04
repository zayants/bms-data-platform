import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Search, ShieldCheck, X } from "lucide-react";
import { APP_VERSION, type Language } from "./i18n";
import { findGuideFeatures, guideLabels, userGuides } from "./userGuide";
import "./userGuide.css";

// This deliberately supports only the small Markdown subset used by bundled
// documentation. No HTML evaluation or network-loaded Markdown is involved.
function inlineText(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return /^https?:\/\//.test(link[2])
      ? <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>
      : <span key={index}>{link[1]}</span>;
    return part;
  });
}

export function GuideText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split("\n");
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index++; continue; }
    const key = index;
    if (line.startsWith("```")) {
      const code: string[] = [];
      index++;
      while (index < lines.length && !lines[index].startsWith("```")) code.push(lines[index++]);
      index++;
      blocks.push(<pre key={key}><code>{code.join("\n")}</code></pre>);
    } else if (/^#{1,3} /.test(line)) {
      blocks.push(<h3 key={key}>{inlineText(line.replace(/^#+ /, ""))}</h3>);
      index++;
    } else if (/^(?:- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const pattern = ordered ? /^\d+\. / : /^- /;
      const items: ReactNode[] = [];
      while (index < lines.length && pattern.test(lines[index])) {
        items.push(<li key={index}>{inlineText(lines[index++].replace(pattern, ""))}</li>);
      }
      blocks.push(ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>);
    } else {
      const paragraph = [line];
      index++;
      while (index < lines.length && lines[index].trim() && !/^(?:#|```|- |\d+\. )/.test(lines[index])) paragraph.push(lines[index++]);
      blocks.push(<p key={key}>{inlineText(paragraph.join(" "))}</p>);
    }
  }
  return <div className="guide-text">{blocks}</div>;
}

export function UserGuideEntry({ language, onOpen }: { language: Language; onOpen: () => void }) {
  const copy = guideLabels[language];
  return <section className="panel guide-entry"><BookOpen aria-hidden="true"/><div><h2>{copy.title}</h2><p>{copy.hint}</p></div><button type="button" onClick={onOpen}>{copy.open}</button></section>;
}

export function UserGuidePage({ language, onBack }: { language: Language; onBack: () => void }) {
  const copy = guideLabels[language];
  const guide = userGuides[language];
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => { setQuery(""); }, [language]);
  const features = findGuideFeatures(language, query);
  const toggle = (id: number, open: boolean) => setExpanded(previous => {
    if (previous.has(id) === open) return previous;
    const next = new Set(previous);
    if (open) next.add(id); else next.delete(id);
    return next;
  });
  return <div className="page-content user-guide-page">
    <section className="panel guide-header">
      <button type="button" className="guide-back" onClick={onBack}><ArrowLeft size={18}/>{copy.back}</button>
      <h2 ref={heading} tabIndex={-1}>{copy.title}</h2><p>{copy.hint}</p>
      <small>{copy.version}: {APP_VERSION}</small>
      <div className="guide-safety"><ShieldCheck aria-hidden="true"/><span>{copy.safety}</span></div>
    </section>
    <section className="panel guide-introduction"><GuideText text={guide.introduction}/></section>
    <section className="panel guide-catalogue" aria-labelledby="guide-contents-title">
      <h2 id="guide-contents-title">{copy.contents}</h2>
      <div className="guide-search-row"><label><Search size={18} aria-hidden="true"/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={copy.search} aria-label={copy.search}/></label>{query&&<button type="button" onClick={()=>setQuery("")} aria-label={copy.clear}><X size={18}/></button>}</div>
      <p className="guide-count" role="status">{copy.count}: {features.length} / {guide.features.length}</p>
      <nav className="guide-contents" aria-label={copy.contents}>{features.map(feature=><a key={feature.id} href={`#guide-feature-${feature.id}`} onClick={()=>toggle(feature.id,true)}><span>{feature.id}</span>{feature.title}</a>)}</nav>
      {features.length===0&&<p>{copy.empty}</p>}
    </section>
    <section className="guide-features" aria-labelledby="guide-details-title">
      <div className="guide-feature-heading"><h2 id="guide-details-title">{copy.details}</h2><div><button type="button" onClick={()=>setExpanded(new Set(features.map(feature=>feature.id)))}>{copy.expand}</button><button type="button" onClick={()=>setExpanded(new Set())}>{copy.collapse}</button></div></div>
      {features.map(feature=><details className="panel guide-feature" id={`guide-feature-${feature.id}`} key={feature.id} open={expanded.has(feature.id)} onToggle={event=>toggle(feature.id,event.currentTarget.open)}><summary><span className="guide-feature-number">{feature.id}</span>{feature.title}</summary><GuideText text={feature.body}/></details>)}
    </section>
    <section className="panel guide-conclusion"><GuideText text={guide.conclusion}/></section>
  </div>;
}
