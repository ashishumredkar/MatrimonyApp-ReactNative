/// <reference types="detox/globals" />

import { device } from 'detox';

import { testIds } from '@constants/testIds';

/** Launch with a clean MMKV / auth state. */
export async function launchFreshApp(): Promise<void> {
  await device.launchApp({ newInstance: true, delete: true });
}

/** Wait until an element matching testID is visible. */
export async function waitForId(testID: string, timeout = 15000): Promise<void> {
  await waitFor(element(by.id(testID))).toBeVisible().withTimeout(timeout);
}
