import React, { useState } from 'react';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { OnboardingShell, Field, TInput, ChipGroup } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingEducationProfession'>;

const QUALIFICATIONS = ['High School', 'Diploma', "Bachelor's", "Master's", 'MBA', 'M.Tech', 'Ph.D', 'CA/CS/ICWA', 'Other'];
const EMPLOYMENT     = ['Employed – Private Sector', 'Employed – Govt / PSU', 'Self Employed / Business', 'Freelancer', 'Not Working', 'Student'];
const INCOME_BANDS   = ['< 2 LPA', '2–5 LPA', '5–10 LPA', '10–15 LPA', '15–25 LPA', '25–50 LPA', '> 50 LPA'];

export default function Step3EducationScreen({ navigation }: Props): React.JSX.Element {
  const [qual, setQual]         = useState<string[]>([]);
  const [college, setCollege]   = useState('');
  const [employ, setEmploy]     = useState<string[]>([]);
  const [company, setCompany]   = useState('');
  const [occupation, setOcc]    = useState('');
  const [income, setIncome]     = useState<string[]>([]);

  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set([v]);
  const canContinue = qual.length > 0 && employ.length > 0;

  return (
    <OnboardingShell
      step={3}
      title="Education & Career"
      subtitle="Your professional background helps matches understand your lifestyle."
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingFamilyBackground')}
      continueDisabled={!canContinue}
    >
      <Field label="Highest Qualification *">
        <ChipGroup options={QUALIFICATIONS} selected={qual} onToggle={single(setQual)} />
      </Field>
      <Field label="College / University">
        <TInput value={college} onChangeText={setCollege} placeholder="e.g. IIT Bombay, DU, Pune University…" />
      </Field>
      <Field label="Employment Status *">
        <ChipGroup options={EMPLOYMENT} selected={employ} onToggle={single(setEmploy)} />
      </Field>
      <Field label="Occupation / Job Title">
        <TInput value={occupation} onChangeText={setOcc} placeholder="e.g. Software Engineer, Doctor…" />
      </Field>
      <Field label="Company / Organisation">
        <TInput value={company} onChangeText={setCompany} placeholder="Optional" />
      </Field>
      <Field label="Annual Income">
        <ChipGroup options={INCOME_BANDS} selected={income} onToggle={single(setIncome)} />
      </Field>
    </OnboardingShell>
  );
}
