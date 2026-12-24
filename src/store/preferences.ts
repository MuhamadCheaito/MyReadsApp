import { create } from 'zustand';

import type { Lang } from '@/types';

export type TextScale = 1 | 1.15 | 1.3;

type PreferencesState = {
  lang: Lang;
  textScale: TextScale;
  setLang: (lang: Lang) => void;
  setTextScale: (textScale: TextScale) => void;
};

/** Display preferences that every screen reads. Not persisted yet. */
export const usePreferences = create<PreferencesState>()((set) => ({
  lang: 'en',
  textScale: 1,
  setLang: (lang) => set({ lang }),
  setTextScale: (textScale) => set({ textScale }),
}));
