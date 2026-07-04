import { z } from 'zod';
import { apiClient } from './axiosClient';
import { tokenStorage } from './tokenStorage';

// ─── Schemas ─────────────────────────────────────────────────────────────────

const UserSchema = z.object({
  id: z.string(), firebaseUid: z.string(), phone: z.string(),
  email: z.string().email().nullable(), displayName: z.string().nullable(),
  photoUrl: z.string().url().nullable(), isProfileComplete: z.boolean(),
  profileId: z.string().nullable(), createdAt: z.string(), updatedAt: z.string(),
});

const LoginResponseSchema = z.object({
  user: UserSchema, accessToken: z.string(), refreshToken: z.string(),
  accessTokenExpiresAt: z.number(), refreshTokenExpiresAt: z.number(),
});

export type User = z.infer<typeof UserSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

// ─── API Functions ────────────────────────────────────────────────────────────

export async function loginWithPhone(phone: string, otp: string): Promise<LoginResponse> {
  const { data } = await apiClient.post<unknown>('/auth/login/phone', { phone, otp });
  const parsed = LoginResponseSchema.parse(data);
  tokenStorage.saveTokens({
    accessToken: parsed.accessToken, refreshToken: parsed.refreshToken,
    accessTokenExpiresAt: parsed.accessTokenExpiresAt, refreshTokenExpiresAt: parsed.refreshTokenExpiresAt,
  });
  return parsed;
}

export async function loginWithGoogle(idToken: string): Promise<LoginResponse> {
  const { data } = await apiClient.post<unknown>('/auth/login/google', { idToken });
  const parsed = LoginResponseSchema.parse(data);
  tokenStorage.saveTokens({ accessToken: parsed.accessToken, refreshToken: parsed.refreshToken, accessTokenExpiresAt: parsed.accessTokenExpiresAt, refreshTokenExpiresAt: parsed.refreshTokenExpiresAt });
  return parsed;
}

export async function loginWithApple(identityToken: string, nonce: string): Promise<LoginResponse> {
  const { data } = await apiClient.post<unknown>('/auth/login/apple', { identityToken, nonce });
  const parsed = LoginResponseSchema.parse(data);
  tokenStorage.saveTokens({ accessToken: parsed.accessToken, refreshToken: parsed.refreshToken, accessTokenExpiresAt: parsed.accessTokenExpiresAt, refreshTokenExpiresAt: parsed.refreshTokenExpiresAt });
  return parsed;
}

export async function sendOtp(phone: string): Promise<{ expiresIn: number }> {
  const { data } = await apiClient.post<{ expiresIn: number }>('/auth/otp/send', { phone });
  return data;
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<unknown>('/auth/me');
  return UserSchema.parse(data);
}
