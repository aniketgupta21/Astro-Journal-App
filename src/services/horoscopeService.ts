import { getJSON, setJSON } from './storage';
import { STORAGE_KEYS, ZodiacSign } from '../utils/constants';
import { getTodayKey } from '../utils/dates';
import { MOCK_HOROSCOPES_EN, MOCK_HOROSCOPES_HI } from './mockHoroscopes';
import i18n from '../i18n';

export type Horoscope = {
  date: string;
  sign: ZodiacSign;
  description: string;
};

const FALLBACK_PREFIX = "Unable to fetch today's horoscope";

// Local mock fetch
async function fetchHoroscopeMock(
  sign: ZodiacSign,
  lang: string,
): Promise<string> {
  await new Promise<void>(resolve => setTimeout(() => resolve(), 250));
  if (lang === 'hi') return MOCK_HOROSCOPES_HI[sign];
  return MOCK_HOROSCOPES_EN[sign];
}

export async function getTodayHoroscope(sign: ZodiacSign): Promise<Horoscope> {
  const dateKey = getTodayKey();
  const lang = i18n.language || 'en';
  const cacheKey = STORAGE_KEYS.horoscopeByDateSignLang(dateKey, sign, lang);

  const cached = await getJSON<Horoscope>(cacheKey);
  if (cached) {
    // If old cache contains the legacy fallback message, ignore and refresh
    if (!cached.description.startsWith(FALLBACK_PREFIX)) {
      return cached;
    }
  }

  try {
    const description = await fetchHoroscopeMock(sign, lang);
    const horoscope: Horoscope = { date: dateKey, sign, description };
    await setJSON(cacheKey, horoscope);
    return horoscope;
  } catch (error) {
    // Fallback to a generic offline message
    const fallback: Horoscope = {
      date: dateKey,
      sign,
      description:
        "Unable to fetch today's horoscope. Trust your instincts and focus on small wins today.",
    };
    await setJSON(cacheKey, fallback);
    return fallback;
  }
}
