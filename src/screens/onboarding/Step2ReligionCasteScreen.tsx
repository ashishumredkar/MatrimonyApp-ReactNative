import React, { useState } from 'react';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { OnboardingShell, Field, TInput, ChipGroup } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingReligionCaste'>;

const RELIGIONS     = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain', 'Buddhist', 'Parsi', 'Jewish', 'No Religion', 'Other'];
const MOTHER_TONGUES = ['Hindi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu', 'Other'];

export default function Step2ReligionCasteScreen({ navigation }: Props): React.JSX.Element {
  const [religion, setReligion]   = useState<string[]>([]);
  const [caste, setCaste]         = useState('');
  const [subCaste, setSubCaste]   = useState('');
  const [gotra, setGotra]         = useState('');
  const [tongue, setTongue]       = useState<string[]>([]);

  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (val: string) => set([val]);
  const canContinue = religion.length > 0 && tongue.length > 0;

  return (
    <OnboardingShell
      step={2}
      title="Religion & Background"
      subtitle="Helps match cultural compatibility and family expectations."
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingEducationProfession')}
      continueDisabled={!canContinue}
    >
      <Field label="Religion *">
        <ChipGroup options={RELIGIONS} selected={religion} onToggle={single(setReligion)} />
      </Field>
      <Field label="Caste">
        <TInput value={caste} onChangeText={setCaste} placeholder="e.g. Brahmin, Rajput, Khatri…" />
      </Field>
      <Field label="Sub-caste / Community">
        <TInput value={subCaste} onChangeText={setSubCaste} placeholder="Optional" />
      </Field>
      <Field label="Gotra (for Hindus)">
        <TInput value={gotra} onChangeText={setGotra} placeholder="Optional" />
      </Field>
      <Field label="Mother Tongue *">
        <ChipGroup options={MOTHER_TONGUES} selected={tongue} onToggle={single(setTongue)} />
      </Field>
    </OnboardingShell>
  );
}
