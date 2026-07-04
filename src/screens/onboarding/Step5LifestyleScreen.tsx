import React, { useState } from 'react';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { OnboardingShell, Field, ChipGroup, TInput } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingLifestyle'>;

const DIET_OPTS    = ['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Jain', 'Vegan'];
const SMOKE_OPTS   = ['No', 'Occasionally', 'Yes'];
const DRINK_OPTS   = ['No', 'Occasionally', 'Yes'];
const HOBBIES_OPTS = [
  'Reading', 'Travel', 'Cooking', 'Music', 'Sports', 'Fitness / Gym',
  'Movies', 'Photography', 'Art / Painting', 'Chess', 'Dancing',
  'Gaming', 'Yoga / Meditation', 'Trekking', 'Gardening', 'Volunteering',
];

export default function Step5LifestyleScreen({ navigation }: Props): React.JSX.Element {
  const [diet, setDiet]       = useState<string[]>([]);
  const [smoke, setSmoke]     = useState<string[]>([]);
  const [drink, setDrink]     = useState<string[]>([]);
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [aboutMe, setAboutMe] = useState('');

  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set([v]);
  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) =>
    set((prev) => prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]);

  const canContinue = diet.length > 0;

  return (
    <OnboardingShell
      step={5}
      title="Lifestyle & Interests"
      subtitle="Let your personality shine — matches notice this!"
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingPartnerPreferences')}
      continueDisabled={!canContinue}
    >
      <Field label="Diet *">
        <ChipGroup options={DIET_OPTS} selected={diet} onToggle={single(setDiet)} />
      </Field>
      <Field label="Smoking">
        <ChipGroup options={SMOKE_OPTS} selected={smoke} onToggle={single(setSmoke)} />
      </Field>
      <Field label="Drinking">
        <ChipGroup options={DRINK_OPTS} selected={drink} onToggle={single(setDrink)} />
      </Field>
      <Field label="Hobbies & Interests (pick all that apply)">
        <ChipGroup options={HOBBIES_OPTS} selected={hobbies} onToggle={toggle(setHobbies)} />
      </Field>
      <Field label="About Me">
        <TInput value={aboutMe} onChangeText={setAboutMe} placeholder="Write a short bio — what makes you, you?" multiline />
      </Field>
    </OnboardingShell>
  );
}
