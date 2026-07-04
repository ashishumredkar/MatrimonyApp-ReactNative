import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface BiometricAvailability {
  available: boolean;
  biometryType: string;
}

export interface BiometricAuthResult {
  success: boolean;
  errorCode: string | null;
  errorMessage: string | null;
}

export interface CompressedImageResult {
  uri: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface Spec extends TurboModule {
  getBiometricAvailability(): Promise<BiometricAvailability>;
  authenticateWithBiometrics(reason: string): Promise<BiometricAuthResult>;
  compressImage(
    filePath: string,
    maxWidth: number,
    maxHeight: number,
    quality: number,
  ): Promise<CompressedImageResult>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeMatrimonyKit');
