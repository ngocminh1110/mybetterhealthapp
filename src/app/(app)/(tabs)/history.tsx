import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CalorieBarChart } from '@/components/CalorieBarChart';
import { AppText, Card, EmptyState, ErrorView, LoadingView, Screen } from '@/components/ui';
import { useGoals } from '@/hooks/useGoals';
import { useMeals } from '@/hooks/useMeals';
import { colors, radius, spacing } from '@/theme';
import { lastNDays, todayKey } from '@/utils/date';
import { buildDailyTotals, summarizeHistory } from '@/utils/history';

/** The two periods the user can choose. */
const PERIODS = [7, 30] as const;
type Period = (typeof PERIODS)[number];

/**
 * History & statistics: calories per day as a bar chart, and averages for the last 7 or 30 days.
 */
export default function HistoryScreen() {
  const [period, setPeriod] = useState<Period>(7);
  const days = lastNDays(todayKey(), period); // oldest first, ends today
  const { status, meals, error } = useMeals(days[0], days[days.length - 1]); // one query for all days
  const { goals } = useGoals();

  const daily = buildDailyTotals(meals, days);
  const summary = summarizeHistory(daily, goals);

  /** What to show under the period buttons. */
  const renderContent = () => {
    if (status === 'loading') return <LoadingView message="Loading history..." />;
    if (status === 'error') return <ErrorView message={error ?? 'Something went wrong.'} />;
    if (summary.daysLogged === 0) {
      return (
        <EmptyState
          icon="stats-chart-outline"
          title="No history yet"
          message={`You have not logged any meals in the last ${period} days.`}
          actionTitle="Add food"
          onAction={() => router.navigate('/search')}
        />
      );
    }

    const { averages } = summary;
    return (
      <>
        <Card style={styles.card}>
          <AppText variant="subtitle" style={styles.cardTitle}>
            Calories per day
          </AppText>
          <CalorieBarChart daily={daily} goal={goals.calories} />
        </Card>

        {/* Two small stat cards side by side */}
        <View style={styles.statsRow}>
          <Card style={styles.stat}>
            <AppText variant="title" color={colors.secondary}>
              {averages.calories}
            </AppText>
            <AppText variant="caption" muted>
              Avg kcal / day
            </AppText>
          </Card>
          <Card style={styles.stat}>
            <AppText variant="title" color={colors.primary}>
              {summary.daysWithinGoal}/{summary.daysLogged}
            </AppText>
            <AppText variant="caption" muted>
              Days within goal
            </AppText>
          </Card>
        </View>

        <Card style={styles.card}>
          <AppText variant="subtitle" style={styles.cardTitle}>
            Average per logged day
          </AppText>
          <View style={styles.macroRow}>
            <AppText>Protein</AppText>
            <AppText bold>
              {averages.protein} / {goals.protein} g
            </AppText>
          </View>
          <View style={styles.macroRow}>
            <AppText>Carbs</AppText>
            <AppText bold>
              {averages.carbs} / {goals.carbs} g
            </AppText>
          </View>
          <View style={styles.macroRow}>
            <AppText>Fat</AppText>
            <AppText bold>
              {averages.fat} / {goals.fat} g
            </AppText>
          </View>
          <AppText variant="caption" muted style={styles.note}>
            You logged meals on {summary.daysLogged} of the last {period} days. Days without meals are not
            counted in the averages.
          </AppText>
        </Card>
      </>
    );
  };

  return (
    <Screen scroll edges={[]}>
      {/* Period switch: 7 days / 30 days */}
      <View style={styles.segment} accessibilityRole="tablist">
        {PERIODS.map((p) => {
          const selected = p === period;
          return (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[styles.segmentButton, selected && styles.segmentSelected]}>
              <AppText bold color={selected ? colors.white : colors.text}>
                Last {p} days
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.content}>{renderContent()}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  segmentButton: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.pill },
  segmentSelected: { backgroundColor: colors.primary },
  content: { flex: 1 },
  card: { marginTop: spacing.md },
  cardTitle: { marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  stat: { flex: 1, alignItems: 'center', gap: spacing.xs },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
  note: { marginTop: spacing.sm },
});