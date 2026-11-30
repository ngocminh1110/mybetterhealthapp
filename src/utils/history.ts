import type { MealEntry, Nutrients, NutritionGoals } from '@/types/models';
import { round1, sumNutrients } from '@/utils/nutrition';

/** Totals of one day. */
export interface DailyTotal {
    date: string; // YYYY-MM-DD
    nutrients: Nutrients;
    hasMeals: boolean;
}

/** Numbers shown in the History summary. */
export interface HistorySummary {
    daysLogged: number;
    daysWithinGoal: number; // logged days where calories <= goal
    averages: Nutrients;
}

/**
 * Makes one total per day, also for days without meals (they get 0).
 * `days` must be the list of days to show, oldest first.
 */
export function buildDailyTotals(meals: MealEntry[], days: string[]): DailyTotal[] {
    return days.map((date) => {
        const mealsOfDay = meals.filter((meal) => meal.date === date);
        return {
            date,
            nutrients: sumNutrients(mealsOfDay.map((meal) => meal.nutrients)),
            hasMeals: mealsOfDay.length > 0,
        };
    });
}

/** Averages and counts for the summary cards. */
export function summarizeHistory(daily: DailyTotal[], goals: NutritionGoals): HistorySummary {
    const logged = daily.filter((day) => day.hasMeals);
    const count = logged.length;
    const total = sumNutrients(logged.map((day) => day.nutrients));

    return {
        daysLogged: count,
        daysWithinGoal: logged.filter((day) => day.nutrients.calories <= goals.calories).length,
        averages:
            count === 0
                ? { calories: 0, protein: 0, carbs: 0, fat: 0 }
                : {
                    calories: Math.round(total.calories / count),
                    protein: round1(total.protein / count),
                    carbs: round1(total.carbs / count),
                    fat: round1(total.fat / count),
                },
    };
}