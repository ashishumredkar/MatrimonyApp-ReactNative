import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import { CachedImage } from '@components/ui/CachedImage';
import { toastManager } from '@components/ui/Toast';
import type { OnboardingStackScreenProps } from '@navigation/types';
import { formatPhotoSize, pickAndCompressProfilePhoto } from '@utils/profilePhotoPicker';
import { OnboardingShell } from './OnboardingShell';

type Props = OnboardingStackScreenProps<'OnboardingPhotoUpload'>;

const DEMO_PHOTOS = [
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/men/45.jpg',
  'https://randomuser.me/api/portraits/men/67.jpg',
];

export default function Step7PhotosScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const [photos, setPhotos] = useState<string[]>(__DEV__ ? DEMO_PHOTOS : []);
  const [isPicking, setIsPicking] = useState(false);

  const removePhoto = (idx: number) => setPhotos((prev) => prev.filter((_, i) => i !== idx));

  const addPhoto = useCallback(async () => {
    if (isPicking || photos.length >= 6) return;

    setIsPicking(true);
    try {
      const compressed = await pickAndCompressProfilePhoto();
      if (compressed == null) return;

      setPhotos((prev) => [...prev, compressed.uri]);
      toastManager.success(`Photo added (${formatPhotoSize(compressed.sizeBytes)})`);
    } catch {
      toastManager.error('Could not process photo. Please try another image.');
    } finally {
      setIsPicking(false);
    }
  }, [isPicking, photos.length]);

  const slots = [...photos, ...Array(Math.max(0, 6 - photos.length)).fill(null)];

  return (
    <OnboardingShell
      step={7}
      title="Add Your Photos"
      subtitle="Profiles with photos get 10× more attention. Add at least one."
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.navigate('OnboardingLocationHoroscope')}
      continueLabel={photos.length > 0 ? 'Continue' : 'Skip for now'}
    >
      <Text style={[textStyles['bodySm'] as object, { color: colors.textTertiary, marginBottom: spacing.md }]}>
        {'You can add up to 6 photos. The first one will be your profile photo.'}
      </Text>

      <View style={styles.grid}>
        {slots.map((uri, idx) =>
          uri != null ? (
            <View
              key={idx}
              style={[
                styles.slot,
                { borderRadius: radii.lg, overflow: 'hidden', backgroundColor: colors.skeleton },
              ]}
            >
              <CachedImage uri={uri} style={StyleSheet.absoluteFill} />
              <TouchableOpacity
                onPress={() => removePhoto(idx)}
                style={[styles.removeBtn, { backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12 }]}
              >
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{'✕'}</Text>
              </TouchableOpacity>
              {idx === 0 && (
                <View style={[styles.mainBadge, { backgroundColor: colors.primary }]}>
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{'MAIN'}</Text>
                </View>
              )}
            </View>
          ) : (
            <TouchableOpacity
              key={idx}
              onPress={() => void addPhoto()}
              disabled={isPicking}
              style={[
                styles.slot,
                {
                  borderRadius: radii.lg,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colors.primaryLight,
                  opacity: isPicking ? 0.6 : 1,
                },
              ]}
            >
              {isPicking && idx === photos.length ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <>
                  <Text style={{ fontSize: 28, color: colors.primary }}>{'+'}</Text>
                  <Text style={[textStyles['caption'] as object, { color: colors.primary, marginTop: 4 }]}>
                    {'Add Photo'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          ),
        )}
      </View>

      <Text
        style={[
          textStyles['caption'] as object,
          { color: colors.textTertiary, marginTop: spacing.md, textAlign: 'center' },
        ]}
      >
        {'💡 Photos are compressed on-device before upload for faster sharing.'}
      </Text>
    </OnboardingShell>
  );
}

const SLOT_SIZE = 108;
const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slot: { width: SLOT_SIZE, height: SLOT_SIZE },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainBadge: { position: 'absolute', bottom: 6, left: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
});
