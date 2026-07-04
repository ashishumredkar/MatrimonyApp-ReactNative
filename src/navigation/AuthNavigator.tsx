import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { AuthStackParams } from './types';

// ─── Lazy imports ─────────────────────────────────────────────────────────────
const LanguageBootstrapScreen = React.lazy(() => import('@screens/auth/LanguageBootstrapScreen'));
const LoginScreen = React.lazy(() => import('@screens/auth/LoginScreen'));
const OtpVerifyScreen = React.lazy(() => import('@screens/auth/OtpVerifyScreen'));

const Stack = createNativeStackNavigator<AuthStackParams>();

export function AuthNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'ios_from_right' }}>
      <Stack.Screen name="LanguageBootstrap" component={LanguageBootstrapScreen as React.ComponentType} />
      <Stack.Screen name="Login" component={LoginScreen as React.ComponentType} />
      <Stack.Screen name="OtpVerify" component={OtpVerifyScreen as React.ComponentType} />
    </Stack.Navigator>
  );
}
