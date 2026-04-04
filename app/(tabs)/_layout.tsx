import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import SyncIndicator from '../../components/SyncIndicator';

const renderSyncIndicator = () => <SyncIndicator />;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true, headerRight: renderSyncIndicator }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dziś',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text>,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Historia',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📅</Text>,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Statystyki',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📊</Text>,
        }}
      />
    </Tabs>
  );
}
