import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getString, setString } from '../services/storage';
import { DEFAULT_SIGN, STORAGE_KEYS, ZodiacSign } from '../utils/constants';
import i18n, { SupportedLanguage, setLanguage } from '../i18n';

type AppContextValue = {
  sign: ZodiacSign;
  setSign: (s: ZodiacSign) => void;
  language: SupportedLanguage;
  setAppLanguage: (lng: SupportedLanguage) => void;
};

export const AppContext = createContext<AppContextValue>({
  sign: DEFAULT_SIGN,
  setSign: () => {},
  language: 'en',
  setAppLanguage: () => {},
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [sign, updateSign] = useState<ZodiacSign>(DEFAULT_SIGN);
  const [language, updateLanguage] = useState<SupportedLanguage>('en');

  useEffect(() => {
    (async () => {
      const storedSign = (await getString(
        STORAGE_KEYS.sign,
      )) as ZodiacSign | null;
      if (storedSign) updateSign(storedSign);
      const storedLng = (await getString(
        STORAGE_KEYS.language,
      )) as SupportedLanguage | null;
      if (storedLng) updateLanguage(storedLng);
    })();
  }, []);

  const setAppLanguage = useCallback(async (lng: SupportedLanguage) => {
    updateLanguage(lng);
    await setLanguage(lng);
    // Force refetch by clearing today+sign cache for old language
    // We rely on language in Home effect, but notifying subscribers helps immediately
    i18n.emit?.('languageChanged', lng as unknown as any);
  }, []);

  const setSign = useCallback(async (s: ZodiacSign) => {
    updateSign(s);
    await setString(STORAGE_KEYS.sign, s);
  }, []);

  const value = useMemo(
    () => ({ sign, setSign, language, setAppLanguage }),
    [sign, language, setAppLanguage],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
