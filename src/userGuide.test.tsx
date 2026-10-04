import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { languages } from "./i18n";
import { findGuideFeatures, guideLabels, parseUserGuide, userGuides } from "./userGuide";
import { GuideText, UserGuidePage } from "./UserGuidePage";

describe("bundled multilingual user guide", () => {
  for (const [language] of languages) {
    it(`includes all 38 complete features and safety guidance in ${language}`, () => {
      const guide = userGuides[language];
      expect(guide.features.map(feature=>feature.id)).toEqual(Array.from({length:38},(_,index)=>index+1));
      expect(guide.features.every(feature=>feature.title.length>5&&feature.body.length>120)).toBe(true);
      expect(guide.introduction.length).toBeGreaterThan(500);
      expect(guide.conclusion.length).toBeGreaterThan(500);
      expect(guide.features[25].body).toContain("30");
      expect(guide.features[25].body).toContain("15");
      expect(guide.features[36].body).toContain("/api/monitoring/v1/snapshot");
      expect(guide.features[35].body).toContain(".sql");
      expect(guide.features[35].body).toContain(".sqlite");
    });
    it(`renders a searchable, keyboard-accessible guide in ${language}`, () => {
      const html = renderToStaticMarkup(<UserGuidePage language={language} onBack={()=>{}}/>);
      expect(html).toContain(guideLabels[language].title);
      expect(html).toContain(guideLabels[language].search);
      expect(html.match(/<details /g)).toHaveLength(38);
      expect(html).toContain('href="#guide-feature-38"');
      expect(html).not.toContain("undefined");
    });
  }
  it("uses distinct translations, not an English fallback", () => {
    for(let index=0;index<38;index++) {
      expect(userGuides.ru.features[index].title).not.toEqual(userGuides.en.features[index].title);
      expect(userGuides.uk.features[index].body).not.toEqual(userGuides.ru.features[index].body);
    }
  });
  it("searches descriptions as well as titles, ignoring case and outer spaces", () => {
    expect(findGuideFeatures("en","  charge mos  ").map(feature=>feature.id)).toContain(26);
    expect(findGuideFeatures("ru","ШЛЮЗ").length).toBeGreaterThan(0);
    expect(findGuideFeatures("uk","кулонометрами").map(feature=>feature.id)).toContain(28);
    expect(findGuideFeatures("ru","never-present-xyz")).toEqual([]);
  });
  it("does not duplicate the Russian printed catalogue or absorb the footer into feature 38", () => {
    expect(userGuides.ru.introduction).not.toContain("1. Android-телефон вместо");
    expect(userGuides.ru.features[37].body).not.toContain("Рекомендуемый порядок");
    expect(userGuides.ru.conclusion).toContain("Рекомендуемый порядок");
    expect(parseUserGuide("# Empty\r\n\r\nNo chapters").features).toEqual([]);
  });
  it("renders documentation as text, never raw HTML or executable links", () => {
    const html=renderToStaticMarkup(<GuideText text={'<script>alert(1)</script>\n\n[bad](javascript:evil)\n\n**Bold** and `code`'}/>);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain('href="javascript:');
    expect(html).toContain("<strong>Bold</strong>");
    expect(html).toContain("<code>code</code>");
  });
  it("keeps the guide accessible despite a compatibility block", () => {
    const app=readFileSync(new URL("./App.tsx",import.meta.url),"utf8");
    expect(app).toContain('page !== "connection" && page !== "guide"');
    expect(app).toContain("<UserGuideEntry language={language} onOpen={onOpenGuide}/>");
  });
});
