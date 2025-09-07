import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Animated, Easing } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppContext } from '../context/AppContext';
import { formatDateHuman, getTodayKey } from '../utils/dates';
import { getTodayHoroscope, Horoscope } from '../services/horoscopeService';
import ZodiacPicker from '../components/ZodiacPicker';
import LanguageSwitcher from '../components/LanguageSwitcher';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  const { sign, setSign } = React.useContext(AppContext);

  const [loading, setLoading] = useState(true);
  const [horoscope, setHoroscope] = useState<Horoscope | null>(null);
  const [dateKey] = useState(getTodayKey());

  // Animations
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(8)).current;
  const ctaScale = useRef(new Animated.Value(1)).current;

  const animateCardIn = () => {
    cardOpacity.setValue(0);
    cardTranslateY.setValue(8);
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(cardTranslateY, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    const loop = Animated.sequence([
      Animated.timing(ctaScale, {
        toValue: 1.03,
        duration: 900,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(ctaScale, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    const anim = Animated.loop(loop);
    anim.start();
    return () => anim.stop();
  }, [ctaScale]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getTodayHoroscope(sign)
      .then(h => {
        if (mounted) setHoroscope(h);
      })
      .finally(() => {
        if (mounted) setLoading(false);
        animateCardIn();
      });
    return () => {
      mounted = false;
    };
  }, [sign, i18n.language]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('appTitle')}</Text>
        <LanguageSwitcher />
      </View>

      <Text style={styles.subtitle}>{formatDateHuman(dateKey)}</Text>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>{t('selectSign')}</Text>
      </View>
      <ZodiacPicker value={sign} onChange={setSign} />

      <Animated.View
        style={[
          styles.horoscopeBox,
          { opacity: cardOpacity, transform: [{ translateY: cardTranslateY }] },
        ]}
      >
        <Text style={styles.horoscopeTitle}>
          {t('horoscopeFor', { sign: t(`zodiac.${sign}`) })}
        </Text>
        {loading && <ActivityIndicator />}
        {!loading && (
          <Text style={styles.horoscopeText}>
            {horoscope?.description ?? '—'}
          </Text>
        )}
      </Animated.View>

      <Animated.View style={{ transform: [{ scale: ctaScale }] }}>
        <TouchableOpacity
          style={styles.cta}
          onPress={() => navigation.navigate('Journal' as never)}
        >
          <Text style={styles.ctaText}>{t('writeJournal')}</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 12 },
  sectionLabel: { marginTop: 8, marginBottom: 6, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedValue: { color: '#6b7280', fontWeight: '600' },
  horoscopeBox: {
    marginVertical: 12,
    padding: 12,
    backgroundColor: '#fafafa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  horoscopeTitle: { fontWeight: '700', marginBottom: 8 },
  horoscopeText: { fontSize: 14, lineHeight: 20, color: '#333' },
  cta: {
    marginTop: 'auto',
    backgroundColor: '#4f46e5',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  ctaText: { color: '#fff', fontWeight: '700' },
});

export default HomeScreen;
