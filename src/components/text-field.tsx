import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

import { Spacing } from '@/constants/theme';
import { useIsTablet } from '@/hooks/use-is-tablet';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type TextFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  isPassword?: boolean;
};

export function TextField({
  label,
  isPassword,
  value,
  onChangeText,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const isTablet = useIsTablet();
  const inputRef = useRef<TextInputInstance>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(!!isPassword);

  // Softened so the hint stays subordinate to the label above it.
  const placeholderColor = `${theme.textSecondary}CC`;
  // Outlined rather than filled, so the field reads on the light sheet without
  // competing with the solid brand button below it.
  const restRing = theme.backgroundSelected;

  return (
    <View style={styles.wrapper}>
      {/* Focuses the input when the visible label is pressed. Marked
          inaccessible so screen readers announce the field once — the input
          already carries this text as its accessibilityLabel. */}
      <Pressable onPress={() => inputRef.current?.focus()} accessible={false} hitSlop={6}>
        <ThemedText type="smallBold" style={[styles.label, isTablet && styles.labelTablet]}>
          {label}
        </ThemedText>
      </Pressable>
      <View
        style={[
          styles.field,
          isTablet && styles.fieldTablet,
          rest.multiline && styles.fieldMultiline,
          {
            backgroundColor: theme.background,
            borderColor: isFocused ? theme.primary : restRing,
          },
          // Read-only: drawn as a filled value rather than an open field.
          rest.editable === false && { backgroundColor: theme.backgroundElement, borderColor: 'transparent' },
        ]}>
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            isTablet && styles.inputTablet,
            rest.multiline && styles.inputMultiline,
            { color: theme.text },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={placeholderColor}
          selectionColor={theme.primary}
          cursorColor={theme.primary}
          secureTextEntry={isPassword && isSecure}
          accessibilityLabel={label}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />
        {isPassword && (
          <Pressable
            onPress={() => setIsSecure((prev) => !prev)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={isSecure ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}>
            <SymbolView
              name={{
                ios: isSecure ? 'eye' : 'eye.slash',
                android: isSecure ? 'visibility' : 'visibility_off',
              }}
              size={isTablet ? 22 : 18}
              tintColor={theme.textSecondary}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.one,
  },
  label: {
    paddingLeft: Spacing.one,
    // Above the `smallBold` default: these name the field the agent is about
    // to fill, so they carry more weight here than a secondary caption would.
    fontSize: 16,
    lineHeight: 22,
  },
  labelTablet: {
    fontSize: 20,
    lineHeight: 28,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    height: 60,
  },
  fieldTablet: {
    height: 72,
    borderRadius: 18,
    paddingHorizontal: Spacing.four,
  },
  fieldMultiline: {
    height: undefined,
    minHeight: 112,
    alignItems: 'flex-start',
    paddingVertical: Spacing.three,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontWeight: '500',
  },
  inputMultiline: {
    height: undefined,
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: 0,
  },
  inputTablet: {
    fontSize: 19,
  },
});
