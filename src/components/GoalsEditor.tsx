import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, TextField } from '@/components/ui';
import { DEFAULT_GOALS } from '@/constants/defaults';
import { colors, spacing } from '@/theme';
import type { NutritionGoals } from '@/types/models';
import { formToGoals, goalsToForm, validateGoals, type GoalsErrors, type GoalsForm } from '@/utils/goals';

interface GoalsEditorProps {
    goals: NutritionGoals; // the goals saved now (or the defaults) = start values of the form
    onSave: (goals: NutritionGoals) => Promise<void>;
}

/** The 4 goal fields, in the order they are shown. */
const FIELDS: { key: keyof NutritionGoals; label: string }[] = [
    { key: 'calories', label: 'Calories (kcal)' },
    { key: 'protein', label: 'Protein (g)' },
    { key: 'carbs', label: 'Carbs (g)' },
    { key: 'fat', label: 'Fat (g)' },
];

/**
 * Form to edit the daily nutrition goals.
 * The form starts with `goals`. After saving, it already shows the new values.
 */
export function GoalsEditor({ goals, onSave }: GoalsEditorProps) {
    const [form, setForm] = useState<GoalsForm>(goalsToForm(goals));
    const [errors, setErrors] = useState<GoalsErrors>({});
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ text: string; ok: boolean }>();

    /** Updates one field and hides its old error. */
    const setField = (key: keyof NutritionGoals, value: string) => {
        setForm((old) => ({ ...old, [key]: value }));
        setErrors((old) => ({ ...old, [key]: undefined }));
        setMessage(undefined);
    };

    const handleSave = async () => {
        const newErrors = validateGoals(form);
        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

        setSaving(true);
        try {
            await onSave(formToGoals(form));
            setMessage({ text: 'Goals saved', ok: true });
        } catch {
            setMessage({ text: 'Could not save. Please check your internet connection.', ok: false });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card style={styles.card}>
            <AppText variant="subtitle" style={styles.title}>
                Daily goals
            </AppText>

            {/* Two fields per row */}
            <View style={styles.grid}>
                {FIELDS.map(({ key, label }) => (
                    <View key={key} style={styles.cell}>
                        <TextField
                            label={label}
                            value={form[key]}
                            onChangeText={(value) => setField(key, value)}
                            error={errors[key]}
                            keyboardType="number-pad"
                            testID={`goal-${key}`}
                        />
                    </View>
                ))}
            </View>

            {message ? (
                <View style={styles.message}>
                    <Ionicons
                        name={message.ok ? 'checkmark-circle' : 'alert-circle'}
                        size={18}
                        color={message.ok ? colors.primary : colors.danger}
                    />
                    <AppText color={message.ok ? colors.primary : colors.danger}>{message.text}</AppText>
                </View>
            ) : null}

            <Button title="Save goals" onPress={handleSave} loading={saving} testID="save-goals" />
            <Button
                title="Use default goals"
                variant="ghost"
                onPress={() => {
                    setForm(goalsToForm(DEFAULT_GOALS));
                    setErrors({});
                    setMessage(undefined);
                }}
            />
        </Card>
    );
}

const styles = StyleSheet.create({
    card: { marginTop: spacing.md },
    title: { marginBottom: spacing.md },
    grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing.xs },
    cell: { width: '50%', paddingHorizontal: spacing.xs },
    message: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.sm },
});