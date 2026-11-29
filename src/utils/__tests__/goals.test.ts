import { formToGoals, goalsToForm, validateGoals } from '../goals';

const validForm = { calories: '2000', protein: '100', carbs: '250', fat: '70' };

describe('goalsToForm / formToGoals', () => {
    it('converts numbers to text and back', () => {
        const goals = { calories: 1800, protein: 120, carbs: 200, fat: 60 };
        expect(formToGoals(goalsToForm(goals))).toEqual(goals);
    });

    it('rounds decimals and accepts a comma', () => {
        expect(formToGoals({ calories: '1999,6', protein: '99.4', carbs: '250', fat: '70' })).toEqual({
            calories: 2000,
            protein: 99,
            carbs: 250,
            fat: 70,
        });
    });
});

describe('validateGoals', () => {
    it('accepts normal goals', () => {
        expect(validateGoals(validForm)).toEqual({});
    });

    it('accepts the minimum values themselves', () => {
        expect(validateGoals({ calories: '500', protein: '1', carbs: '1', fat: '1' })).toEqual({});
    });

    it('shows an error for empty, too small and too large values', () => {
        const errors = validateGoals({ calories: '', protein: '0', carbs: '5000', fat: 'abc' });
        expect(errors.calories).toBe('Calories is required');
        expect(errors.protein).toBe('Protein must be at least 1');
        expect(errors.carbs).toBe('Carbs must be 1000 or less');
        expect(errors.fat).toBe('Fat must be a number');
    });

    it('does not allow a calorie goal under 500', () => {
        expect(validateGoals({ ...validForm, calories: '300' }).calories).toBe('Calories must be at least 500');
    });
});