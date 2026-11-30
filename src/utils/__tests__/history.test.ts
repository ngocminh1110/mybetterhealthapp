import type { MealEntry } from '@/types/models';
import { buildDailyTotals, summarizeHistory } from '../history';

/** Small helper to create a test meal on a given day. */
function meal(date: string, calories: number, protein = 0): MealEntry {
    const nutrients = { calories, protein, carbs: 0, fat: 0 };
    return {
        id: `${date}-${calories}`,
        date,
        mealType: 'lunch',
        foodCode: '1',
        foodName: 'Food',
        grams: 100,
        per100g: nutrients,
        nutrients,
        createdAt: 0,
    };
}

const goals = { calories: 2000, protein: 100, carbs: 250, fat: 70 };
const days = ['2026-11-28', '2026-11-29', '2026-11-30'];

describe('buildDailyTotals', () => {
    it('adds up the meals of each day and keeps empty days', () => {
        const daily = buildDailyTotals(
            [meal('2026-11-28', 500), meal('2026-11-28', 700), meal('2026-11-30', 2500)],
            days,
        );

        expect(daily.map((d) => d.nutrients.calories)).toEqual([1200, 0, 2500]);
        expect(daily.map((d) => d.hasMeals)).toEqual([true, false, true]);
        expect(daily.map((d) => d.date)).toEqual(days);
    });

    it('ignores meals outside the given days', () => {
        const daily = buildDailyTotals([meal('2026-11-01', 999)], days);
        expect(daily.every((d) => !d.hasMeals)).toBe(true);
    });
});

describe('summarizeHistory', () => {
    it('counts logged days and days within the calorie goal', () => {
        const daily = buildDailyTotals([meal('2026-11-28', 1200, 50), meal('2026-11-30', 2500, 90)], days);
        const summary = summarizeHistory(daily, goals);

        expect(summary.daysLogged).toBe(2);
        expect(summary.daysWithinGoal).toBe(1); // 1200 <= 2000, but 2500 > 2000
    });

    it('averages only the logged days (empty days do not count)', () => {
        const daily = buildDailyTotals([meal('2026-11-28', 1200, 50), meal('2026-11-30', 2500, 90)], days);
        expect(summarizeHistory(daily, goals).averages).toEqual({ calories: 1850, protein: 70, carbs: 0, fat: 0 });
    });

    it('returns zeros when nothing is logged', () => {
        const summary = summarizeHistory(buildDailyTotals([], days), goals);
        expect(summary).toEqual({
            daysLogged: 0,
            daysWithinGoal: 0,
            averages: { calories: 0, protein: 0, carbs: 0, fat: 0 },
        });
    });
});