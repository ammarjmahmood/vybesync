import React, { useCallback } from 'react';
import { View, Text, StyleSheet, SectionList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../constants/theme';
import { useStore } from '../store';
import { UsageSession } from '../types';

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

const TOOL_NAMES: Record<string, string> = {
  'claude-code': 'Claude Code',
  cursor: 'Cursor',
  windsurf: 'Windsurf',
  other: 'Other',
};

function formatTokens(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

function formatDuration(startedAt: number, endedAt?: number): string {
  const ms = (endedAt ?? Date.now()) - startedAt;
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ${mins % 60}m`;
}

function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getSectionTitle(timestamp: number): string {
  const now = new Date();
  const date = new Date(timestamp);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;
  const startOfWeek = startOfToday - now.getDay() * 86400000;

  if (timestamp >= startOfToday) return 'Today';
  if (timestamp >= startOfYesterday) return 'Yesterday';
  if (timestamp >= startOfWeek) return 'This Week';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function groupSessions(sessions: UsageSession[]) {
  const sorted = [...sessions].sort((a, b) => b.startedAt - a.startedAt);
  const groups: Record<string, UsageSession[]> = {};

  for (const session of sorted) {
    const title = getSectionTitle(session.startedAt);
    if (!groups[title]) groups[title] = [];
    groups[title].push(session);
  }

  return Object.entries(groups).map(([title, data]) => ({ title, data }));
}

function SessionCard({ session }: { session: UsageSession }) {
  const totalTokens = session.inputTokens + session.outputTokens + session.cacheReadTokens;
  return (
    <View style={styles.sessionCard}>
      <View style={[styles.toolBadge, { backgroundColor: TOOL_COLORS[session.tool] + '20' }]}>
        <Ionicons
          name={TOOL_ICONS[session.tool] || 'ellipsis-horizontal'}
          size={18}
          color={TOOL_COLORS[session.tool] || colors.textSecondary}
        />
      </View>
      <View style={styles.sessionInfo}>
        <Text style={styles.sessionTool}>{TOOL_NAMES[session.tool] || session.tool}</Text>
        <Text style={styles.sessionTime}>
          {formatTime(session.startedAt)} · {formatDuration(session.startedAt, session.endedAt)}
        </Text>
      </View>
      <View style={styles.sessionStats}>
        <Text style={styles.sessionTokens}>{formatTokens(totalTokens)}</Text>
        <Text style={styles.sessionCost}>${session.cost.toFixed(2)}</Text>
      </View>
    </View>
  );
}

export default function SessionsScreen() {
  const { sessions, isLoading, loadData } = useStore();
  const sections = groupSessions(sessions);

  const renderItem = useCallback(
    ({ item }: { item: UsageSession }) => <SessionCard session={item} />,
    []
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sessions</Text>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor={colors.accent} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="analytics-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No sessions yet</Text>
            <Text style={styles.emptySubtext}>Usage sessions will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  list: { paddingHorizontal: spacing.md, paddingBottom: 100 },
  sectionHeader: { fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted, marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toolBadge: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionInfo: { flex: 1, marginLeft: spacing.md },
  sessionTool: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  sessionTime: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  sessionStats: { alignItems: 'flex-end' },
  sessionTokens: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text },
  sessionCost: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyText: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginTop: spacing.md },
  emptySubtext: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing.xs },
});
