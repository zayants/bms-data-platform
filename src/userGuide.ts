import en from "../docs/FEATURES_AND_USAGE_EN_v0.7.44.md?raw";
import ru from "../docs/FEATURES_AND_USAGE_RU_v0.7.44.md?raw";
import uk from "../docs/FEATURES_AND_USAGE_UK_v0.7.44.md?raw";
import type { Language } from "./i18n";

export const guideLabels = {
  en: { title: "User guide", hint: "38 features: benefits, purpose, instructions and limitations. Available offline.", open: "Open user guide", back: "Back", search: "Search the guide", clear: "Clear search", contents: "Features and benefits", details: "How to use each feature", expand: "Expand all", collapse: "Collapse all", empty: "No matching features. Try another search.", count: "Features found", version: "Desktop", safety: "Read the limitations before interpreting diagnostic results or starting an active test." },
  ru: { title: "Руководство пользователя", hint: "38 возможностей: преимущества, назначение, порядок использования и ограничения. Доступно без интернета.", open: "Открыть руководство", back: "Назад", search: "Поиск по руководству", clear: "Очистить поиск", contents: "Возможности и преимущества", details: "Как пользоваться каждой функцией", expand: "Раскрыть все", collapse: "Свернуть все", empty: "Подходящих функций нет. Попробуйте другой запрос.", count: "Найдено функций", version: "Компьютерная часть", safety: "Прочитайте ограничения перед интерпретацией диагностики или запуском активного теста." },
  uk: { title: "Посібник користувача", hint: "38 можливостей: переваги, призначення, порядок використання та обмеження. Доступно без інтернету.", open: "Відкрити посібник", back: "Назад", search: "Пошук у посібнику", clear: "Очистити пошук", contents: "Можливості та переваги", details: "Як користуватися кожною функцією", expand: "Розгорнути всі", collapse: "Згорнути всі", empty: "Відповідних функцій немає. Спробуйте інший запит.", count: "Знайдено функцій", version: "Комп’ютерна частина", safety: "Прочитайте обмеження перед тлумаченням діагностики або запуском активного тесту." },
} satisfies Record<Language, Record<string, string>>;

export type GuideFeature = { id: number; title: string; body: string };
export type UserGuide = { introduction: string; features: GuideFeature[]; conclusion: string };

export function parseUserGuide(markdown: string): UserGuide {
  const source = markdown.replace(/\r\n/g, "\n");
  const headings = [...source.matchAll(/^### (\d+)\. (.+)$/gm)];
  if (!headings.length) return { introduction: source, features: [], conclusion: "" };
  // The Russian source has a printed benefits list; the UI builds a clickable
  // catalogue from the numbered feature headings instead of duplicating it.
  const introduction = source.slice(0, headings[0].index)
    .replace(/^# .+\n+/, "")
    .replace(/^## Все основные возможности[^\n]*\n[\s\S]*?(?=^## Перед началом работы)/m, "")
    .replace(/^## Описание каждой функции[^\n]*\n*/m, "").trim();
  let conclusion = "";
  const features = headings.map((heading, index) => {
    const start = heading.index! + heading[0].length;
    let body = source.slice(start, headings[index + 1]?.index ?? source.length).trim();
    if (index === headings.length - 1) {
      const footer = body.search(/^## /m);
      if (footer >= 0) { conclusion = body.slice(footer); body = body.slice(0, footer).trim(); }
    }
    return { id: Number(heading[1]), title: heading[2], body };
  });
  return { introduction, features, conclusion };
}

export const userGuides: Record<Language, UserGuide> = {
  en: parseUserGuide(en), ru: parseUserGuide(ru), uk: parseUserGuide(uk),
};

export function findGuideFeatures(language: Language, query: string): GuideFeature[] {
  const needle = query.trim().toLocaleLowerCase(language);
  return userGuides[language].features.filter(feature =>
    `${feature.id} ${feature.title} ${feature.body}`.toLocaleLowerCase(language).includes(needle));
}
