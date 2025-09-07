export type ZodiacSign =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export const ZODIAC_SIGNS: ZodiacSign[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
];

export const DEFAULT_SIGN: ZodiacSign = 'aries';

export const STORAGE_KEYS = {
  root: '@astro_journal',
  language: '@astro_journal:language',
  sign: '@astro_journal:sign',
  journalByDate: (dateKey: string) => `@astro_journal:journal:${dateKey}`,
  allJournalIndex: '@astro_journal:journal:index',
  journalEntryById: (id: string) => `@astro_journal:journal_entry:${id}`,
  horoscopeByDateSign: (dateKey: string, sign: ZodiacSign) =>
    `@astro_journal:horoscope:${dateKey}:${sign}`,
  horoscopeByDateSignLang: (dateKey: string, sign: ZodiacSign, lang: string) =>
    `@astro_journal:horoscope:${dateKey}:${sign}:${lang}`,
} as const;
