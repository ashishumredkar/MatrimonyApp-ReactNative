import React, { useCallback, useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useNetworkStatus, useOnReconnect } from '@hooks/useNetworkStatus';
import { useTheme } from '@theme/index';
import { usePendingMutationStore } from '@store/pendingMutationStore';
import { NETWORK_BANNER_AUTO_DISMISS_MS } from '@constants/index';
import { useCommonT } from '@utils/i18n';

export function NetworkStatusBanner(): React.JSX.Element {
  const { t } = useCommonT();
  const { colors, textStyles, zIndex } = useTheme();
  const { isConnected } = useNetworkStatus();
  const clearAll = usePendingMutationStore((s) => s.clearAll);
  const h = useSharedValue(0); const op = useSharedValue(0);
  const showBanner = useSharedValue(false);
  const [reconnected, setReconnected] = React.useState(false);

  const show = useCallback((online: boolean) => {
    showBanner.value = true;
    h.value = withTiming(48, { duration: 300 }); op.value = withTiming(1, { duration: 300 });
    if (online) {
      setReconnected(true);
      setTimeout(() => { h.value = withTiming(0, { duration: 300 }); op.value = withTiming(0, { duration: 300 }); setReconnected(false); }, NETWORK_BANNER_AUTO_DISMISS_MS);
    }
  }, [h, op, showBanner]);

  useEffect(() => { if (!isConnected) show(false); }, [isConnected, show]);

  const handleReconnect = useCallback(() => { clearAll(); show(true); }, [clearAll, show]);
  useOnReconnect(handleReconnect);

  const aStyle = useAnimatedStyle(() => ({ height: h.value, opacity: op.value }));

  return (
    <Animated.View style={[aStyle, { overflow: 'hidden', zIndex: zIndex.banner, backgroundColor: reconnected ? colors.success : colors.error }]}>
      <Text style={[textStyles['labelSm'] as object, styles.text]}>
        {reconnected ? t('errors.backOnline') : t('errors.offlineTitle')}
      </Text>
    </Animated.View>
  );
}
const styles = StyleSheet.create({ text: { color: '#fff', textAlign: 'center', paddingTop: 4 } });
