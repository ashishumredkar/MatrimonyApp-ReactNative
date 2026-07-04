import React, { useRef, useState } from 'react';
import {
  Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent,
  StatusBar, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CachedImage } from '@components/ui/CachedImage';
import type { DiscoverStackScreenProps } from '@navigation/types';

const { width: W, height: H } = Dimensions.get('window');

type Props = DiscoverStackScreenProps<'FullScreenPhotos'>;

export default function FullScreenPhotosScreen({ route, navigation }: Props): React.JSX.Element {
  const { photoUrls, initialIndex = 0 } = route.params;
  const insets = useSafeAreaInsets();
  const flatRef = useRef<FlatList<string>>(null);
  const thumbRef = useRef<FlatList<string>>(null);
  const [activeIdx, setActiveIdx] = useState(initialIndex);

  // Scroll main pager to initial index on mount
  const onMainLayout = () => {
    if (initialIndex > 0) {
      flatRef.current?.scrollToIndex({ index: initialIndex, animated: false });
    }
  };

  const onMainScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      thumbRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.5 });
    }
  };

  const goTo = (idx: number) => {
    setActiveIdx(idx);
    flatRef.current?.scrollToIndex({ index: idx, animated: true });
    thumbRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.5 });
  };

  return (
    <View style={styles.root}>
      <StatusBar hidden />

      {/* ── Main full-screen pager ───────────────────────────────────────────── */}
      <FlatList
        ref={flatRef}
        data={photoUrls}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onScroll={onMainScroll}
        scrollEventThrottle={16}
        onLayout={onMainLayout}
        getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
        renderItem={({ item }) => (
          <View style={{ width: W, height: H, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
            <CachedImage
              uri={item}
              style={{ width: W, height: H }}
              resizeMode="contain"
            />
          </View>
        )}
      />

      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        {/* Close */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn} activeOpacity={0.75}>
          <Text style={styles.closeTxt}>{'✕'}</Text>
        </TouchableOpacity>

        {/* Counter */}
        <View style={styles.counterBadge}>
          <Text style={styles.counterTxt}>{`${activeIdx + 1} / ${photoUrls.length}`}</Text>
        </View>

        {/* Spacer so counter stays centred */}
        <View style={{ width: 44 }} />
      </View>

      {/* ── Dot indicators ───────────────────────────────────────────────────── */}
      {photoUrls.length > 1 && (
        <View style={styles.dotsRow}>
          {photoUrls.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => goTo(i)} hitSlop={8}>
              <View style={[
                styles.dot,
                { backgroundColor: i === activeIdx ? '#fff' : 'rgba(255,255,255,0.4)', width: i === activeIdx ? 18 : 7 },
              ]} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* ── Thumbnail strip ──────────────────────────────────────────────────── */}
      {photoUrls.length > 1 && (
        <View style={[styles.thumbStrip, { paddingBottom: insets.bottom + 12 }]}>
          <FlatList
            ref={thumbRef}
            data={photoUrls}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => `t${i}`}
            contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
            getItemLayout={(_, index) => ({ length: 64, offset: 72 * index, index })}
            renderItem={({ item, index }) => (
              <TouchableOpacity onPress={() => goTo(index)} activeOpacity={0.8}>
                <CachedImage
                  uri={item}
                  style={[
                    styles.thumb,
                    {
                      borderWidth: index === activeIdx ? 2.5 : 0,
                      borderColor: index === activeIdx ? '#fff' : 'transparent',
                      opacity: index === activeIdx ? 1 : 0.55,
                    },
                  ]}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#000' },
  topBar:       { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  closeBtn:     { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  closeTxt:     { color: '#fff', fontSize: 18, fontWeight: '700', lineHeight: 22 },
  counterBadge: { backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 16 },
  counterTxt:   { color: '#fff', fontSize: 13, fontWeight: '600' },
  dotsRow:      { position: 'absolute', bottom: 108, alignSelf: 'center', flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot:          { height: 7, borderRadius: 3.5 },
  thumbStrip:   { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.65)', paddingTop: 12 },
  thumb:        { width: 64, height: 64, borderRadius: 8, overflow: 'hidden' },
});
