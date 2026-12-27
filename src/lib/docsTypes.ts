export type DocLang = 'en' | 'es' | 'pt';

export type DocBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'steps'; items: string[] }
  | { type: 'list'; items: string[] }
  | { type: 'callout'; tone: 'amber' | 'green' | 'blue' | 'red'; title: string; body: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'code'; title: string; code: string }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'cta'; label: string; href: string; note?: string };

export interface DocPageDef {
  id: string;
  group: 'start' | 'guides' | 'features' | 'tools' | 'developers';
  icon: string;
  title: string;
  summary: string;
  blocks: DocBlock[];
}

export const DOC_GROUPS: Array<{ id: DocPageDef['group']; label: Record<DocLang, string> }> = [
  { id: 'start', label: { en: 'Start', es: 'Inicio', pt: 'Início' } },
  { id: 'guides', label: { en: 'Guides', es: 'Guías', pt: 'Guias' } },
  { id: 'features', label: { en: 'Editors & Features', es: 'Editores y Funciones', pt: 'Editores e Recursos' } },
  { id: 'tools', label: { en: 'Creative Suite & Tools', es: 'Suite Creativa y Tools', pt: 'Suíte Criativa e Tools' } },
  { id: 'developers', label: { en: 'Developers & Releases', es: 'Desarrolladores y Versiones', pt: 'Desenvolvedores e Versões' } },
];
