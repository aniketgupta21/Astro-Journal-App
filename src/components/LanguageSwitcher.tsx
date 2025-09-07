import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Picker } from '@react-native-picker/picker';
import { SupportedLanguage } from '../i18n';
import { AppContext } from '../context/AppContext';

const LanguageSwitcher: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { language, setAppLanguage } = React.useContext(AppContext);

  return (
    <View style={styles.container}>
      <Picker
        selectedValue={language}
        onValueChange={value => setAppLanguage(value as SupportedLanguage)}
        style={styles.picker}
        dropdownIconColor="#333"
        mode="dropdown"
      >
        <Picker.Item label={t('english')} value="en" />
        <Picker.Item label={t('hindi')} value="hi" />
      </Picker>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: 160 },
  picker: { width: '100%', color: '#111827' },
});

export default LanguageSwitcher;
