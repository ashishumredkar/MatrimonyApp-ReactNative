/// <reference types="detox/globals" />

import { testIds } from '@constants/testIds';

async function tapContinue(): Promise<void> {
  await waitFor(element(by.id(testIds.onboarding.continueButton))).toBeVisible().withTimeout(5000);
  await element(by.id(testIds.onboarding.continueButton)).tap();
}

async function tapChip(label: string): Promise<void> {
  await element(by.text(label)).tap();
}

/** Fills minimum required fields across all 8 onboarding steps in demo mode. */
export async function completeOnboarding(): Promise<void> {
  // Step 1 — basic info
  await element(by.id(testIds.onboarding.firstName)).typeText('Rahul');
  await tapChip('Male');
  await element(by.id(testIds.onboarding.dob)).typeText('15031995');
  await tapContinue();

  // Step 2 — religion & background
  await tapChip('Hindu');
  await tapChip('Hindi');
  await tapContinue();

  // Step 3 — education & career
  await tapChip("Bachelor's");
  await tapChip('Employed – Private Sector');
  await tapContinue();

  // Step 4 — family (all optional)
  await tapContinue();

  // Step 5 — lifestyle
  await tapChip('Vegetarian');
  await tapContinue();

  // Step 6 — partner preferences (defaults pre-filled)
  await tapContinue();

  // Step 7 — photos (demo photos pre-loaded in __DEV__)
  await tapContinue();

  // Step 8 — location
  await element(by.id(testIds.onboarding.city)).typeText('Mumbai');
  await element(by.id(testIds.onboarding.state)).typeText('Maharashtra');
  await tapContinue();

  // Completion screen → main tabs
  await waitFor(element(by.id(testIds.onboarding.startButton))).toBeVisible().withTimeout(5000);
  await element(by.id(testIds.onboarding.startButton)).tap();
  await waitFor(element(by.id(testIds.discover.feed))).toBeVisible().withTimeout(15000);
}
