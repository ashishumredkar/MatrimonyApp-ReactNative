import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { OnboardingShell, Field, TInput, ChipGroup } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingPartnerPreferences'>;

const RELIGIONS    = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Any'];
const MARITAL_OPTS = ['Never Married', 'Divorced', 'Widowed', 'Any'];
const EDU_OPTS     = ["Bachelor's or above", "Master's or above", 'Any'];
const DIET_OPTS    = ['Vegetarian Only', 'Non-Vegetarian OK', 'Any'];

export default function Step6PartnerPrefsScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const [ageMin, setAgeMin]       = useState('21');
  const [ageMax, setAgeMax]       = useState('30');
  const [htMin, setHtMin]         = useState('150');
  const [htMax, setHtMax]         = useState('185');
  const [religion, setReligion]   = useState<string[]>(['Any']);
  const [marital, setMarital]     = useState<string[]>(['Any']);
  const [edu, setEdu]             = useState<string[]>(['Any']);
  const [diet, setDiet]           = useState<string[]>(['Any']);

  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set([v]);

  return (
    <OnboardingShell
      step={6}
      title="Partner Preferences"
      subtitle="Tell us what you're looking for — we'll find the best matches."
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingPhotoUpload')}
    >
      {/* Age range */}
      <Field label="Age Range">
        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginBottom: 4 }]}>{'Min age'}</Text>
            <TInput value={ageMin} onChangeText={setAgeMin} keyboardType="numeric" placeholder="21" />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginBottom: 4 }]}>{'Max age'}</Text>
            <TInput value={ageMax} onChangeText={setAgeMax} keyboardType="numeric" placeholder="35" />
          </View>
        </View>
      </Field>

      {/* Height range */}
      <Field label="Height Range (cm)">
        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginBottom: 4 }]}>{'Min'}</Text>
            <TInput value={htMin} onChangeText={setHtMin} keyboardType="numeric" placeholder="150" />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginBottom: 4 }]}>{'Max'}</Text>
            <TInput value={htMax} onChangeText={setHtMax} keyboardType="numeric" placeholder="185" />
          </View>
        </View>
      </Field>

      <Field label="Religion">
        <ChipGroup options={RELIGIONS} selected={religion} onToggle={single(setReligion)} />
      </Field>
      <Field label="Marital Status">
        <ChipGroup options={MARITAL_OPTS} selected={marital} onToggle={single(setMarital)} />
      </Field>
      <Field label="Education">
        <ChipGroup options={EDU_OPTS} selected={edu} onToggle={single(setEdu)} />
      </Field>
      <Field label="Diet Preference">
        <ChipGroup options={DIET_OPTS} selected={diet} onToggle={single(setDiet)} />
      </Field>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-start' } });
