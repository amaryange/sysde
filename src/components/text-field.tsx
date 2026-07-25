import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

/**
 * A veil over the brand surface rather than an opaque card, so the only solid
 * white on the screen stays the primary button. At 12% the blend keeps white
 * text around 5:1 against the green underneath — a heavier veil would lighten
 * the field and *lose* contrast, not gain it.
 */
const BRAND_FILL = 'rgba(255, 255, 255, 0.12)';
const BRAND_RING = 'rgba(255, 255, 255, 0.28)';
const BRAND_ICON = 'rgba(255, 255, 255, 0.75)';
const BRAND_PLACEHOLDER = 'rgba(255, 255, 255, 0.6)';

type TextFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  icon: React.ComponentProps<typeof SymbolView>['name'];
  isPassword?: boolean;
  /** Recesses the field into a brand-coloured surface. */
  onBrand?: boolean;
};

export function TextField({
  label,
  icon,
  isPassword,
  onBrand,
  value,
  onChangeText,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(!!isPassword);

  const surface = onBrand ? BRAND_FILL : theme.backgroundElement;
  const content = onBrand ? theme.onBrandSurface : theme.text;
  const iconColor = onBrand ? BRAND_ICON : theme.textSecondary;
  // Softened so the hint stays subordinate to the label above it.
  const placeholderColor = onBrand ? BRAND_PLACEHOLDER : `${theme.textSecondary}CC`;
  // A hairline at rest gives the veil an edge; focus resolves it to solid.
  const restRing = onBrand ? BRAND_RING : 'transparent';
  const focusRing = onBrand ? theme.onBrandSurface : theme.primary;

  return (
    <View style={styles.wrapper}>
      <ThemedText
        type="small"
        themeColor={onBrand ? 'onBrandSurface' : 'textSecondary'}
        style={[styles.label, onBrand && styles.labelOnBrand]}>
        {label}
      </ThemedText>
      <View
        style={[
          styles.field,
          {
            backgroundColor: surface,
            borderColor: isFocused ? focusRing : restRing,
          },
        ]}>
        <SymbolView name={icon} size={18} tintColor={iconColor} />
        <TextInput
          style={[styles.input, { color: content }]}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={placeholderColor}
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
                web: isSecure ? 'visibility' : 'visibility_off',
              }}
              size={18}
              tintColor={iconColor}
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
  },
  labelOnBrand: {
    opacity: 0.85,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Spacing.three,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.three,
    height: 52,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontWeight: '500',
  },
});
