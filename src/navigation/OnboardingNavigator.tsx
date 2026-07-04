import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { OnboardingStackParams } from './types';

const S1 = React.lazy(() => import('@screens/onboarding/Step1BasicInfoScreen'));
const S2 = React.lazy(() => import('@screens/onboarding/Step2ReligionCasteScreen'));
const S3 = React.lazy(() => import('@screens/onboarding/Step3EducationScreen'));
const S4 = React.lazy(() => import('@screens/onboarding/Step4FamilyScreen'));
const S5 = React.lazy(() => import('@screens/onboarding/Step5LifestyleScreen'));
const S6 = React.lazy(() => import('@screens/onboarding/Step6PartnerPrefsScreen'));
const S7 = React.lazy(() => import('@screens/onboarding/Step7PhotosScreen'));
const S8 = React.lazy(() => import('@screens/onboarding/Step8LocationScreen'));
const Complete = React.lazy(() => import('@screens/onboarding/OnboardingCompleteScreen'));

const Stack = createNativeStackNavigator<OnboardingStackParams>();

export function OnboardingNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="OnboardingBasicInfo" component={S1 as React.ComponentType} />
      <Stack.Screen name="OnboardingReligionCaste" component={S2 as React.ComponentType} />
      <Stack.Screen name="OnboardingEducationProfession" component={S3 as React.ComponentType} />
      <Stack.Screen name="OnboardingFamilyBackground" component={S4 as React.ComponentType} />
      <Stack.Screen name="OnboardingLifestyle" component={S5 as React.ComponentType} />
      <Stack.Screen name="OnboardingPartnerPreferences" component={S6 as React.ComponentType} />
      <Stack.Screen name="OnboardingPhotoUpload" component={S7 as React.ComponentType} />
      <Stack.Screen name="OnboardingLocationHoroscope" component={S8 as React.ComponentType} />
      <Stack.Screen name="OnboardingComplete" component={Complete as React.ComponentType} />
    </Stack.Navigator>
  );
}
