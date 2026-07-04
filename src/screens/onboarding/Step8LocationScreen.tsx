import React, { useState } from 'react';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { testIds } from '@constants/testIds';
import { OnboardingShell, Field, TInput, ChipGroup } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingLocationHoroscope'>;

const RASHIS = [
  'Mesh (Aries)', 'Vrishabh (Taurus)', 'Mithun (Gemini)', 'Kark (Cancer)',
  'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchik (Scorpio)',
  'Dhanu (Sagittarius)', 'Makar (Capricorn)', 'Kumbh (Aquarius)', 'Meen (Pisces)',
];

const MANGLIK = ['Yes', 'No', 'Partial / Anshik', "Don't Know"];

export default function Step8LocationScreen({ navigation }: Props): React.JSX.Element {
  const [city, setCity]         = useState('');
  const [state, setState]       = useState('');
  const [rashi, setRashi]       = useState<string[]>([]);
  const [nakshatra, setNak]     = useState('');
  const [manglik, setManglik]   = useState<string[]>([]);

  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set([v]);
  const canContinue = city.length > 0 && state.length > 0;

  return (
    <OnboardingShell
      step={8}
      title="Location & Horoscope"
      subtitle="Your location helps find matches near you. Horoscope helps with kundali matching."
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingComplete')}
      continueDisabled={!canContinue}
      continueLabel="Finish & View Matches →"
    >
      <Field label="Current City *">
        <TInput value={city} onChangeText={setCity} placeholder="e.g. Mumbai, Bangalore, Delhi…" testID={testIds.onboarding.city} />
      </Field>
      <Field label="State *">
        <TInput value={state} onChangeText={setState} placeholder="e.g. Maharashtra, Karnataka…" testID={testIds.onboarding.state} />
      </Field>
      <Field label="Rashi (Zodiac Sign)">
        <ChipGroup options={RASHIS} selected={rashi} onToggle={single(setRashi)} />
      </Field>
      <Field label="Nakshatra">
        <TInput value={nakshatra} onChangeText={setNak} placeholder="e.g. Rohini, Ashwini… (optional)" />
      </Field>
      <Field label="Manglik Status">
        <ChipGroup options={MANGLIK} selected={manglik} onToggle={single(setManglik)} />
      </Field>
    </OnboardingShell>
  );
}
