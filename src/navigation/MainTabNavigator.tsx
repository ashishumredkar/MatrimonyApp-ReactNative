import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { TabBarIcon } from '@components/navigation/TabBarIcon';
import { testIds } from '@constants/testIds';
import { useTheme } from '@theme/index';
import { useNotificationStore } from '@store/notificationStore';
import type {
  MainTabParams,
  DiscoverStackParams,
  InterestStackParams,
  MatchStackParams,
  MessageStackParams,
  ProfileStackParams,
} from './types';

// ── Lazy-loaded screens ────────────────────────────────────────────────────────
const DiscoveryFeedScreen  = React.lazy(() => import('@screens/discovery/DiscoveryFeedScreen'));
const ProfileDetailScreen  = React.lazy(() => import('@screens/profile/ProfileDetailScreen'));
const FullScreenPhotos     = React.lazy(() => import('@screens/profile/FullScreenPhotosScreen'));
const InterestsTabsScreen  = React.lazy(() => import('@screens/interests/InterestsTabsScreen'));
const MatchListScreen      = React.lazy(() => import('@screens/matches/MatchListScreen'));
const ConversationList     = React.lazy(() => import('@screens/messaging/ConversationListScreen'));
const ChatRoomScreen       = React.lazy(() => import('@screens/messaging/ChatRoomScreen'));
const MyProfileScreen      = React.lazy(() => import('@screens/profile/MyProfileScreen'));
const EditProfileScreen    = React.lazy(() => import('@screens/profile/EditProfileScreen'));
const SettingsScreen       = React.lazy(() => import('@screens/settings/SettingsScreen'));
const SubscriptionScreen   = React.lazy(() => import('@screens/subscription/SubscriptionScreen'));
const SubscriptionPlans    = React.lazy(() => import('@screens/subscription/SubscriptionPlansScreen'));
const VerifyProfileScreen  = React.lazy(() => import('@screens/safety/VerifyProfileScreen'));
const ReportUserScreen     = React.lazy(() => import('@screens/safety/ReportUserScreen'));
const PrivacySettings      = React.lazy(() => import('@screens/settings/PrivacySettingsScreen'));
const NotificationSettings = React.lazy(() => import('@screens/settings/NotificationSettingsScreen'));
const AppearanceSettings   = React.lazy(() => import('@screens/settings/AppearanceSettingsScreen'));
const LanguageSettings     = React.lazy(() => import('@screens/settings/LanguageSettingsScreen'));
const BlockedUsersScreen   = React.lazy(() => import('@screens/safety/BlockedUsersScreen'));
const SafetyTipsScreen     = React.lazy(() => import('@screens/safety/SafetyTipsScreen'));
const HelpSupportScreen    = React.lazy(() => import('@screens/settings/HelpSupportScreen'));
const DeleteAccountScreen  = React.lazy(() => import('@screens/settings/DeleteAccountScreen'));

const D   = createNativeStackNavigator<DiscoverStackParams>();
const I   = createNativeStackNavigator<InterestStackParams>();
const M   = createNativeStackNavigator<MatchStackParams>();
const Msg = createNativeStackNavigator<MessageStackParams>();
const P   = createNativeStackNavigator<ProfileStackParams>();
const Tab = createBottomTabNavigator<MainTabParams>();

const C = (Sc: React.LazyExoticComponent<React.ComponentType>) => Sc as React.ComponentType;

// ── Shared stack header style hook ────────────────────────────────────────────
function useHeaderStyle() {
  const { colors, fontWeight } = useTheme();
  return {
    headerStyle:           { backgroundColor: colors.surface },
    headerTintColor:       colors.primary,
    headerTitleStyle:      {
      color:      colors.textPrimary,
      fontWeight: fontWeight.semiBold as '600',
      fontSize:   17,
    },
    headerShadowVisible:   false,
    headerBackTitleVisible: false,
    // Android: taller header, iOS default height
    headerTopInsetEnabled: true,
    contentStyle:          { backgroundColor: colors.background },
  } as const;
}

// ── Discover stack ─────────────────────────────────────────────────────────────
function DiscoverStack(): React.JSX.Element {
  const hs = useHeaderStyle();
  return (
    <D.Navigator screenOptions={hs}>
      <D.Screen name="DiscoveryFeed"  component={C(DiscoveryFeedScreen)} options={{ headerShown: false }} />
      <D.Screen name="ProfileDetail"  component={C(ProfileDetailScreen)} options={{ title: 'Profile' }} />
      <D.Screen name="FullScreenPhotos" component={C(FullScreenPhotos)} options={{ title: 'Photos', presentation: 'fullScreenModal' }} />
    </D.Navigator>
  );
}

// ── Interest stack ─────────────────────────────────────────────────────────────
function InterestStack(): React.JSX.Element {
  const hs = useHeaderStyle();
  return (
    <I.Navigator screenOptions={hs}>
      <I.Screen name="InterestsTabs" component={C(InterestsTabsScreen)} options={{ headerShown: false }} />
      <I.Screen name="ProfileDetail" component={C(ProfileDetailScreen)} options={{ title: 'Profile' }} />
    </I.Navigator>
  );
}

// ── Match stack ────────────────────────────────────────────────────────────────
function MatchStack(): React.JSX.Element {
  const hs = useHeaderStyle();
  return (
    <M.Navigator screenOptions={hs}>
      <M.Screen name="MatchList"     component={C(MatchListScreen)}    options={{ headerShown: false }} />
      <M.Screen name="ProfileDetail" component={C(ProfileDetailScreen)} options={{ title: 'Profile' }} />
    </M.Navigator>
  );
}

// ── Message stack ──────────────────────────────────────────────────────────────
function MessageStack(): React.JSX.Element {
  const hs = useHeaderStyle();
  return (
    <Msg.Navigator screenOptions={hs}>
      <Msg.Screen name="ConversationList" component={C(ConversationList)} options={{ headerShown: false }} />
      <Msg.Screen name="ChatRoom"         component={C(ChatRoomScreen)}   options={({ route }) => ({ title: route.params.recipientName })} />
    </Msg.Navigator>
  );
}

// ── Profile stack ──────────────────────────────────────────────────────────────
function ProfileStack(): React.JSX.Element {
  const hs = useHeaderStyle();
  return (
    <P.Navigator screenOptions={hs}>
      <P.Screen name="MyProfile"           component={C(MyProfileScreen)}      options={{ headerShown: false }} />
      <P.Screen name="EditProfile"         component={C(EditProfileScreen)}     options={{ title: 'Edit Profile' }} />
      <P.Screen name="Settings"            component={C(SettingsScreen)}        options={{ title: 'Settings' }} />
      <P.Screen name="PrivacySettings"     component={C(PrivacySettings)}       options={{ title: 'Privacy' }} />
      <P.Screen name="NotificationSettings" component={C(NotificationSettings)} options={{ title: 'Notifications' }} />
      <P.Screen name="AppearanceSettings"  component={C(AppearanceSettings)}    options={{ title: 'Appearance' }} />
      <P.Screen name="LanguageSettings"    component={C(LanguageSettings)}      options={{ title: 'Language' }} />
      <P.Screen name="Subscription"        component={C(SubscriptionScreen)}    options={{ title: 'My Plan' }} />
      <P.Screen name="SubscriptionPlans"   component={C(SubscriptionPlans)}     options={{ title: 'Upgrade Plan' }} />
      <P.Screen name="VerifyProfile"       component={C(VerifyProfileScreen)}   options={{ title: 'Verify Profile' }} />
      <P.Screen name="ReportUser"          component={C(ReportUserScreen)}      options={{ title: 'Report' }} />
      <P.Screen name="BlockedUsers"        component={C(BlockedUsersScreen)}    options={{ title: 'Blocked Users' }} />
      <P.Screen name="SafetyTips"          component={C(SafetyTipsScreen)}      options={{ title: 'Safety Tips' }} />
      <P.Screen name="HelpSupport"         component={C(HelpSupportScreen)}     options={{ title: 'Help & Support' }} />
      <P.Screen name="DeleteAccount"       component={C(DeleteAccountScreen)}   options={{ title: 'Delete Account' }} />
    </P.Navigator>
  );
}

// ── Tab navigator ──────────────────────────────────────────────────────────────
export function MainTabNavigator(): React.JSX.Element {
  const { t } = useTranslation('common');
  const { colors } = useTheme();
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: Platform.OS === 'ios' ? 84 : 60,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor:   colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        tabBarIconStyle: { marginTop: 2 },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverStack}
        options={{
          tabBarLabel: t('labels.new'),
          tabBarButtonTestID: testIds.tabs.discover,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="discover" color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Interests"
        component={InterestStack}
        options={{
          tabBarLabel: 'Interests',
          tabBarButtonTestID: testIds.tabs.interests,
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="interests" color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchStack}
        options={{
          tabBarLabel: 'Matches',
          tabBarButtonTestID: testIds.tabs.matches,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="matches" color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessageStack}
        options={{
          tabBarLabel: 'Messages',
          tabBarButtonTestID: testIds.tabs.messages,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="messages" color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Profile',
          tabBarButtonTestID: testIds.tabs.profile,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="profile" color={color} focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}


