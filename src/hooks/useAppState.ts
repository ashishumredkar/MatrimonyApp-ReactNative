import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';

export function useAppState(cbs: { onForeground?: () => void; onBackground?: () => void; onInactive?: () => void }): void {
  const prev = useRef<AppStateStatus>(AppState.currentState);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      const p = prev.current; prev.current = next;
      if (next === 'active' && p !== 'active') cbs.onForeground?.();
      else if (next === 'background') cbs.onBackground?.();
      else if (next === 'inactive') cbs.onInactive?.();
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
