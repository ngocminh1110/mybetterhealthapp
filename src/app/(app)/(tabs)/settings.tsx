import { StyleSheet } from 'react-native';

import { GoalsEditor } from '@/components/GoalsEditor';
import { AppText, Button, Card, ErrorView, LoadingView, Screen } from '@/components/ui';
import { useGoals } from '@/hooks/useGoals';
import { useAuth } from '@/providers/AuthProvider';
import { saveGoals } from '@/services/userService';
import { spacing } from '@/theme';

/** Settings: account info, daily nutrition goals (saved in Firestore) and log out. */
export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { status, goals, error } = useGoals();

  if (status === 'loading') return <LoadingView message="Loading settings..." />;
  if (status === 'error') return <ErrorView message={error ?? 'Something went wrong.'} />;

  return (
    <Screen scroll edges={[]}>
      <Card>
        <AppText variant="subtitle">Account</AppText>
        {user?.displayName ? <AppText style={styles.line}>{user.displayName}</AppText> : null}
        <AppText muted style={styles.line}>
          {user?.email}
        </AppText>
      </Card>

      {/* The form is shown only after the goals are loaded, so it starts with the right values */}
      {user ? <GoalsEditor goals={goals} onSave={(newGoals) => saveGoals(user.uid, newGoals)} /> : null}

      <Button title="Log out" variant="danger" onPress={signOut} style={styles.card} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.md },
  line: { marginTop: spacing.xs },
});