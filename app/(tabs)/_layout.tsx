import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/lib/constants';

const TAB_BAR_HEIGHT = 85;

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface TabConfig {
  name: string;
  title: string;
  iconOutline: IoniconsName;
  iconFilled: IoniconsName;
}

const tabs: TabConfig[] = [
  { name: 'learn', title: 'Learn', iconOutline: 'book-outline', iconFilled: 'book' },
  { name: 'scan', title: 'Scan', iconOutline: 'camera-outline', iconFilled: 'camera' },
  { name: 'index', title: 'Home', iconOutline: 'home-outline', iconFilled: 'home' },
  { name: 'social', title: 'Social', iconOutline: 'people-outline', iconFilled: 'people' },
  { name: 'profile', title: 'Profile', iconOutline: 'person-outline', iconFilled: 'person' },
];

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons
                name={focused ? tab.iconFilled : tab.iconOutline}
                size={tab.name === 'index' ? 28 : 24}
                color={color}
                style={tab.name === 'index' ? styles.homeIcon : undefined}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    height: TAB_BAR_HEIGHT,
    borderTopWidth: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    paddingTop: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  tabBarItem: {
    paddingTop: 4,
  },
  homeIcon: {
    marginTop: -2,
  },
});
