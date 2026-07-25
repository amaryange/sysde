import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LeafCluster } from '@/components/leaf-decoration';
import { PrimaryButton } from '@/components/primary-button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing, TabletBreakpoint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type LoginFormProps = {
  identifiant: string;
  onChangeIdentifiant: (value: string) => void;
  password: string;
  onChangePassword: (value: string) => void;
  canSubmit: boolean;
  isSubmitting: boolean;
  onSubmit: () => void;
};

function LoginForm({
  identifiant,
  onChangeIdentifiant,
  password,
  onChangePassword,
  canSubmit,
  isSubmitting,
  onSubmit,
}: LoginFormProps) {
  const theme = useTheme();

  return (
    <View style={styles.form}>
      <TextField
        label="Identifiant"
        icon={{ ios: 'person.fill', android: 'person', web: 'person' }}
        value={identifiant}
        onChangeText={onChangeIdentifiant}
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
      />

      <View style={styles.passwordGroup}>
        <TextField
          label="Mot de passe"
          icon={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
          isPassword
          value={password}
          onChangeText={onChangePassword}
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={onSubmit}
        />
        <Pressable hitSlop={8} style={styles.forgotLink}>
          <ThemedText type="link" style={{ color: theme.primary }}>
            Mot de passe oublié ?
          </ThemedText>
        </Pressable>
      </View>

      <PrimaryButton label="Se connecter" onPress={onSubmit} isLoading={isSubmitting} disabled={!canSubmit} />
    </View>
  );
}

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;

  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = identifiant.trim().length > 0 && password.length > 0 && !isSubmitting;

  async function handleSubmit() {
    if (!canSubmit) return;
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setIsSubmitting(false);
    router.replace('/home');
  }

  const version = (
    <ThemedText type="small" themeColor="textSecondary" style={styles.version}>
      SYSDE-HEVEA V-2.8
    </ThemedText>
  );

  const formProps: LoginFormProps = {
    identifiant,
    onChangeIdentifiant: setIdentifiant,
    password,
    onChangePassword: setPassword,
    canSubmit,
    isSubmitting,
    onSubmit: handleSubmit,
  };

  if (isTablet) {
    return (
      <ThemedView style={styles.root}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.splitRow}>
            <View style={[styles.brandPanel, { backgroundColor: theme.primary }]}>
              <LeafCluster corner="topRight" tone="onPrimary" />
              <LeafCluster corner="bottomLeft" tone="onPrimary" />
              <View style={styles.brandContent}>
                <ThemedText type="small" style={[styles.brandGreeting, { color: theme.onPrimary }]}>
                  Bienvenue
                </ThemedText>
                <ThemedText type="subtitle" style={{ color: theme.onPrimary }}>
                  Connectez-vous
                </ThemedText>
              </View>
            </View>

            <KeyboardAvoidingView
              style={styles.formPanel}
              behavior={Platform.select({ ios: 'padding', default: undefined })}>
              <View style={styles.formPanelCenter}>
                <LoginForm {...formProps} />
              </View>
              {version}
            </KeyboardAvoidingView>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.root}>
      <LeafCluster corner="topRight" tone="accent" />
      <LeafCluster corner="bottomLeft" tone="muted" />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flexCenter}
          behavior={Platform.select({ ios: 'padding', default: undefined })}>
          <View style={styles.content}>
            <View style={styles.header}>
              <ThemedText type="small" themeColor="textSecondary">
                Bienvenue
              </ThemedText>
              <ThemedText type="subtitle" style={{ color: theme.primary }}>
                Connectez-vous
              </ThemedText>
            </View>

            <LoginForm {...formProps} />
          </View>
        </KeyboardAvoidingView>

        {version}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
  },
  flexCenter: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.five,
  },
  header: {
    gap: Spacing.one,
  },
  form: {
    gap: Spacing.four,
  },
  passwordGroup: {
    gap: Spacing.two,
  },
  forgotLink: {
    alignSelf: 'flex-end',
  },
  version: {
    textAlign: 'center',
    paddingBottom: Spacing.three,
  },
  splitRow: {
    flex: 1,
    flexDirection: 'row',
  },
  brandPanel: {
    width: '46%',
    minWidth: 360,
    maxWidth: 520,
    justifyContent: 'flex-end',
    padding: Spacing.five,
    borderRadius: Spacing.four,
    overflow: 'hidden',
    marginVertical: Spacing.four,
  },
  brandContent: {
    gap: Spacing.one,
  },
  brandGreeting: {
    opacity: 0.85,
  },
  formPanel: {
    flex: 1,
    paddingHorizontal: Spacing.six,
    paddingVertical: Spacing.four,
    justifyContent: 'space-between',
  },
  formPanelCenter: {
    flex: 1,
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 420,
  },
});
