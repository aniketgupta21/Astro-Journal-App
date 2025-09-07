import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { ZODIAC_SIGNS, ZodiacSign } from '../utils/constants';
import { useTranslation } from 'react-i18next';

type Props = {
  value: ZodiacSign;
  onChange: (sign: ZodiacSign) => void;
};

const ZodiacPicker: React.FC<Props> = ({ value, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Picker
        selectedValue={value}
        onValueChange={v => onChange(v as ZodiacSign)}
        style={styles.picker}
        dropdownIconColor="#111827"
        mode="dropdown"
      >
        {ZODIAC_SIGNS.map(s => (
          <Picker.Item key={s} label={t(`zodiac.${s}`)} value={s} />
        ))}
      </Picker>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8 },
  picker: { width: '100%', color: '#111827' },
});

export default ZodiacPicker;
