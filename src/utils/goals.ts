import type { NutritionGoals } from '@/types/models';

/**
 * Helpers for the daily goals form in Settings.
 */

/** The goals form keeps every value as text, because TextInput works with text. */
export type GoalsForm = Record<keyof NutritionGoals, string>;

export type GoalsErrors = Partial<Record<keyof NutritionGoals, string>>;

/** Allowed range for each goal, so nobody saves 0 kcal or 999999 g by mistake. */
const LIMITS: Record<keyof NutritionGoals, { label: string; min: number; max: number }> = {
    calories: { label: 'Calories', min: 500, max: 10000 },
    protein: { label: 'Protein', min: 1, max: 1000 },
    carbs: { label: 'Carbs', min: 1, max: 1000 },
    fat: { label: 'Fat', min: 1, max: 1000 },
};

/** Goals (numbers) -> form values (text). */
export function goalsToForm(goals: NutritionGoals): GoalsForm {
    return {
        calories: String(goals.calories),
        protein: String(goals.protein),
        carbs: String(goals.carbs),
        fat: String(goals.fat),
    };
}

/** Checks every field. Returns an empty object when everything is valid. */
export function validateGoals(form: GoalsForm): GoalsErrors {
    const errors: GoalsErrors = {};
    (Object.keys(LIMITS) as (keyof NutritionGoals)[]).forEach((key) => {
        const { label, min, max } = LIMITS[key];
        const text = form[key].trim();
        const value = Number(text.replace(',', '.')); // "12,5" also works

        if (!text) errors[key] = `${label} is required`;
        else if (Number.isNaN(value)) errors[key] = `${label} must be a number`;
        else if (value < min) errors[key] = `${label} must be at least ${min}`;
        else if (value > max) errors[key] = `${label} must be ${max} or less`;
    });
    return errors;
}

/** Form values (text) -> goals (whole numbers). Call only after validateGoals. */
export function formToGoals(form: GoalsForm): NutritionGoals {
    const toInt = (text: string) => Math.round(Number(text.replace(',', '.')));
    return {
        calories: toInt(form.calories),
        protein: toInt(form.protein),
        carbs: toInt(form.carbs),
        fat: toInt(form.fat),
    };
}