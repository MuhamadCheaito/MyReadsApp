import type { Lang } from '@/types';

export type Direction = 'ltr' | 'rtl';

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LETTER = /\p{L}/u;

export const isArabic = (value: string) => ARABIC.test(value);
export const directionOf = (lang: Lang): Direction => (lang === 'ar' ? 'rtl' : 'ltr');

/** Direction of the first letter, matching how `dir="auto"` works on the web. */
export function autoDirection(value: string, fallback: Direction = 'ltr'): Direction {
  const letter = value.match(LETTER)?.[0];
  if (!letter) return fallback;
  return ARABIC.test(letter) ? 'rtl' : 'ltr';
}

/**
 * Ends a name or title with a direction mark, so that a date or number after it is not pulled into
 * the name's own direction. Without it "سارة · 2 h ago" shows as "2 · سارة h ago".
 */
export const isolate = (value: string, interfaceIsRtl: boolean) =>
  value + (interfaceIsRtl ? '\u200F' : '\u200E');

export type ScriptRun = { text: string; arabic: boolean };

/**
 * Splits mixed text into Arabic and non-Arabic runs, because React Native takes one font family
 * per text node and has no font stack. Spaces stay with the run before them.
 */
export function splitScripts(value: string): ScriptRun[] {
  const runs: ScriptRun[] = [];
  for (const char of value) {
    const last = runs[runs.length - 1];
    const arabic = /\s/.test(char) && last ? last.arabic : ARABIC.test(char);
    if (last && last.arabic === arabic) last.text += char;
    else runs.push({ text: char, arabic });
  }
  return runs;
}
