import React, { useCallback, useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '@theme/index';
import { TOAST_DURATION_MS } from '@constants/index';

export type ToastType = 'success' | 'error' | 'info' | 'warning';
export interface ToastMessage { id: string; message: string; type: ToastType; duration?: number }

type Listener = (t: ToastMessage) => void;
const listeners = new Set<Listener>();

export const toastManager = {
  show: (message: string, type: ToastType = 'info', duration?: number): void => {
    listeners.forEach((l) => l({ id: `t_${Date.now()}`, message, type, duration }));
  },
  success: (m: string, d?: number) => toastManager.show(m, 'success', d),
  error: (m: string, d?: number) => toastManager.show(m, 'error', d),
  info: (m: string, d?: number) => toastManager.show(m, 'info', d),
  warning: (m: string, d?: number) => toastManager.show(m, 'warning', d),
  _sub: (l: Listener) => { listeners.add(l); return () => listeners.delete(l); },
};

const ToastItem = React.memo(function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }): React.JSX.Element {
  const { colors, radii, spacing, textStyles } = useTheme();
  const op = useSharedValue(0); const ty = useSharedValue(-20);
  const dur = toast.duration ?? TOAST_DURATION_MS;
  const dismiss = useCallback(() => onDismiss(toast.id), [onDismiss, toast.id]);
  useEffect(() => {
    op.value = withSequence(withTiming(1, { duration: 250 }), withDelay(dur, withTiming(0, { duration: 250 }, (ok) => { if (ok) runOnJS(dismiss)(); })));
    ty.value = withTiming(0, { duration: 250 });
  }, [op, ty, dur, dismiss]);
  const aStyle = useAnimatedStyle(() => ({ opacity: op.value, transform: [{ translateY: ty.value }] }));
  const bg = toast.type === 'success' ? colors.success : toast.type === 'error' ? colors.error : toast.type === 'warning' ? colors.warning : colors.textPrimary;
  return (
    <Animated.View style={[aStyle, { backgroundColor: bg, borderRadius: radii.md, paddingHorizontal: spacing.base, paddingVertical: spacing.sm, marginBottom: spacing.sm, alignSelf: 'center', maxWidth: '90%' }]} accessibilityLiveRegion="polite">
      <Text style={[textStyles['bodySmMedium'] as object, { color: '#fff' }]}>{toast.message}</Text>
    </Animated.View>
  );
});

export function ToastContainer(): React.JSX.Element {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);
  useEffect(() => toastManager._sub((t) => setToasts((p) => [...p, t])), []);
  const onDismiss = useCallback((id: string) => setToasts((p) => p.filter((t) => t.id !== id)), []);
  return (
    <Animated.View style={styles.container} pointerEvents="none">
      {toasts.map((t) => <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />)}
    </Animated.View>
  );
}
const styles = StyleSheet.create({ container: { position: 'absolute', top: 60, left: 0, right: 0, alignItems: 'center', zIndex: 1000 } });
