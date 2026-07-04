import React, { useCallback, useState } from 'react';
import { ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import { DEMO_MY_PROFILE } from '@data/profiles.demo';
import { Avatar } from '@components/ui/Avatar';
import { Button } from '@components/ui';
import { toastManager } from '@components/ui/Toast';
import type { ProfileStackScreenProps } from '@navigation/types';
import { formatPhotoSize, pickAndCompressProfilePhoto } from '@utils/profilePhotoPicker';

type Props = ProfileStackScreenProps<'EditProfile'>;

const seed = __DEV__ ? DEMO_MY_PROFILE : null;

interface FormField { label: string; value: string; key: string; multiline?: boolean }

function FieldRow({ label, value, onChangeText, multiline }: { label: string; value: string; onChangeText: (v: string) => void; multiline?: boolean }): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, marginBottom: spacing.xs }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        style={[
          textStyles['bodyMd'] as object,
          {
            color: colors.textPrimary,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radii.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            minHeight: multiline ? 80 : undefined,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
        placeholderTextColor={colors.textTertiary}
      />
    </View>
  );
}

function SectionHeader({ title }: { title: string }): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  return (
    <Text style={[textStyles['labelMd'] as object, { color: colors.primary, marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 }]}>{title}</Text>
  );
}

export default function EditProfileScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();

  const [firstName, setFirstName]   = useState(seed?.firstName ?? '');
  const [lastName, setLastName]     = useState(seed?.lastName ?? '');
  const [aboutMe, setAboutMe]       = useState(seed?.aboutMe ?? '');
  const [occupation, setOccupation] = useState(seed?.occupation ?? '');
  const [company, setCompany]       = useState(seed?.companyName ?? '');
  const [education, setEducation]   = useState(seed?.highestQualification ?? '');
  const [college, setCollege]       = useState(seed?.collegeName ?? '');
  const [city, setCity]             = useState(seed?.city ?? '');
  const [state, setState]           = useState(seed?.state ?? '');
  const [religion, setReligion]     = useState(seed?.religion ?? '');
  const [caste, setCaste]           = useState(seed?.caste ?? '');
  const [motherTongue, setMotherTongue] = useState(seed?.motherTongue ?? '');
  const [diet, setDiet]             = useState(seed?.diet ?? '');
  const [hobbies, setHobbies]       = useState(seed?.hobbies?.join(', ') ?? '');
  const [fatherOcc, setFatherOcc]   = useState(seed?.fatherOccupation ?? '');
  const [motherOcc, setMotherOcc]   = useState(seed?.motherOccupation ?? '');
  const [familyType, setFamilyType] = useState(seed?.familyType ?? '');
  const [income, setIncome]         = useState(seed?.annualIncome ?? '');
  const [marital, setMarital]       = useState(seed?.maritalStatus ?? '');
  const [partnerAgeMin, setPartnerAgeMin] = useState(String(seed?.partnerPreferences?.ageMin ?? ''));
  const [partnerAgeMax, setPartnerAgeMax] = useState(String(seed?.partnerPreferences?.ageMax ?? ''));
  const [profilePhotoUri, setProfilePhotoUri] = useState(seed?.profilePhotoUrl ?? '');
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);

  const handleChangePhoto = useCallback(async () => {
    if (isPickingPhoto) return;
    setIsPickingPhoto(true);
    try {
      const compressed = await pickAndCompressProfilePhoto();
      if (compressed == null) return;
      setProfilePhotoUri(compressed.uri);
      toastManager.success(`Photo updated (${formatPhotoSize(compressed.sizeBytes)})`);
    } catch {
      toastManager.error('Could not process photo. Please try another image.');
    } finally {
      setIsPickingPhoto(false);
    }
  }, [isPickingPhoto]);

  const handleSave = () => {
    toastManager.success('Profile updated successfully!');
    navigation.goBack();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.base, paddingBottom: 40 }}>
      {/* Avatar section */}
      <View style={[styles.avatarRow, { marginBottom: spacing.xl }]}>
        <Avatar uri={profilePhotoUri || undefined} name={seed?.firstName} size="xl" />
        <View style={{ marginLeft: spacing.md, flex: 1 }}>
          <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary }]}>{'Profile Photo'}</Text>
          <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: 2 }]}>{'Add up to 10 photos'}</Text>
          <Button
            label={isPickingPhoto ? 'Processing…' : 'Change Photo'}
            variant="outline"
            size="sm"
            style={{ marginTop: spacing.sm }}
            isLoading={isPickingPhoto}
            isDisabled={isPickingPhoto}
            onPress={() => void handleChangePhoto()}
          />
        </View>
      </View>

      {/* Basic Info */}
      <SectionHeader title="Basic Info" />
      <FieldRow label="First Name" value={firstName} onChangeText={setFirstName} />
      <FieldRow label="Last Name" value={lastName} onChangeText={setLastName} />
      <FieldRow label="Marital Status" value={marital} onChangeText={setMarital} />
      <FieldRow label="Annual Income" value={income} onChangeText={setIncome} />

      {/* About */}
      <SectionHeader title="About Me" />
      <FieldRow label="Describe yourself" value={aboutMe} onChangeText={setAboutMe} multiline />

      {/* Location */}
      <SectionHeader title="Location" />
      <FieldRow label="City" value={city} onChangeText={setCity} />
      <FieldRow label="State" value={state} onChangeText={setState} />

      {/* Career & Education */}
      <SectionHeader title="Career & Education" />
      <FieldRow label="Occupation" value={occupation} onChangeText={setOccupation} />
      <FieldRow label="Company" value={company} onChangeText={setCompany} />
      <FieldRow label="Highest Qualification" value={education} onChangeText={setEducation} />
      <FieldRow label="College / University" value={college} onChangeText={setCollege} />

      {/* Religion */}
      <SectionHeader title="Religion & Culture" />
      <FieldRow label="Religion" value={religion} onChangeText={setReligion} />
      <FieldRow label="Caste" value={caste} onChangeText={setCaste} />
      <FieldRow label="Mother Tongue" value={motherTongue} onChangeText={setMotherTongue} />

      {/* Lifestyle */}
      <SectionHeader title="Lifestyle" />
      <FieldRow label="Diet" value={diet} onChangeText={setDiet} />
      <FieldRow label="Hobbies & Interests (comma separated)" value={hobbies} onChangeText={setHobbies} />

      {/* Family */}
      <SectionHeader title="Family Details" />
      <FieldRow label="Father's Occupation" value={fatherOcc} onChangeText={setFatherOcc} />
      <FieldRow label="Mother's Occupation" value={motherOcc} onChangeText={setMotherOcc} />
      <FieldRow label="Family Type" value={familyType} onChangeText={setFamilyType} />

      {/* Partner Preferences */}
      <SectionHeader title="Partner Preferences" />
      <FieldRow label="Partner Age Min" value={partnerAgeMin} onChangeText={setPartnerAgeMin} />
      <FieldRow label="Partner Age Max" value={partnerAgeMax} onChangeText={setPartnerAgeMax} />

      <Button label={'Save Changes'} variant="primary" onPress={handleSave} fullWidth style={{ marginTop: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  avatarRow: { flexDirection: 'row', alignItems: 'center' },
});
