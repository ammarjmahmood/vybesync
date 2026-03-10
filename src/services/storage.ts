import AsyncStorage from '@react-native-async-storage/async-storage';
import { UsageSession, ToolConfig, AppSettings } from '../types';

const KEYS = {
  sessions: 'vybesync:sessions',
  tools: 'vybesync:tools',
  settings: 'vybesync:settings',
};

export const storage = {
  async getSessions(): Promise<UsageSession[]> {
    const data = await AsyncStorage.getItem(KEYS.sessions);
    return data ? JSON.parse(data) : [];
  },

  async saveSessions(sessions: UsageSession[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.sessions, JSON.stringify(sessions));
  },

  async getTools(): Promise<ToolConfig[]> {
    const data = await AsyncStorage.getItem(KEYS.tools);
    return data ? JSON.parse(data) : [];
  },

  async saveTools(tools: ToolConfig[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.tools, JSON.stringify(tools));
  },

  async getSettings(): Promise<AppSettings | null> {
    const data = await AsyncStorage.getItem(KEYS.settings);
    return data ? JSON.parse(data) : null;
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
  },

  async clearAll(): Promise<void> {
    for (const key of Object.values(KEYS)) {
      await AsyncStorage.removeItem(key);
    }
  },
};
