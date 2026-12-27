import { DOC_GROUPS, type DocBlock, type DocLang, type DocPageDef } from './docsTypes';
import { DOC_PAGES_EN } from './docsPages.en';
import { DOC_PAGES_ES } from './docsPages.es';
import { DOC_PAGES_PT } from './docsPages.pt';

export { DOC_GROUPS, type DocBlock, type DocLang, type DocPageDef };

const PACKS: Record<DocLang, DocPageDef[]> = {
  en: DOC_PAGES_EN,
  es: DOC_PAGES_ES,
  pt: DOC_PAGES_PT,
};

export function getDocPages(lang: DocLang): DocPageDef[] {
  return PACKS[lang] ?? DOC_PAGES_EN;
}

export const ALL_DOC_IDS = new Set(DOC_PAGES_EN.map(p => p.id));
