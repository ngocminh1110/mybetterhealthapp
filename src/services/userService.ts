import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';

import { db } from '@/services/firebase';
import type { NutritionGoals } from '@/types/models';


/** The user's own document. */
function userDoc(uid: string) {
    return doc(db, 'users', uid);
}

/**
 * Listens to the user's goals.
 * `onChange` gets null when the user has not saved any goals yet (new user).
 */
export function subscribeToGoals(
    uid: string,
    onChange: (goals: NutritionGoals | null) => void,
    onError: (error: Error) => void,
): Unsubscribe {
    return onSnapshot(
        userDoc(uid),
        (snapshot) => {
            const goals = snapshot.data()?.goals as NutritionGoals | undefined;
            onChange(goals ?? null);
        },
        (error) => onError(error),
    );
}

/** Saves the goals. `merge: true` keeps the other fields of the document. */
export async function saveGoals(uid: string, goals: NutritionGoals): Promise<void> {
    await setDoc(userDoc(uid), { goals, updatedAt: Date.now() }, { merge: true });
}