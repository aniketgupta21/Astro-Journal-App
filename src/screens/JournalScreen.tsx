import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Animated, Easing, LayoutAnimation } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { STORAGE_KEYS } from '../utils/constants';
import { getJSON, setJSON } from '../services/storage';
import { formatDateHuman, getTodayKey } from '../utils/dates';
import HeaderBackArrow from '../assets';

type JournalEntry = {
  id: string;
  dateKey: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
};

const JournalScreen: React.FC = () => {
  const { t } = useTranslation();
  const todayKey = getTodayKey();
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [content, setContent] = useState('');
  const [history, setHistory] = useState<JournalEntry[]>([]);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const screenOpacity = React.useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  useEffect(() => {
    Animated.timing(screenOpacity, {
      toValue: 1,
      duration: 250,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [screenOpacity]);

  const loadEntriesFor = useCallback(
    async (date: string, activeId?: string | null) => {
      const list =
        (await getJSON<JournalEntry[]>(STORAGE_KEYS.journalByDate(date))) ?? [];
      // Newest first
      list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setHistory(list);
      if (activeId) {
        const active = list.find(e => e.id === activeId);
        setContent(active ? active.content : '');
      } else {
        setContent('');
      }
    },
    [],
  );

  useFocusEffect(
    React.useCallback(() => {
      let mounted = true;
      (async () => {
        if (!mounted) return;
        await loadEntriesFor(selectedDateKey, selectedEntryId);
      })();
      return () => {
        mounted = false;
      };
    }, [selectedDateKey, selectedEntryId, loadEntriesFor]),
  );

  // Auto-save after pause (kept), ensures persistence across app restarts
  useEffect(() => {
    const id = setTimeout(async () => {
      const trimmed = content.trim();
      if (trimmed.length > 0 && selectedEntryId) {
        const entries =
          (await getJSON<JournalEntry[]>(
            STORAGE_KEYS.journalByDate(selectedDateKey),
          )) ?? [];
        const next = entries.map(e =>
          e.id === selectedEntryId
            ? { ...e, content: trimmed, updatedAt: new Date().toISOString() }
            : e,
        );
        await setJSON(STORAGE_KEYS.journalByDate(selectedDateKey), next);
      }
    }, 500);
    return () => clearTimeout(id);
  }, [content, selectedDateKey, selectedEntryId]);

  const onExplicitSave = async () => {
    const trimmed = content.trim();
    if (trimmed.length === 0) return;
    const key = STORAGE_KEYS.journalByDate(selectedDateKey);
    const entries = (await getJSON<JournalEntry[]>(key)) ?? [];
    if (selectedEntryId) {
      const next = entries.map(e =>
        e.id === selectedEntryId
          ? { ...e, content: trimmed, updatedAt: new Date().toISOString() }
          : e,
      );
      await setJSON(key, next);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setHistory(next);
    } else {
      const id = `${selectedDateKey}|${Date.now()}`;
      const entry: JournalEntry = {
        id,
        dateKey: selectedDateKey,
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      const next = [entry, ...entries];
      await setJSON(key, next);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setHistory(next);
      setSelectedEntryId(id);
    }
  };
  const onNewClick = useCallback(() => {
    setSelectedDateKey(todayKey);
    setSelectedEntryId(null);
    setContent('');
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: JournalEntry }) => (
      <TouchableOpacity
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          if (item.id === selectedEntryId) {
            setSelectedDateKey(todayKey);
            setSelectedEntryId(null);
          } else {
            setSelectedDateKey(item.dateKey);
            setSelectedEntryId(item.id);
            setContent(item.content);
          }
        }}
        style={[
          styles.historyItem,
          item.id === selectedEntryId && styles.historyItemSelected,
        ]}
      >
        <Text style={styles.historyDate}>{formatDateHuman(item.dateKey)}</Text>
        <Text style={styles.historyText} numberOfLines={3}>
          {item.content}
        </Text>
      </TouchableOpacity>
    ),
    [selectedEntryId, todayKey],
  );
  const goBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <>
      <View
        style={{ paddingHorizontal: 16, paddingTop: 16, flexDirection: 'row' }}
      >
        <TouchableOpacity onPress={goBack}>
          <HeaderBackArrow color="#000" />
        </TouchableOpacity>
        <Text style={styles.mainTitle}>{t('journalTitle')}</Text>
      </View>
      <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{formatDateHuman(selectedDateKey)}</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={onNewClick}>
              <Text style={styles.link}>{t('addJournal')}</Text>
            </TouchableOpacity>
            {selectedDateKey !== todayKey && (
              <TouchableOpacity onPress={() => setSelectedDateKey(todayKey)}>
                <Text style={[styles.link, { marginLeft: 12 }]}>
                  {t('goToToday')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        <TextInput
          style={styles.input}
          placeholder={t('journalPlaceholder')}
          multiline
          value={content}
          onChangeText={setContent}
        />
        <TouchableOpacity onPress={onExplicitSave} style={styles.saveBtn}>
          <Text style={styles.saveText}>{t('save')}</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>{t('previousEntries')}</Text>
        <FlatList
          data={history}
          keyExtractor={i => i.id}
          contentContainerStyle={{ paddingBottom: 16 }}
          renderItem={renderItem}
          initialNumToRender={10}
          windowSize={5}
          removeClippedSubviews
        />
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  mainTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    marginLeft: 12,
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  input: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveText: { color: '#fff', fontWeight: '700' },
  sectionTitle: { marginTop: 16, marginBottom: 8, fontWeight: '700' },
  historyItem: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fafafa',
  },
  historyItemSelected: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff',
  },
  historyDate: { fontSize: 12, color: '#666', marginBottom: 6 },
  historyText: { fontSize: 14, color: '#333', lineHeight: 20 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  link: { color: '#4f46e5', fontWeight: '600' },
  actionsRow: { flexDirection: 'row', alignItems: 'center' },
});

export default JournalScreen;
