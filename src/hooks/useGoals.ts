import { useEffect, useState } from 'react';

import { DEFAULT_GOALS } from '@/constants/defaults';
import { useAuth } from '@/providers/AuthProvider';
import { subscribeToGoals } from '@/services/userService';
import type { NutritionGoals } from '@/types/models';

export type GoalsStatus = 'loading' | 'success' | 'error';

interface GoalsResult {
    uid: string; // which user the answer belongs to
    goals: NutritionGoals | null;
    error?: string;
}

/**
 * The logged-in user's daily goals, updated in real time.
 * New users (no saved goals yet) get DEFAULT_GOALS.
 */
export function useGoals() {
    const { user } = useAuth();
    const uid = user?.uid;
    const [result, setResult] = useState<GoalsResult | null>(null);

    useEffect(() => {
        if (!uid) return;
        // Listen to users/{uid}. The callbacks run now and after every change.
        return subscribeToGoals(
            uid,
            (goals) => setResult({ uid, goals }),
            () => setResult({ uid, goals: null, error: 'Could not load your goals.' }),
        );
    }, [uid]);

    // No answer for the current user yet -> still loading
    const isCurrent = !!uid && result?.uid === uid;
    const status: GoalsStatus = !isCurrent ? 'loading' : result.error ? 'error' : 'success';

    return {
        status,
        goals: (isCurrent && result.goals) || DEFAULT_GOALS,
        /** True when the user has saved their own goals (false = we show the defaults). */
        isCustom: isCurrent && !!result.goals,
        error: isCurrent ? result.error : undefined,
    };
}