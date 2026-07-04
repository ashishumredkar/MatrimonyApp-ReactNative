import React, { useState } from 'react';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { OnboardingShell, Field, TInput, ChipGroup } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingFamilyBackground'>;

const FAMILY_TYPES   = ['Nuclear', 'Joint', 'Extended'];
const FAMILY_VALUES  = ['Conservative', 'Moderate', 'Liberal'];
const SIBLINGS_OPTS  = ['None', '1', '2', '3', '4+'];

export default function Step4FamilyScreen({ navigation }: Props): React.JSX.Element {
  const [fatherOcc, setFatherOcc] = useState('');
  const [motherOcc, setMotherOcc] = useState('');
  const [siblings, setSiblings]   = useState<string[]>([]);
  const [famType, setFamType]     = useState<string[]>([]);
  const [famValues, setFamValues] = useState<string[]>([]);
  const [aboutFam, setAboutFam]   = useState('');

  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set([v]);

  return (
    <OnboardingShell
      step={4}
      title="Family Background"
      subtitle="Family plays a central role in matrimony. Share a bit about yours."
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingLifestyle')}
    >
      <Field label="Father's Occupation">
        <TInput value={fatherOcc} onChangeText={setFatherOcc} placeholder="e.g. Retired IAS Officer, Business…" />
      </Field>
      <Field label="Mother's Occupation">
        <TInput value={motherOcc} onChangeText={setMotherOcc} placeholder="e.g. School Teacher, Homemaker…" />
      </Field>
      <Field label="Number of Siblings">
        <ChipGroup options={SIBLINGS_OPTS} selected={siblings} onToggle={single(setSiblings)} />
      </Field>
      <Field label="Family Type">
        <ChipGroup options={FAMILY_TYPES} selected={famType} onToggle={single(setFamType)} />
      </Field>
      <Field label="Family Values">
        <ChipGroup options={FAMILY_VALUES} selected={famValues} onToggle={single(setFamValues)} />
      </Field>
      <Field label="About Family (optional)">
        <TInput value={aboutFam} onChangeText={setAboutFam} placeholder="Share anything you'd like matches to know…" multiline />
      </Field>
    </OnboardingShell>
  );
}
