jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    set: jest.fn(), getString: jest.fn(), getNumber: jest.fn(), getBoolean: jest.fn(),
    delete: jest.fn(), contains: jest.fn(), clearAll: jest.fn(),
  })),
}));

jest.mock('@react-native-firebase/app', () => ({}));
jest.mock('@react-native-firebase/auth', () => () => ({ signOut: jest.fn(), currentUser: null }));
jest.mock('@react-native-firebase/firestore', () => () => ({}));
jest.mock('@react-native-firebase/messaging', () => () => ({ deleteToken: jest.fn() }));
jest.mock('@react-native-firebase/remote-config', () => () => ({ getValue: jest.fn(() => ({ asString: () => '' })), fetchAndActivate: jest.fn() }));
jest.mock('@react-native-firebase/analytics', () => () => ({ logEvent: jest.fn() }));
jest.mock('@react-native-firebase/storage', () => () => ({}));
jest.mock('@react-native-firebase/perf', () => () => ({}));

jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn().mockResolvedValue({ isConnected: true, isInternetReachable: true, type: 'wifi' }),
  addEventListener: jest.fn().mockReturnValue(jest.fn()),
}));

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(), wrap: (c: unknown) => c, captureException: jest.fn(),
  captureMessage: jest.fn(), addBreadcrumb: jest.fn(), withScope: jest.fn(),
}));

jest.mock('react-native-fast-image', () => ({
  __esModule: true,
  default: jest.fn().mockReturnValue(null),
  priority: { low: 'low', normal: 'normal', high: 'high' },
  cacheControl: { immutable: 'immutable', web: 'web', cacheOnly: 'cacheOnly' },
  resizeMode: { contain: 'contain', cover: 'cover', stretch: 'stretch', center: 'center' },
  clearMemoryCache: jest.fn().mockResolvedValue(undefined),
  clearDiskCache: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('react-native-permissions', () => ({
  check: jest.fn().mockResolvedValue('granted'),
  request: jest.fn().mockResolvedValue('granted'),
  PERMISSIONS: { IOS: {}, ANDROID: {} }, RESULTS: { GRANTED: 'granted', DENIED: 'denied', BLOCKED: 'blocked', LIMITED: 'limited' },
}));

jest.mock('react-native-localize', () => ({
  getLocales: () => [{ languageCode: 'en', countryCode: 'IN' }],
}));

jest.mock('react-native-splash-screen', () => ({ hide: jest.fn(), show: jest.fn() }));

// Silence console in tests
global.console = { ...console, warn: jest.fn(), error: jest.fn() };
