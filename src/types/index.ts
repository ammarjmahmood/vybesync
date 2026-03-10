export type ToolType = 'claude-code' | 'cursor' | 'windsurf' | 'other';

export interface UsageSession {
  id: string;
  tool: ToolType;
  startedAt: number;
  endedAt?: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cost: number;
}

export interface ToolConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  isEnabled: boolean;
  dailyLimit?: number;
  weeklyLimit?: number;
}

export interface PeriodStats {
  tokens: number;
  cost: number;
  sessions: number;
}

export interface UsageStats {
  today: PeriodStats;
  thisWeek: PeriodStats;
  thisMonth: PeriodStats;
  allTime: PeriodStats;
}

export interface AppSettings {
  dailyLimit: number;
  weeklyLimit: number;
}
