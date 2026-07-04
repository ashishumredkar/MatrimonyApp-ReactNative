/// <reference types="detox/globals" />

import { testIds } from '@constants/testIds';

import { completeAuthFlow } from './helpers/auth';
import { launchFreshApp } from './helpers/launch';
import { completeOnboarding } from './helpers/onboarding';

describe('Core demo flow', () => {
  beforeAll(async () => {
    await launchFreshApp();
  });

  it('walks language → OTP → onboarding → discover → interest → match → chat', async () => {
    await completeAuthFlow();
    await completeOnboarding();

    // Discover — send interest via action button
    await expect(element(by.id(testIds.discover.feed))).toBeVisible();
    await element(by.id(testIds.discover.sendInterest)).tap();

    // Interests — accept a pending received interest
    await element(by.id(testIds.tabs.interests)).tap();
    await waitFor(element(by.id(testIds.interests.accept('int_r_001')))).toBeVisible().withTimeout(5000);
    await element(by.id(testIds.interests.accept('int_r_001'))).tap();

    // Matches — seeded demo mutual matches
    await element(by.id(testIds.tabs.matches)).tap();
    await waitFor(element(by.id(testIds.matches.card('match_001')))).toBeVisible().withTimeout(5000);
    await expect(element(by.id(testIds.matches.card('match_001')))).toBeVisible();

    // Messages — open chat, send message, receive simulated demo reply
    await element(by.id(testIds.tabs.messages)).tap();
    await waitFor(element(by.id(testIds.messages.conversation('match_001')))).toBeVisible().withTimeout(5000);
    await element(by.id(testIds.messages.conversation('match_001'))).tap();
    await waitFor(element(by.id(testIds.messages.chatInput))).toBeVisible().withTimeout(5000);

    const outgoing = 'Hello from E2E';
    await element(by.id(testIds.messages.chatInput)).typeText(outgoing);
    await element(by.id(testIds.messages.chatSend)).tap();
    await waitFor(element(by.text(outgoing))).toBeVisible().withTimeout(3000);

    // First demo bot reply for match_001 (replyIndex 0)
    await waitFor(element(by.text("I'll let you know when I'm free this weekend! 😊"))).toBeVisible().withTimeout(5000);
  });
});
