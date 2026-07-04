import { useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import type { NetInfoState } from '@react-native-community/netinfo';

export interface NetworkStatus { isConnected: boolean; isInternetReachable: boolean; connectionType: string }

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({ isConnected: true, isInternetReachable: true, connectionType: 'unknown' });

  useEffect(() => {
    void NetInfo.fetch().then((s: NetInfoState) => {
      setStatus({ isConnected: s.isConnected ?? false, isInternetReachable: s.isInternetReachable ?? false, connectionType: s.type });
    });
    return NetInfo.addEventListener((s: NetInfoState) => {
      setStatus({ isConnected: s.isConnected ?? false, isInternetReachable: s.isInternetReachable ?? false, connectionType: s.type });
    });
  }, []);

  return status;
}

export function useOnReconnect(callback: () => void): void {
  const wasOffline = useRef(false);
  const { isConnected } = useNetworkStatus();
  useEffect(() => {
    if (!isConnected) { wasOffline.current = true; }
    else if (wasOffline.current) { wasOffline.current = false; callback(); }
  }, [isConnected, callback]);
}
