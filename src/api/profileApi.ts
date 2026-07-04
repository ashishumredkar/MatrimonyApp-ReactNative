import { z } from 'zod';
import { apiClient, uploadClient } from './axiosClient';

// ─── Schemas ─────────────────────────────────────────────────────────────────

export const ProfileSummarySchema = z.object({
  id: z.string(), userId: z.string(), firstName: z.string(), lastName: z.string(),
  ageYears: z.number(), gender: z.enum(['male', 'female', 'other']),
  heightCm: z.number(), maritalStatus: z.string(),
  religion: z.string(), caste: z.string().optional(), motherTongue: z.string(),
  occupation: z.string().optional(), annualIncome: z.string().optional(),
  city: z.string(), state: z.string(),
  profilePhotoUrl: z.string().url().nullable(), profilePhotoBlurHash: z.string().optional(),
  isVerified: z.boolean(), isPremium: z.boolean(),
  completenessPercent: z.number(), lastActiveAt: z.string(),
  compatibilityScore: z.number().optional(),
  interestStatus: z.enum(['none', 'sent', 'received', 'accepted', 'declined']).optional(),
});

export const ProfileDetailSchema = ProfileSummarySchema.extend({
  aboutMe: z.string().optional(), weightKg: z.number().optional(),
  subCaste: z.string().optional(), gothra: z.string().optional(),
  manglikStatus: z.enum(['yes', 'no', 'partial', 'doNotKnow']),
  highestQualification: z.string(), employmentStatus: z.string(),
  collegeName: z.string().optional(), companyName: z.string().optional(), workLocation: z.string().optional(),
  diet: z.string(), smoking: z.string(), drinking: z.string(),
  hobbies: z.array(z.string()), languagesKnown: z.array(z.string()),
  fatherOccupation: z.string().optional(), motherOccupation: z.string().optional(),
  siblings: z.number().optional(), familyType: z.string().optional(), familyValues: z.string().optional(),
  rashi: z.string().optional(), nakshatra: z.string().optional(), gotra: z.string().optional(),
  birthTime: z.string().optional(), birthPlace: z.string().optional(),
  photos: z.array(z.object({ id: z.string(), url: z.string().url(), blurhash: z.string().optional(), isProfile: z.boolean(), order: z.number() })),
  partnerPreferences: z.object({
    ageMin: z.number(), ageMax: z.number(),
    heightMin: z.number().optional(), heightMax: z.number().optional(),
    religions: z.array(z.string()), castes: z.array(z.string()),
    educations: z.array(z.string()), professions: z.array(z.string()),
    maritalStatuses: z.array(z.string()), openToAllReligions: z.boolean(), openToAllCastes: z.boolean(),
  }),
  verificationStatus: z.enum(['unverified', 'pending', 'verified', 'rejected']),
  createdAt: z.string(), updatedAt: z.string(),
});

export type ProfileSummary = z.infer<typeof ProfileSummarySchema>;
export type ProfileDetail = z.infer<typeof ProfileDetailSchema>;

const PaginatedProfilesSchema = z.object({
  data: z.array(ProfileSummarySchema),
  nextCursor: z.string().nullable(),
  total: z.number(),
});

// ─── API Functions ────────────────────────────────────────────────────────────

export async function getMyProfile(): Promise<ProfileDetail> {
  const { data } = await apiClient.get<unknown>('/profiles/me');
  return ProfileDetailSchema.parse(data);
}

export async function getProfileById(id: string): Promise<ProfileDetail> {
  const { data } = await apiClient.get<unknown>(`/profiles/${id}`);
  return ProfileDetailSchema.parse(data);
}

export async function getDiscoveryFeed(params: {
  cursor?: string; filters?: Record<string, unknown>; limit?: number;
}): Promise<z.infer<typeof PaginatedProfilesSchema>> {
  const { data } = await apiClient.get<unknown>('/discovery/feed', { params: { cursor: params.cursor, limit: params.limit ?? 20, ...params.filters } });
  return PaginatedProfilesSchema.parse(data);
}

export async function uploadProfilePhoto(localUri: string, isProfile: boolean): Promise<{ url: string; id: string }> {
  const formData = new FormData();
  formData.append('photo', { uri: localUri, type: 'image/jpeg', name: 'photo.jpg' } as unknown as Blob);
  formData.append('isProfile', String(isProfile));
  const { data } = await uploadClient.post<{ url: string; id: string }>('/profiles/photos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data;
}

export async function updateProfile(payload: Partial<ProfileDetail>): Promise<ProfileDetail> {
  const { data } = await apiClient.patch<unknown>('/profiles/me', payload);
  return ProfileDetailSchema.parse(data);
}

export async function deleteProfilePhoto(photoId: string): Promise<void> {
  await apiClient.delete(`/profiles/photos/${photoId}`);
}
