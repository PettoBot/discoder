import { createContext, useContext } from 'react';

export type EditorMode = 'v2' | 'embed' | 'tools';

export interface EditorNavValue {
  navigateMode: (mode: EditorMode, toolId?: string) => void;
}

export const EditorNavContext = createContext<EditorNavValue | null>(null);

export function useEditorNav(): EditorNavValue | null {
  return useContext(EditorNavContext);
}

export function modeHash(mode: EditorMode, toolId?: string): string {
  if (mode === 'embed') return '#embed';
  if (mode === 'tools') return toolId && toolId !== 'overview' ? `#tools/${toolId}` : '#tools';
  return '#components';
}
