import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp, BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams, CompositeNavigationProp, CompositeScreenProps } from '@react-navigation/native';

// ─── Stack Params ─────────────────────────────────────────────────────────────

export type AuthStackParams = {
  LanguageBootstrap: undefined;
  Login: undefined;
  OtpVerify: { phone: string; expiresIn: number };
};

export type OnboardingStackParams = {
  OnboardingBasicInfo: undefined;
  OnboardingReligionCaste: undefined;
  OnboardingEducationProfession: undefined;
  OnboardingFamilyBackground: undefined;
  OnboardingLifestyle: undefined;
  OnboardingPartnerPreferences: undefined;
  OnboardingPhotoUpload: undefined;
  OnboardingLocationHoroscope: undefined;
  OnboardingComplete: undefined;
};

export type MainTabParams = {
  Discover: NavigatorScreenParams<DiscoverStackParams>;
  Interests: NavigatorScreenParams<InterestStackParams>;
  Matches: NavigatorScreenParams<MatchStackParams>;
  Messages: NavigatorScreenParams<MessageStackParams>;
  Profile: NavigatorScreenParams<ProfileStackParams>;
};

export type DiscoverStackParams = {
  DiscoveryFeed: undefined;
  ProfileDetail: { profileId: string };
  FullScreenPhotos: { photoUrls: string[]; initialIndex?: number };
};

export type InterestStackParams = {
  InterestsTabs: undefined;
  ProfileDetail: { profileId: string };
};

export type MatchStackParams = {
  MatchList: undefined;
  ProfileDetail: { profileId: string };
};

export type MessageStackParams = {
  ConversationList: undefined;
  ChatRoom: { matchId: string; recipientName: string; recipientPhoto: string | null };
};

export type ProfileStackParams = {
  MyProfile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  PrivacySettings: undefined;
  NotificationSettings: undefined;
  AppearanceSettings: undefined;
  LanguageSettings: undefined;
  Subscription: undefined;
  SubscriptionPlans: undefined;
  VerifyProfile: undefined;
  ReportUser: { reportedUserId: string; reportedName: string };
  BlockedUsers: undefined;
  SafetyTips: undefined;
  HelpSupport: undefined;
  DeleteAccount: undefined;
};

export type RootStackParams = {
  Auth: NavigatorScreenParams<AuthStackParams>;
  Onboarding: NavigatorScreenParams<OnboardingStackParams>;
  Main: NavigatorScreenParams<MainTabParams>;
};

// ─── Navigation Prop Helpers ─────────────────────────────────────────────────

export type RootStackNavProp = NativeStackNavigationProp<RootStackParams>;
export type AuthNavProp = CompositeNavigationProp<NativeStackNavigationProp<AuthStackParams>, NativeStackNavigationProp<RootStackParams>>;
export type MainTabNavProp = CompositeNavigationProp<BottomTabNavigationProp<MainTabParams>, NativeStackNavigationProp<RootStackParams>>;

// ─── Screen Props ─────────────────────────────────────────────────────────────

export type AuthStackScreenProps<T extends keyof AuthStackParams> = NativeStackScreenProps<AuthStackParams, T>;
export type OnboardingStackScreenProps<T extends keyof OnboardingStackParams> = NativeStackScreenProps<OnboardingStackParams, T>;
export type DiscoverStackScreenProps<T extends keyof DiscoverStackParams> = CompositeScreenProps<NativeStackScreenProps<DiscoverStackParams, T>, BottomTabScreenProps<MainTabParams>>;
export type MessageStackScreenProps<T extends keyof MessageStackParams> = CompositeScreenProps<NativeStackScreenProps<MessageStackParams, T>, BottomTabScreenProps<MainTabParams>>;
export type ProfileStackScreenProps<T extends keyof ProfileStackParams> = CompositeScreenProps<NativeStackScreenProps<ProfileStackParams, T>, BottomTabScreenProps<MainTabParams>>;
