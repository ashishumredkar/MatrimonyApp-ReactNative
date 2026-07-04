import { appStorage } from '@utils/storage';
import { MMKV_KEYS } from '@constants/index';

export interface StoredTokens {
  accessToken: string; refreshToken: string;
  accessTokenExpiresAt: number; refreshTokenExpiresAt: number;
}

export const tokenStorage = {
  getAccessToken: (): string | undefined => appStorage.getString(MMKV_KEYS.ACCESS_TOKEN),
  getRefreshToken: (): string | undefined => appStorage.getString(MMKV_KEYS.REFRESH_TOKEN),
  getAccessTokenExpiry: (): number => appStorage.getNumber(MMKV_KEYS.TOKEN_EXPIRY) ?? 0,
  getRefreshTokenExpiry: (): number => appStorage.getNumber(MMKV_KEYS.REFRESH_EXPIRY) ?? 0,
  saveTokens(t: StoredTokens): void {
    appStorage.set(MMKV_KEYS.ACCESS_TOKEN, t.accessToken);
    appStorage.set(MMKV_KEYS.REFRESH_TOKEN, t.refreshToken);
    appStorage.set(MMKV_KEYS.TOKEN_EXPIRY, t.accessTokenExpiresAt);
    appStorage.set(MMKV_KEYS.REFRESH_EXPIRY, t.refreshTokenExpiresAt);
  },
  clearTokens(): void {
    [MMKV_KEYS.ACCESS_TOKEN, MMKV_KEYS.REFRESH_TOKEN, MMKV_KEYS.TOKEN_EXPIRY, MMKV_KEYS.REFRESH_EXPIRY].forEach((k) => appStorage.delete(k));
  },
  isAccessTokenValid(): boolean {
    const token = this.getAccessToken();
    return token !== undefined && Date.now() < this.getAccessTokenExpiry() - 60_000;
  },
  isRefreshTokenValid(): boolean {
    const token = this.getRefreshToken();
    return token !== undefined && Date.now() < this.getRefreshTokenExpiry();
  },
};
