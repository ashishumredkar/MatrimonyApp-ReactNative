/// <reference types="detox/globals" />

import { testIds } from '@constants/testIds';

import { completeAuthFlow } from './auth';
import { launchFreshApp } from './launch';

describe('Smoke: auth flow', () => {
  beforeAll(async () => {
    await launchFreshApp();
  });

  it('selects language, logs in with demo OTP, and reaches onboarding step 1', async () => {
    await completeAuthFlow();
    await expect(element(by.id(testIds.onboarding.continueButton))).toBeVisible();
    await expect(element(by.id(testIds.onboarding.firstName))).toBeVisible();
  });
});
