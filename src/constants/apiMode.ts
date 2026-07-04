import { USE_DEMO_DATA, USE_LOCAL_BACKEND } from './env';

export { USE_LOCAL_BACKEND } from './env';

/**
 * Demo fixtures / mock auth when USE_DEMO_DATA=true, or in dev builds without
 * a local backend (USE_LOCAL_BACKEND=false).
 */
export const isDemoDataMode = USE_DEMO_DATA || (__DEV__ && !USE_LOCAL_BACKEND);
