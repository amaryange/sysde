import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LeafCluster } from '@/components/leaf-decoration';
import { PrimaryButton } from '@/components/primary-button';
import { SysdeMark } from '@/components/sysde-mark';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, TabletBreakpoint } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/motion';

/** Overlaps the tail of the brand mark animation so the form is usable early. */
const FORM_DELAY = 420;

/** Caps the centred column: past this a single input reads as stretched, and
 *  the eye loses the link between a label and the end of its field. */
const ColumnMaxWidth = 520;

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
        placeholder="Votre identifiant agent"
        icon={{ ios: 'person.fill', android: 'person', web: 'person' }}
        onBrand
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
          placeholder="Votre mot de passe"
          icon={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
          isPassword
          onBrand
          value={password}
          onChangeText={onChangePassword}
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={onSubmit}
        />
        <Pressable hitSlop={8} style={styles.forgotLink}>
          <ThemedText type="link" style={[styles.forgotLabel, { color: theme.onBrandSurface }]}>
            Mot de passe oublié ?
          </ThemedText>
        </Pressable>
      </View>

      <PrimaryButton
        label="Se connecter"
        onPress={onSubmit}
        isLoading={isSubmitting}
        disabled={!canSubmit}
        onBrand
      />
    </View>
  );
}

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const isTablet = width >= TabletBreakpoint;
  const markSize = isTablet ? 132 : height < 700 ? 72 : 92;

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
    <ThemedText type="small" style={[styles.version, { color: theme.onBrandSurface }]}>
      SYSDE V-2.8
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

  const heading = (
    <View style={styles.header}>
      <ThemedText
        type="small"
        style={[styles.centered, styles.brandGreeting, { color: theme.onBrandSurface }]}>
        Bienvenue
      </ThemedText>
      <ThemedText type="subtitle" style={[styles.centered, { color: theme.onBrandSurface }]}>
        Connectez-vous
      </ThemedText>
    </View>
  );

  // One centred column on every form factor: the split panel lost its purpose
  // once the whole page became a single green surface.
  return (
    <ThemedView type="brandSurface" style={styles.root}>
      <LeafCluster corner="topRight" />
      <LeafCluster corner="bottomLeft" />

      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.select({ ios: 'padding', default: undefined })}>
          {/* Scrolls rather than overflowing: on a short screen, or with the
              keyboard up, centred content would otherwise push the mark up
              under the status bar. */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              <View style={styles.intro}>
                <SysdeMark size={markSize} tone="onBrand" />
                {heading}
              </View>

              <Animated.View entering={riseIn(FORM_DELAY)}>
                <LoginForm {...formProps} />
              </Animated.View>
            </View>
          </ScrollView>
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
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: Spacing.four,
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: ColumnMaxWidth,
    gap: Spacing.five,
  },
  intro: {
    gap: Spacing.four,
    alignItems: 'center',
  },
  header: {
    gap: Spacing.one,
    alignSelf: 'stretch',
  },
  centered: {
    textAlign: 'center',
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
  forgotLabel: {
    opacity: 0.9,
  },
  version: {
    textAlign: 'center',
    paddingBottom: Spacing.three,
    opacity: 0.7,
  },
  brandGreeting: {
    opacity: 0.85,
  },
});
