import React, { useState } from 'react';
import { View } from 'react-native';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { testIds } from '@constants/testIds';
import { OnboardingShell, Field, TInput, ChipGroup } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingBasicInfo'>;

const GENDERS = ['Male', 'Female', 'Other'];
const MARITAL = ['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce'];

function formatDobInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export default function Step1BasicInfoScreen({ navigation }: Props): React.JSX.Element {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [dob, setDob]             = useState('');
  const [height, setHeight]       = useState('');
  const [weight, setWeight]       = useState('');
  const [gender, setGender]       = useState<string[]>([]);
  const [marital, setMarital]     = useState<string[]>([]);

  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (val: string) =>
    set([val]); // single select

  const dobDigits = dob.replace(/\D/g, '');
  const canContinue = firstName.trim().length > 0 && gender.length > 0 && dobDigits.length === 8;

  return (
    <OnboardingShell
      step={1}
      title="Tell us about yourself"
      subtitle="This helps us find you the most compatible matches."
      onContinue={() => navigation.navigate('OnboardingReligionCaste')}
      continueDisabled={!canContinue}
    >
      <Field label="First Name *">
        <TInput value={firstName} onChangeText={setFirstName} placeholder="e.g. Rahul" testID={testIds.onboarding.firstName} />
      </Field>
      <Field label="Last Name">
        <TInput value={lastName} onChangeText={setLastName} placeholder="e.g. Sharma" />
      </Field>
      <Field label="Date of Birth * (DD/MM/YYYY)">
        <TInput
          value={dob}
          onChangeText={(text) => setDob(formatDobInput(text))}
          placeholder="e.g. 15/03/1995"
          keyboardType="number-pad"
          maxLength={10}
          testID={testIds.onboarding.dob}
        />
      </Field>
      <Field label="Gender *">
        <ChipGroup options={GENDERS} selected={gender} onToggle={toggle(setGender)} />
      </Field>
      <Field label="Marital Status *">
        <ChipGroup options={MARITAL} selected={marital} onToggle={toggle(setMarital)} />
      </Field>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Field label="Height (cm)">
            <TInput value={height} onChangeText={setHeight} placeholder="e.g. 172" keyboardType="numeric" />
          </Field>
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Weight (kg)">
            <TInput value={weight} onChangeText={setWeight} placeholder="e.g. 65" keyboardType="numeric" />
          </Field>
        </View>
      </View>
    </OnboardingShell>
  );
}
