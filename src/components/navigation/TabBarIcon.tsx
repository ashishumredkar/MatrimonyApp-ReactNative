import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';

/** Bottom-tab icon keys — aligned with MatrimonyApp-Kotlin Material tab icons. */
export type TabBarIconName = 'discover' | 'interests' | 'matches' | 'messages' | 'profile';

const ICONS: Record<TabBarIconName, { active: string; inactive: string }> = {
  discover: { active: 'search', inactive: 'search-outline' },
  interests: { active: 'heart', inactive: 'heart-outline' },
  matches: { active: 'star', inactive: 'star-outline' },
  messages: { active: 'chatbubble', inactive: 'chatbubble-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
};

interface TabBarIconProps {
  name: TabBarIconName;
  color: string;
  focused: boolean;
  size?: number;
}

export function TabBarIcon({
  name,
  color,
  focused,
  size = 24,
}: TabBarIconProps): React.JSX.Element {
  const iconName = focused ? ICONS[name].active : ICONS[name].inactive;
  return <Ionicons name={iconName} color={color} size={size} />;
}
