import NativeMatrimonyKit, {
  type BiometricAuthResult,
  type BiometricAvailability,
  type CompressedImageResult,
} from '../../specs/NativeMatrimonyKit';

export type {
  BiometricAuthResult,
  BiometricAvailability,
  CompressedImageResult,
};

export interface CompressImageOptions {
  uri: string;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

const DEFAULT_MAX_DIMENSION = 1280;
const DEFAULT_QUALITY = 80;

export async function getBiometricAvailability(): Promise<BiometricAvailability> {
  return NativeMatrimonyKit.getBiometricAvailability();
}

export async function authenticateWithBiometrics(
  reason: string,
): Promise<BiometricAuthResult> {
  return NativeMatrimonyKit.authenticateWithBiometrics(reason);
}

export async function compressImage(
  options: CompressImageOptions,
): Promise<CompressedImageResult> {
  const {uri, maxWidth, maxHeight, quality} = options;

  return NativeMatrimonyKit.compressImage(
    uri,
    maxWidth ?? DEFAULT_MAX_DIMENSION,
    maxHeight ?? DEFAULT_MAX_DIMENSION,
    quality ?? DEFAULT_QUALITY,
  );
}
