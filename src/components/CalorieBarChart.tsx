import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';
import { fromDateKey } from '@/utils/date';
import type { DailyTotal } from '@/utils/history';

interface CalorieBarChartProps {
    daily: DailyTotal[]; // oldest first
    goal: number; // daily calorie goal, drawn as a dashed line
}

const CHART_HEIGHT = 160;

/**
 * Simple bar chart made with Views.
 * One bar per day: orange = within the goal, red = over the goal.
 */
export function CalorieBarChart({ daily, goal }: CalorieBarChartProps) {
    // The highest value decides the scale. We keep some space above the goal line.
    const maxValue = Math.max(goal * 1.2, ...daily.map((d) => d.nutrients.calories));
    const toHeight = (value: number) => (value / maxValue) * CHART_HEIGHT;
    const showEveryLabel = daily.length <= 7; // 7 days: every label, 30 days: every 5th

    return (
        <View
            accessibilityRole="image"
            accessibilityLabel={`Calories per day for the last ${daily.length} days. Goal ${goal} kcal.`}>
            <View style={styles.chart}>
                {/* Goal line */}
                <View style={[styles.goalLine, { bottom: toHeight(goal) }]} />

                {daily.map((day) => {
                    const calories = day.nutrients.calories;
                    const isOver = calories > goal;
                    return (
                        <View key={day.date} style={styles.column}>
                            <View
                                style={[
                                    styles.bar,
                                    {
                                        height: Math.max(toHeight(calories), calories > 0 ? 3 : 0), // tiny days stay visible
                                        backgroundColor: isOver ? colors.danger : colors.secondary,
                                    },
                                ]}
                            />
                        </View>
                    );
                })}
            </View>

            { }
            <View style={styles.labels}>
                {daily.map((day, index) => {
                    const date = fromDateKey(day.date);
                    const visible = showEveryLabel || index % 5 === 0 || index === daily.length - 1;
                    return (
                        // The text is wider than a thin 30-day column, so it may spread over the empty neighbours
                        <View key={day.date} style={styles.labelCell}>
                            {visible ? (
                                <AppText variant="caption" muted style={styles.label}>
                                    {showEveryLabel
                                        ? date.toLocaleDateString('en-GB', { weekday: 'short' })
                                        : String(date.getDate())}
                                </AppText>
                            ) : null}
                        </View>
                    );
                })}
            </View>

            {/* Legend */}
            <View style={styles.legend}>
                <View style={[styles.legendDot, { backgroundColor: colors.secondary }]} />
                <AppText variant="caption" muted>
                    Within goal
                </AppText>
                <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
                <AppText variant="caption" muted>
                    Over goal
                </AppText>
                <View style={styles.legendLine} />
                <AppText variant="caption" muted>
                    Goal {goal} kcal
                </AppText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    chart: {
        height: CHART_HEIGHT,
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 2,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
    bar: { width: '70%', borderTopLeftRadius: radius.sm, borderTopRightRadius: radius.sm },
    goalLine: {
        position: 'absolute',
        left: 0,
        right: 0,
        borderTopWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.textMuted,
    },
    labels: { flexDirection: 'row', gap: 2, marginTop: spacing.xs },
    labelCell: { flex: 1, alignItems: 'center' },
    label: { width: 32, textAlign: 'center' },
    legend: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.md },
    legendDot: { width: 10, height: 10, borderRadius: 5, marginLeft: spacing.xs },
    legendLine: { width: 16, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.textMuted, marginLeft: spacing.xs },
});