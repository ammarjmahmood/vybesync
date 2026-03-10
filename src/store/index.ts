import { create } from 'zustand';
import { UsageSession, ToolConfig, UsageStats, PeriodStats } from '../types';
import { storage } from '../services/storage';

const DEFAULT_TOOLS: ToolConfig[] = [
  { id: 'claude-code', name: 'Claude Code', icon: 'terminal', color: '#7c5cfc', isEnabled: true },
  { id: 'cursor', name: 'Cursor', icon: 'code-slash', color: '#60a5fa', isEnabled: true },
  { id: 'windsurf', name: 'Windsurf', icon: 'airplane', color: '#4ade80', isEnabled: false },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal', color: '#fb923c', isEnabled: false },
];

const emptyPeriod: PeriodStats = { tokens: 0, cost: 0, sessions: 0 };

function computeStatsFromSessions(sessions: UsageSession[]): UsageStats {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayOfWeek = now.getDay();
  const startOfWeek = startOfDay - dayOfWeek * 86400000;
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const stats: UsageStats = {
    today: { ...emptyPeriod },
    thisWeek: { ...emptyPeriod },
    thisMonth: { ...emptyPeriod },
    allTime: { ...emptyPeriod },
  };

  for (const s of sessions) {
    const tokens = s.inputTokens + s.outputTokens + s.cacheReadTokens;
    stats.allTime.tokens += tokens;
    stats.allTime.cost += s.cost;
    stats.allTime.sessions++;

    if (s.startedAt >= startOfMonth) {
      stats.thisMonth.tokens += tokens;
      stats.thisMonth.cost += s.cost;
      stats.thisMonth.sessions++;
    }
    if (s.startedAt >= startOfWeek) {
      stats.thisWeek.tokens += tokens;
      stats.thisWeek.cost += s.cost;
      stats.thisWeek.sessions++;
    }
    if (s.startedAt >= startOfDay) {
      stats.today.tokens += tokens;
      stats.today.cost += s.cost;
      stats.today.sessions++;
    }
  }

  return stats;
}

interface AppState {
  sessions: UsageSession[];
  tools: ToolConfig[];
  stats: UsageStats;
  isLoading: boolean;
  dailyLimit: number;
  weeklyLimit: number;

  loadData: () => Promise<void>;
  addSession: (session: UsageSession) => Promise<void>;
  updateTools: (tools: ToolConfig[]) => Promise<void>;
  setLimits: (daily: number, weekly: number) => Promise<void>;
  clearHistory: () => Promise<void>;
  seedSampleData: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  sessions: [],
  tools: DEFAULT_TOOLS,
  stats: { today: { ...emptyPeriod }, thisWeek: { ...emptyPeriod }, thisMonth: { ...emptyPeriod }, allTime: { ...emptyPeriod } },
  isLoading: true,
  dailyLimit: 500000,
  weeklyLimit: 2000000,

  loadData: async () => {
    set({ isLoading: true });
    const [sessions, tools, settings] = await Promise.all([
      storage.getSessions(),
      storage.getTools(),
      storage.getSettings(),
    ]);
    const finalTools = tools.length > 0 ? tools : DEFAULT_TOOLS;
    const stats = computeStatsFromSessions(sessions);
    set({
      sessions,
      tools: finalTools,
      stats,
      dailyLimit: settings?.dailyLimit ?? 500000,
      weeklyLimit: settings?.weeklyLimit ?? 2000000,
      isLoading: false,
    });
  },

  addSession: async (session) => {
    const sessions = [...get().sessions, session];
    await storage.saveSessions(sessions);
    set({ sessions, stats: computeStatsFromSessions(sessions) });
  },

  updateTools: async (tools) => {
    await storage.saveTools(tools);
    set({ tools });
  },

  setLimits: async (daily, weekly) => {
    await storage.saveSettings({ dailyLimit: daily, weeklyLimit: weekly });
    set({ dailyLimit: daily, weeklyLimit: weekly });
  },

  clearHistory: async () => {
    await storage.saveSessions([]);
    set({ sessions: [], stats: computeStatsFromSessions([]) });
  },

  seedSampleData: async () => {
    const now = Date.now();
    const hour = 3600000;
    const day = 86400000;

    const sample: UsageSession[] = [
      // Today
      { id: '1', tool: 'claude-code', startedAt: now - 2 * hour, endedAt: now - hour, inputTokens: 45000, outputTokens: 32000, cacheReadTokens: 12000, cost: 0.38 },
      { id: '2', tool: 'claude-code', startedAt: now - 5 * hour, endedAt: now - 4 * hour, inputTokens: 28000, outputTokens: 18000, cacheReadTokens: 8000, cost: 0.22 },
      { id: '3', tool: 'cursor', startedAt: now - 3 * hour, endedAt: now - 2.5 * hour, inputTokens: 15000, outputTokens: 12000, cacheReadTokens: 5000, cost: 0.14 },
      // Yesterday
      { id: '4', tool: 'claude-code', startedAt: now - day - 2 * hour, endedAt: now - day - hour, inputTokens: 62000, outputTokens: 41000, cacheReadTokens: 18000, cost: 0.52 },
      { id: '5', tool: 'cursor', startedAt: now - day - 6 * hour, endedAt: now - day - 5 * hour, inputTokens: 22000, outputTokens: 16000, cacheReadTokens: 7000, cost: 0.19 },
      { id: '6', tool: 'claude-code', startedAt: now - day - 8 * hour, endedAt: now - day - 7 * hour, inputTokens: 35000, outputTokens: 25000, cacheReadTokens: 10000, cost: 0.31 },
      // 2 days ago
      { id: '7', tool: 'claude-code', startedAt: now - 2 * day - 3 * hour, endedAt: now - 2 * day - 2 * hour, inputTokens: 55000, outputTokens: 38000, cacheReadTokens: 15000, cost: 0.46 },
      { id: '8', tool: 'cursor', startedAt: now - 2 * day - 5 * hour, endedAt: now - 2 * day - 4 * hour, inputTokens: 18000, outputTokens: 14000, cacheReadTokens: 6000, cost: 0.16 },
      // 3 days ago
      { id: '9', tool: 'claude-code', startedAt: now - 3 * day - 4 * hour, endedAt: now - 3 * day - 2 * hour, inputTokens: 78000, outputTokens: 52000, cacheReadTokens: 22000, cost: 0.65 },
      { id: '10', tool: 'claude-code', startedAt: now - 3 * day - 7 * hour, endedAt: now - 3 * day - 6 * hour, inputTokens: 31000, outputTokens: 22000, cacheReadTokens: 9000, cost: 0.27 },
      // 5 days ago
      { id: '11', tool: 'claude-code', startedAt: now - 5 * day - 3 * hour, endedAt: now - 5 * day - hour, inputTokens: 92000, outputTokens: 65000, cacheReadTokens: 28000, cost: 0.78 },
      { id: '12', tool: 'cursor', startedAt: now - 5 * day - 6 * hour, endedAt: now - 5 * day - 5 * hour, inputTokens: 25000, outputTokens: 19000, cacheReadTokens: 8000, cost: 0.22 },
      // Last week
      { id: '13', tool: 'claude-code', startedAt: now - 8 * day - 2 * hour, endedAt: now - 8 * day - hour, inputTokens: 48000, outputTokens: 33000, cacheReadTokens: 14000, cost: 0.41 },
      { id: '14', tool: 'cursor', startedAt: now - 9 * day - 4 * hour, endedAt: now - 9 * day - 3 * hour, inputTokens: 20000, outputTokens: 15000, cacheReadTokens: 6000, cost: 0.17 },
      { id: '15', tool: 'claude-code', startedAt: now - 10 * day - 5 * hour, endedAt: now - 10 * day - 3 * hour, inputTokens: 85000, outputTokens: 58000, cacheReadTokens: 24000, cost: 0.72 },
    ];

    await storage.saveSessions(sample);
    const stats = computeStatsFromSessions(sample);
    set({ sessions: sample, stats });
  },
}));
