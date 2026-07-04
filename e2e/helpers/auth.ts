/// <reference types="detox/globals" />

import { testIds } from '@constants/testIds';

export async function selectEnglishLanguage(): Promise<void> {
  await waitFor(element(by.id(testIds.language.optionEn))).toBeVisible().withTimeout(15000);
  await element(by.id(testIds.language.optionEn)).tap();
}

export async function loginWithDemoOtp(
  phone = '9876543210',
  otp = '123456',
): Promise<void> {
  await waitFor(element(by.id(testIds.auth.phoneInput))).toBeVisible().withTimeout(10000);
  await element(by.id(testIds.auth.phoneInput)).typeText(phone);
  await element(by.id(testIds.auth.sendOtpButton)).tap();
  await waitFor(element(by.id(testIds.auth.otpInput))).toBeVisible().withTimeout(10000);
  await element(by.id(testIds.auth.otpInput)).typeText(otp);
  await waitFor(element(by.id(testIds.onboarding.continueButton))).toBeVisible().withTimeout(15000);
}

export async function completeAuthFlow(): Promise<void> {
  await selectEnglishLanguage();
  await loginWithDemoOtp();
}
