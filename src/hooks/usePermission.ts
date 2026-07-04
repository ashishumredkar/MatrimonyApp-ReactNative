import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import type { Permission, PermissionStatus } from 'react-native-permissions';

export type PermissionType = 'camera' | 'photoLibrary' | 'location' | 'notification' | 'microphone';

const MAP: Record<PermissionType, { ios: Permission; android: Permission }> = {
  camera: { ios: PERMISSIONS.IOS.CAMERA, android: PERMISSIONS.ANDROID.CAMERA },
  photoLibrary: { ios: PERMISSIONS.IOS.PHOTO_LIBRARY, android: PERMISSIONS.ANDROID.READ_MEDIA_IMAGES },
  location: { ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE, android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION },
  notification: { ios: PERMISSIONS.IOS.NOTIFICATIONS, android: PERMISSIONS.ANDROID.POST_NOTIFICATIONS },
  microphone: { ios: PERMISSIONS.IOS.MICROPHONE, android: PERMISSIONS.ANDROID.RECORD_AUDIO },
};

export function usePermission(type: PermissionType): {
  status: PermissionStatus | null; request: () => Promise<PermissionStatus>;
  isGranted: boolean; isDenied: boolean; isBlocked: boolean;
} {
  const [status, setStatus] = useState<PermissionStatus | null>(null);
  const perm = Platform.OS === 'ios' ? MAP[type].ios : MAP[type].android;

  useEffect(() => { void check(perm).then(setStatus); }, [perm]);

  const req = useCallback(async (): Promise<PermissionStatus> => {
    const r = await request(perm);
    setStatus(r); return r;
  }, [perm]);

  return { status, request: req, isGranted: status === RESULTS.GRANTED, isDenied: status === RESULTS.DENIED, isBlocked: status === RESULTS.BLOCKED };
}
