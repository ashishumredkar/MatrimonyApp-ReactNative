import { Platform } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

import { compressImage, type CompressedImageResult } from '@native/index';

export type PickedProfilePhoto = CompressedImageResult;

async function ensurePhotoLibraryPermission(): Promise<boolean> {
  const perm =
    Platform.OS === 'ios' ? PERMISSIONS.IOS.PHOTO_LIBRARY : PERMISSIONS.ANDROID.READ_MEDIA_IMAGES;
  let status = await check(perm);
  if (status === RESULTS.DENIED) status = await request(perm);
  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
}

export async function pickAndCompressProfilePhoto(): Promise<PickedProfilePhoto | null> {
  const granted = await ensurePhotoLibraryPermission();
  if (!granted) return null;

  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
    quality: 1,
  });

  const asset = result.assets?.[0];
  if (result.didCancel === true || asset?.uri == null) return null;

  return compressImage({ uri: asset.uri });
}

export function formatPhotoSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
