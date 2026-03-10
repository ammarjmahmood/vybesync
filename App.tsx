import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Navigation from './src/navigation';
import { useStore } from './src/store';

export default function App() {
  const loadData = useStore((s) => s.loadData);
  const sessions = useStore((s) => s.sessions);
  const seedSampleData = useStore((s) => s.seedSampleData);

  useEffect(() => {
    loadData().then(() => {
      // Seed sample data on first launch
      const { sessions } = useStore.getState();
      if (sessions.length === 0) {
        seedSampleData();
      }
    });
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Navigation />
    </SafeAreaProvider>
  );
}
