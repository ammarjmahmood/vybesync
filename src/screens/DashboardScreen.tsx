import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../constants/theme';
import { useStore } from '../store';
import { ProgressRing } from '../components/ProgressRing';
import { ProgressBar } from '../components/ProgressBar';

function formatTokens(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

function formatCost(n: number): string {
  return `$${n.toFixed(2)}`;
}

function getDaysUntilWeekReset(): number {
  const now = new Date();
  return 7 - now.getDay();
}

const TOOL_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  'claude-code': 'terminal',
  cursor: 'code-slash',
  windsurf: 'airplane',
  other: 'ellipsis-horizontal',
};

const TOOL_COLORS: Record<string, string> = {
  'claude-code': '#7c5cfc',
  cursor: '#60a5fa',
  windsurf: '#4ade80',
  other: '#fb923c',
};

export default function DashboardScreen() {
  const { stats, dailyLimit, weeklyLimit, isLoading, loadData, sessions, tools } = useStore();

  useEffect(() => {
    loadData();
  }, []);

  const dailyProgress = dailyLimit > 0 ? stats.today.tokens / dailyLimit : 0;
  const weeklyProgress = weeklyLimit > 0 ? stats.thisWeek.tokens / weeklyLimit : 0;

  // Compute per-tool usage for this week
  const now = Date.now();
  const startOfDay = new Date().setHours(0, 0, 0, 0);
  const dayOfWeek = new Date().getDay();
  const startOfWeek = startOfDay - dayOfWeek * 86400000;

  const toolUsage = tools
    .filter((t) => t.isEnabled)
    .map((tool) => {
      const toolSessions = sessions.filter(
        (s) => s.tool === tool.id && s.startedAt >= startOfWeek
      );
      const tokens = toolSessions.reduce(
        (sum, s) => sum + s.inputTokens + s.outputTokens + s.cacheReadTokens,
        0
      );
      return { ...tool, tokens };
    })
    .filter((t) => t.tokens > 0);

  const maxToolTokens = Math.max(...toolUsage.map((t) => t.tokens), 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor={colors.accent} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>VybeSync</Text>
        <Text style={styles.subtitle}>AI Usage Tracker</Text>
      </View>

      {/* Current Session / Today Card */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Today's Usage</Text>
        <View style={styles.ringRow}>
          <ProgressRing
            size={140}
            strokeWidth={10}
            progress={dailyProgress}
            color={dailyProgress > 0.9 ? colors.red : dailyProgress > 0.7 ? colors.orange : colors.accent}
          >
            <Text style={styles.ringPercent}>{Math.round(dailyProgress * 100)}%</Text>
            <Text style={styles.ringLabel}>of daily limit</Text>
          </ProgressRing>
          <View style={styles.ringStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatTokens(stats.today.tokens)}</Text>
              <Text style={styles.statLabel}>tokens</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{formatCost(stats.today.cost)}</Text>
              <Text style={styles.statLabel}>cost</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.today.sessions}</Text>
              <Text style={styles.statLabel}>sessions</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Weekly Usage Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardLabel}>Weekly Usage</Text>
          <Text style={styles.resetLabel}>Resets in {getDaysUntilWeekReset()} days</Text>
        </View>
        <View style={styles.weeklyStats}>
          <Text style={styles.weeklyTokens}>{formatTokens(stats.thisWeek.tokens)}</Text>
          <Text style={styles.weeklyLimit}>/ {formatTokens(weeklyLimit)}</Text>
        </View>
        <ProgressBar
          progress={weeklyProgress}
          color={weeklyProgress > 0.9 ? colors.red : weeklyProgress > 0.7 ? colors.orange : colors.green}
          height={10}
        />
        <Text style={styles.weeklyCost}>{formatCost(stats.thisWeek.cost)} spent this week</Text>
      </View>

      {/* Tool Breakdown */}
      {toolUsage.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Tool Breakdown (This Week)</Text>
          {toolUsage.map((tool) => (
            <View key={tool.id} style={styles.toolRow}>
              <View style={styles.toolInfo}>
                <Ionicons
                  name={TOOL_ICONS[tool.id] || 'ellipsis-horizontal'}
                  size={18}
                  color={TOOL_COLORS[tool.id] || colors.textSecondary}
                />
                <Text style={styles.toolName}>{tool.name}</Text>
              </View>
              <View style={styles.toolBarWrap}>
                <ProgressBar
                  progress={tool.tokens / maxToolTokens}
                  color={TOOL_COLORS[tool.id] || colors.accent}
                  height={6}
                />
              </View>
              <Text style={styles.toolTokens}>{formatTokens(tool.tokens)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Quick Stats */}
      <View style={styles.quickStatsRow}>
        {[
          { label: 'Today', data: stats.today },
          { label: 'This Week', data: stats.thisWeek },
          { label: 'This Month', data: stats.thisMonth },
        ].map((item) => (
          <View key={item.label} style={styles.quickStatCard}>
            <Text style={styles.quickStatLabel}>{item.label}</Text>
            <Text style={styles.quickStatTokens}>{formatTokens(item.data.tokens)}</Text>
            <Text style={styles.quickStatCost}>{formatCost(item.data.cost)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: 100 },
  header: { marginBottom: spacing.lg, marginTop: spacing.sm },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text },
  subtitle: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardLabel: { fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginBottom: spacing.md, textTransform: 'uppercase', letterSpacing: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  resetLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  ringRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ringPercent: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text },
  ringLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  ringStats: { flex: 1, marginLeft: spacing.xl },
  statItem: { marginBottom: spacing.md },
  statValue: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.text },
  statLabel: { fontSize: fontSize.xs, color: colors.textMuted },
  weeklyStats: { flexDirection: 'row', alignItems: 'baseline', marginBottom: spacing.sm },
  weeklyTokens: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text },
  weeklyLimit: { fontSize: fontSize.md, color: colors.textMuted, marginLeft: spacing.xs },
  weeklyCost: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.sm },
  toolRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  toolInfo: { flexDirection: 'row', alignItems: 'center', width: 110 },
  toolName: { fontSize: fontSize.sm, color: colors.text, marginLeft: spacing.sm },
  toolBarWrap: { flex: 1, marginHorizontal: spacing.sm },
  toolTokens: { fontSize: fontSize.xs, color: colors.textSecondary, width: 50, textAlign: 'right' },
  quickStatsRow: { flexDirection: 'row', gap: spacing.sm },
  quickStatCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  quickStatLabel: { fontSize: fontSize.xs, color: colors.textMuted, marginBottom: spacing.xs },
  quickStatTokens: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text },
  quickStatCost: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
});
