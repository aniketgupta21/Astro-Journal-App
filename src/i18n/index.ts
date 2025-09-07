import i18n, { Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import en from './locales/en.json';
import hi from './locales/hi.json';
import { getString, setString } from '../services/storage';
import { STORAGE_KEYS } from '../utils/constants';

const resources: Resource = {
  en: { translation: en },
  hi: { translation: hi },
};

export type SupportedLanguage = 'en' | 'hi';

export async function initI18n(): Promise<void> {
  const best = RNLocalize.getLocales?.()[0]?.languageCode as
    | SupportedLanguage
    | undefined;
  const stored = (await getString(
    STORAGE_KEYS.language,
  )) as SupportedLanguage | null;
  const lng: SupportedLanguage = stored ?? (best === 'hi' ? 'hi' : 'en');

  await i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    resources,
    lng,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}

export async function setLanguage(lng: SupportedLanguage): Promise<void> {
  await i18n.changeLanguage(lng);
  await setString(STORAGE_KEYS.language, lng);
}

export default i18n;
