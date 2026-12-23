import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { toast } from 'sonner-native';

import {
  BRAND_LOGO_RATIO,
  BRAND_WATERMARK_BLEND,
  BrandGradient,
  BrandWatermark,
} from '@/components/brand-backdrop';
import { PrimaryButton } from '@/components/primary-button';
import { SwipeUpChevrons } from '@/components/swipe-up-chevrons';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

/** Where the sheet's top edge sits once open, as a share of screen height. */
const SHEET_TOP_RATIO = 0.46;
/** How much of the sheet stays visible while closed. */
const PEEK = 44;
const SHEET_RADIUS = 40;


/** Caps the column: past this a single input reads as stretched, and the eye
 *  loses the link between a label and the end of its field. */
const ColumnMaxWidth = 520;

const SNAP = { damping: 22, stiffness: 170 };
/** Past this flick speed the gesture wins over position. */
const VELOCITY_THRESHOLD = 400;

/** Breathing room kept between the status bar and the lifted sheet's handle. */
const MIN_TOP_GAP = Spacing.three;

/** Wraps `Keyboard.dismiss` so the gesture worklet closes over this plain
 *  function instead of over `Keyboard` itself — the module is a class instance,
 *  which the worklet serializer cannot copy to the UI thread. */
function dismissKeyboard() {
  Keyboard.dismiss();
}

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
  return (
    <View style={styles.form}>
      <TextField
        label="Identifiant"
        placeholder="Votre identifiant agent"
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
          <ThemedText type="link" themeColor="textSecondary">
            Mot de passe oublié ?
          </ThemedText>
        </Pressable>
      </View>

      <PrimaryButton
        label="Se connecter"
        onPress={onSubmit}
        isLoading={isSubmitting}
        disabled={!canSubmit}
      />
    </View>
  );
}

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();
  const { width, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = useIsTablet();

  // Measured rather than read from the window: on edge-to-edge Android the
  // window height leaves out the system bars while the sheet is pinned to the
  // real bottom of the screen, so the closed sheet showed that gap on top of
  // its peek.
  const [height, setHeight] = useState(windowHeight);
  /** What stays visible while closed: the peek, plus whatever the gesture bar
   *  covers so the grabber sits clear of it. */
  const peek = PEEK + insets.bottom;

  const sheetTop = height * SHEET_TOP_RATIO;
  /** Distance the sheet travels between closed and open. */
  const travel = height - sheetTop - peek;
  /** Ceiling on the keyboard lift: any further and the grabber would slide up
   *  under the status bar. */
  const maxLift = sheetTop - insets.top - MIN_TOP_GAP;
  const displayStyle = [styles.display, isTablet && styles.displayTablet];
  // Square artwork, so sized narrower than the wide logo it replaced to keep
  // about the same height on screen.
  const watermarkWidth = isTablet ? width * 0.55 : width * 0.85;
  /** Centred on this line rather than hung from a top offset, so it stays put
   *  as the logo grows. */
  const watermarkTop = height * 0.38 - watermarkWidth / BRAND_LOGO_RATIO / 2;

  // 0 = closed (intro), 1 = open (form). Kept as a ratio rather than pixels so
  // it survives a rotation without stranding the sheet mid-screen.
  const progress = useSharedValue(0);
  const start = useSharedValue(0);
  const keyboard = useReanimatedKeyboardAnimation();

  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = identifiant.trim().length > 0 && password.length > 0 && !isSubmitting;

  function handleSubmit() {
    if (!canSubmit) return;
    setIsSubmitting(true);
    if (!signIn(identifiant, password)) {
      toast.error('Identifiant ou mot de passe incorrect.');
      setIsSubmitting(false);
    }
    // RootNavigator removes the login screen when the session becomes active.
  }

  // Bound to the handle area only: a pan over the whole sheet would fight the
  // ScrollView holding the form.
  const pan = Gesture.Pan()
    .onStart(() => {
      start.value = progress.value;
    })
    .onUpdate((event) => {
      progress.value = Math.min(1, Math.max(0, start.value - event.translationY / travel));
    })
    .onEnd((event) => {
      const open =
        event.velocityY < -VELOCITY_THRESHOLD ||
        (event.velocityY <= VELOCITY_THRESHOLD && progress.value > 0.5);
      progress.value = withSpring(open ? 1 : 0, SNAP);
      // Otherwise a sheet dragged shut leaves the keyboard stranded over the
      // intro, since the lift is tied to `progress` and not to focus.
      if (!open) scheduleOnRN(dismissKeyboard);
    });

  function openSheet() {
    progress.value = withSpring(1, SNAP);
  }

  // The sheet is only ~54% of the screen and the keyboard covers 45-50% of it,
  // so there is no room to solve this by padding the form: the sheet itself has
  // to rise. `keyboard.height` is already negative while the keyboard is up, so
  // it reads straight as a translation. Scaled by `progress` so a closed sheet
  // never reacts to a keyboard, and clamped by `maxLift`.
  const sheetStyle = useAnimatedStyle(() => {
    const lift = Math.max(keyboard.height.value, -maxLift);

    return {
      transform: [{ translateY: (1 - progress.value) * travel + progress.value * lift }],
    };
  });

  // Only ever non-zero on the short screens where `maxLift` bites and the foot
  // of the sheet stays under the keyboard. It grows by exactly the covered
  // amount, which is what makes the ScrollView scrollable enough to reach the
  // button — without it the content would be centred with nothing to scroll.
  const keyboardSpacerStyle = useAnimatedStyle(() => ({
    height: Math.max(0, -keyboard.height.value - maxLift),
  }));

  // The logo drifts up as the sheet rises, so the sheet slides over it rather
  // than the whole composition sitting still.
  const watermarkStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(progress.value, [0, 1], [0, -height * 0.2]) }],
  }));

  const introStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.45], [1, 0], 'clamp'),
  }));

  const greetingStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.55, 1], [0, 1], 'clamp'),
  }));

  // The closed sheet is only a lip with its grabber; the form's first line
  // would otherwise show cut off against the gesture bar.
  const sheetContentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.05, 0.35], [0, 1], 'clamp'),
  }));

  return (
    <View
      style={[styles.root, { backgroundColor: theme.brandSurface }]}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
      <BrandGradient />

      <Animated.View style={[styles.watermark, { top: watermarkTop }, watermarkStyle]}>
        <BrandWatermark width={watermarkWidth} />
      </Animated.View>

      {/* Intro: visible while the sheet is down. */}
      <Animated.View
        style={[styles.layer, { paddingBottom: peek + Spacing.six }, introStyle]}
        pointerEvents="box-none">
        <View style={styles.column}>
          <ThemedText type="subtitle" style={[displayStyle, { color: theme.onBrandSurface }]}>
            <ThemedText type="subtitle" style={[displayStyle, { color: theme.brandInk }]}>
              Glissez vers le haut
            </ThemedText>{' '}
            pour accéder à votre espace.
          </ThemedText>

          <Pressable
            onPress={openSheet}
            hitSlop={16}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le formulaire de connexion"
            style={styles.chevron}>
            <SwipeUpChevrons color={theme.onBrandSurface} />
          </Pressable>
        </View>
      </Animated.View>

      {/* Greeting: takes over once the sheet is up. */}
      <Animated.View
        style={[styles.greeting, { height: sheetTop }, greetingStyle]}
        pointerEvents="none">
        <View style={[styles.column, styles.greetingLines]}>
          <ThemedText type="subtitle" style={[displayStyle, { color: theme.brandInk }]}>
            Bonjour.
          </ThemedText>
          <ThemedText type="subtitle" style={[displayStyle, { color: theme.onBrandSurface }]}>
            Bienvenue !
          </ThemedText>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { top: sheetTop, backgroundColor: theme.background },
          sheetStyle,
        ]}>
        <GestureDetector gesture={pan}>
          <View style={styles.handleArea}>
            <View style={[styles.grabber, { backgroundColor: theme.text }]} />
          </View>
        </GestureDetector>

        {/* No KeyboardAvoidingView: it measures its frame relative to its
            parent, and inside an absolutely-positioned sheet that measurement
            makes it compute a zero offset every time. The sheet transform above
            replaces it. */}
        <Animated.ScrollView
          style={[styles.fill, sheetContentStyle]}
          contentContainerStyle={[
            styles.sheetContent,
            { paddingBottom: insets.bottom + Spacing.four },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.column}>
            <ThemedText
              type="smallBold"
              style={[styles.sheetTitle, isTablet && styles.sheetTitleTablet]}>
              Accédez à votre compte
            </ThemedText>

            <LoginForm
              identifiant={identifiant}
              onChangeIdentifiant={setIdentifiant}
              password={password}
              onChangePassword={setPassword}
              canSubmit={canSubmit}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
            />

            <ThemedText type="small" themeColor="textSecondary" style={styles.version}>
              SYSDE V-2.8
            </ThemedText>
          </View>

          <Animated.View style={keyboardSpacerStyle} />
        </Animated.ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
  watermark: {
    position: 'absolute',
    mixBlendMode: BRAND_WATERMARK_BLEND,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.four,
  },
  greeting: {
    position: 'absolute',
    // Anchored at the very top with its height set to the sheet's resting
    // position, so its bottom edge lands exactly where the sheet begins.
    // Any lower and the last line is drawn behind the sheet.
    top: 0,
    left: 0,
    right: 0,
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.five,
  },
  greetingLines: {
    // The two lines are one sentence; the column's default gap pulls them apart.
    gap: 0,
  },
  column: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: ColumnMaxWidth,
    gap: Spacing.four,
  },
  display: {
    fontWeight: '800',
    // Larger than the shared `subtitle` type, which is sized for detail-screen
    // headers rather than for a full-bleed display line.
    fontSize: 38,
    lineHeight: 46,
  },
  displayTablet: {
    fontSize: 54,
    lineHeight: 64,
  },
  chevron: {
    alignSelf: 'center',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    overflow: 'hidden',
  },
  handleArea: {
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    alignItems: 'center',
  },
  grabber: {
    width: 48,
    height: 4,
    borderRadius: 2,
    opacity: 0.25,
  },
  sheetContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  sheetTitle: {
    textAlign: 'center',
  },
  sheetTitleTablet: {
    fontSize: 19,
    lineHeight: 26,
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
  },
});
