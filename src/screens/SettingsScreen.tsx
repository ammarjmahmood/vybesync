import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../constants/theme';
import { useStore } from '../store';

function formatTokens(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return n.toString();
}

export default function SettingsScreen() {
  const { dailyLimit, weeklyLimit, setLimits, tools, updateTools, clearHistory, seedSampleData, sessions } = useStore();
  const [editingDaily, setEditingDaily] = useState(false);
  const [editingWeekly, setEditingWeekly] = useState(false);
  const [dailyInput, setDailyInput] = useState(String(dailyLimit));
  const [weeklyInput, setWeeklyInput] = useState(String(weeklyLimit));

  const handleSaveDaily = () => {
    const val = parseInt(dailyInput, 10);
    if (!isNaN(val) && val > 0) {
      setLimits(val, weeklyLimit);
      setEditingDaily(false);
    }
  };

  const handleSaveWeekly = () => {
    const val = parseInt(weeklyInput, 10);
    if (!isNaN(val) && val > 0) {
      setLimits(dailyLimit, val);
      setEditingWeekly(false);
    }
  };

  const handleClear = () => {
    Alert.alert('Clear History', 'This will delete all usage sessions. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const handleSeedData = () => {
    Alert.alert('Load Sample Data', 'This will add sample usage sessions for demo purposes.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Load', onPress: seedSampleData },
    ]);
  };

  const toggleTool = (toolId: string) => {
    const updated = tools.map((t) =>
      t.id === toolId ? { ...t, isEnabled: !t.isEnabled } : t
    );
    updateTools(updated);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>

      {/* Usage Limits */}
      <Text style={styles.sectionHeader}>USAGE LIMITS</Text>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Daily Token Limit</Text>
            <Text style={styles.settingValue}>{formatTokens(dailyLimit)} tokens</Text>
          </View>
          {editingDaily ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.input}
                value={dailyInput}
                onChangeText={setDailyInput}
                keyboardType="number-pad"
                autoFocus
              />
              <TouchableOpacity onPress={handleSaveDaily} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => { setDailyInput(String(dailyLimit)); setEditingDaily(true); }}>
              <Ionicons name="pencil" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Weekly Token Limit</Text>
            <Text style={styles.settingValue}>{formatTokens(weeklyLimit)} tokens</Text>
          </View>
          {editingWeekly ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.input}
                value={weeklyInput}
                onChangeText={setWeeklyInput}
                keyboardType="number-pad"
                autoFocus
              />
              <TouchableOpacity onPress={handleSaveWeekly} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => { setWeeklyInput(String(weeklyLimit)); setEditingWeekly(true); }}>
              <Ionicons name="pencil" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tools */}
      <Text style={styles.sectionHeader}>TOOLS</Text>
      <View style={styles.card}>
        {tools.map((tool, i) => (
          <React.Fragment key={tool.id}>
            {i > 0 && <View style={styles.divider} />}
            <View style={styles.settingRow}>
              <View style={styles.toolRow}>
                <View style={[styles.toolDot, { backgroundColor: tool.color }]} />
                <Text style={styles.settingLabel}>{tool.name}</Text>
              </View>
              <Switch
                value={tool.isEnabled}
                onValueChange={() => toggleTool(tool.id)}
                trackColor={{ false: colors.surfaceLight, true: colors.accent + '60' }}
                thumbColor={tool.isEnabled ? colors.accent : colors.textMuted}
              />
            </View>
          </React.Fragment>
        ))}
      </View>

      {/* Data */}
      <Text style={styles.sectionHeader}>DATA</Text>
      <View style={styles.card}>
        <TouchableOpacity style={styles.settingRow} onPress={handleSeedData}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Load Sample Data</Text>
            <Text style={styles.settingValue}>Add demo sessions</Text>
          </View>
          <Ionicons name="download-outline" size={20} color={colors.accent} />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.settingRow} onPress={handleClear}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingLabel, { color: colors.red }]}>Clear All History</Text>
            <Text style={styles.settingValue}>{sessions.length} sessions stored</Text>
          </View>
          <Ionicons name="trash-outline" size={20} color={colors.red} />
        </TouchableOpacity>
      </View>

      {/* About */}
      <Text style={styles.sectionHeader}>ABOUT</Text>
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Version</Text>
          <Text style={styles.settingValue}>1.0.0</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>VybeSync</Text>
          <Text style={styles.settingValue}>AI Usage Tracker</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: 100 },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.lg },
  sectionHeader: { fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.textMuted, letterSpacing: 1.5, marginBottom: spacing.sm, marginTop: spacing.md, marginLeft: spacing.xs },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: fontSize.md, color: colors.text },
  settingValue: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  editRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    backgroundColor: colors.surfaceLight,
    color: colors.text,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    width: 100,
    fontSize: fontSize.sm,
    textAlign: 'right',
  },
  saveBtn: { marginLeft: spacing.sm, backgroundColor: colors.accent, borderRadius: borderRadius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  saveBtnText: { color: colors.text, fontSize: fontSize.sm, fontWeight: fontWeight.semibold },
  toolRow: { flexDirection: 'row', alignItems: 'center' },
  toolDot: { width: 10, height: 10, borderRadius: 5, marginRight: spacing.sm },
});
