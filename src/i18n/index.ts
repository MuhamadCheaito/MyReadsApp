import { useMemo } from 'react';

import { isolate } from '@/lib/text-direction';
import { usePreferences } from '@/store/preferences';
import type { Ago, Lang, Localized } from '@/types';

import { ar } from './ar';
import { type CopyKey, en } from './en';
import { months, plurals, type PluralKey, weekdays } from './units';

const copy: Record<Lang, Record<CopyKey, string>> = { en, ar };

export function fmt(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

export const num = (value: number) => value.toLocaleString('en-US');
/** The space does not break, so an amount never splits across lines. */
export const money = (value: number) => `US$\u00A0${value.toFixed(2)}`;

export function createI18n(lang: Lang) {
  const t = copy[lang];

  /** Plural noun without its number. */
  const noun = (n: number, key: PluralKey) => {
    const forms = plurals[key];
    if (lang === 'en') return n === 1 ? forms.en[0] : forms.en[1];
    const mod = n % 100;
    if (mod >= 3 && mod <= 10) return forms.ar[2];
    if (mod >= 11 && mod <= 99) return forms.ar[3];
    return forms.ar[4];
  };

  return {
    t,
    lang,
    rtl: lang === 'ar',
    fmt,
    noun,
    loc: (value: Localized | string) => (typeof value === 'string' ? value : value[lang]),
    /** Number with its plural noun. Arabic one and two carry the number in the noun itself. */
    count: (n: number, key: PluralKey) => {
      if (lang === 'ar' && n === 1) return plurals[key].ar[0];
      if (lang === 'ar' && n === 2) return plurals[key].ar[1];
      return `${num(n)} ${noun(n, key)}`;
    },
    date: (iso: string, short = false) => {
      const [year, month, day] = iso.split('-').map(Number);
      const base = `${day} ${months[lang][month - 1]}`;
      return short ? base : `${base} ${year}`;
    },
    month: (iso: string) => months[lang][Number(iso.slice(5, 7)) - 1],
    weekday: (index: number) => weekdays[lang][index],
    ago: (code: Ago) => t[`t${code}`],
    /** Name or title that is followed by more text on the same line. */
    name: (value: string) => isolate(value, lang === 'ar'),
    langName: (value: Lang | 'both') =>
      value === 'ar' ? t.arabic : value === 'en' ? t.english : t.bothLangs,
  };
}

export type I18n = ReturnType<typeof createI18n>;

export function useI18n(): I18n {
  const lang = usePreferences((state) => state.lang);
  return useMemo(() => createI18n(lang), [lang]);
}
