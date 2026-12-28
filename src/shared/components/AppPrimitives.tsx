import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ActivityIndicator,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text as NativeText,
  TextInput,
  View,
} from 'react-native';
import type { AccessibilityState, ImageSourcePropType, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '../../components/CampusIcon';
import type { CampusIconName } from '../../components/CampusIcon';
import { useLanguage } from '@/i18n';
import { useReducedMotion } from '../hooks/useMotionPreferences';
import {
  animations,
  controlHeights,
  getThemeColors,
  gradients,
  iconSizes,
  isDarkModeActive,
  radii,
  shadows,
  spacing,
  fontFamilyForWeight,
  normalizeFontWeight,
  typography,
} from '../../theme';

type ThemeProps = { darkMode?: boolean };
type TextVariant = keyof typeof typography.size;
type TextTone = 'primary' | 'secondary' | 'muted' | 'success' | 'warning' | 'danger' | 'info' | 'inverse';
type ToneColorKey = 'textPrimary' | 'textSecondary' | 'textMuted' | 'success' | 'warning' | 'danger' | 'info' | 'onPrimary';

function resolveDarkMode(darkMode?: boolean) {
  return darkMode ?? isDarkModeActive();
}

function semanticColor(tone: TextTone, darkMode: boolean) {
  const p = getThemeColors(darkMode);
  const colorsByTone: Record<TextTone, ToneColorKey> = {
    primary: 'textPrimary', secondary: 'textSecondary', muted: 'textMuted', success: 'success',
    warning: 'warning', danger: 'danger', info: 'info', inverse: 'onPrimary',
  };
  return p[colorsByTone[tone]];
}

export type AppTextProps = React.ComponentProps<typeof NativeText> & ThemeProps & {
  variant?: TextVariant;
  tone?: TextTone;
  color?: string;
};

/** Shared typography primitive. Native Text props, scaling and accessibility are preserved. */
export function AppText({ variant = 'body', tone = 'primary', color, darkMode, style, ...props }: AppTextProps) {
  const language = useLanguage();
  const dark = resolveDarkMode(darkMode);
  const tokenVariant = typography.variants[variant as keyof typeof typography.variants];
  const typeStyle = tokenVariant ?? { fontSize: typography.size[variant], lineHeight: typography.lineHeight.body };
  const flattened = StyleSheet.flatten([typeStyle, style]);
  const fontWeight = normalizeFontWeight(flattened?.fontWeight);
  const arabicLineHeight = language === 'ar' && typeof flattened?.lineHeight === 'number' ? flattened.lineHeight + 4 : undefined;
  return <NativeText {...props} allowFontScaling={props.allowFontScaling ?? true} style={[{ color: color ?? semanticColor(tone, dark) }, typeStyle, style, { fontFamily: fontFamilyForWeight(fontWeight, language), fontWeight: undefined, ...(arabicLineHeight ? { lineHeight: arabicLineHeight } : {}) }]} />;
}

export type AppCardProps = ViewProps & ThemeProps & {
  variant?: 'default' | 'outlined' | 'elevated' | 'gradient' | 'interactive';
  padding?: 'none' | 'compact' | 'standard' | 'comfortable';
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  gradientColors?: readonly [string, string, ...string[]];
};

export function AppCard({ children, variant = 'default', padding = 'standard', darkMode, style, onPress, disabled = false, accessibilityLabel, gradientColors, ...props }: AppCardProps) {
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const cardStyle = [
    ui.card,
    { padding: padding === 'none' ? 0 : padding === 'compact' ? spacing.sm : padding === 'comfortable' ? spacing.lg : spacing.card, backgroundColor: p.surface, borderColor: p.border },
    variant === 'outlined' && ui.outlinedCard,
    variant === 'elevated' && shadows.card,
    variant === 'interactive' && ui.interactiveCard,
    style,
  ];
  const content = variant === 'gradient'
    ? <LinearGradient colors={gradientColors ?? gradients.primary} style={ui.gradientCard}>{children}</LinearGradient>
    : children;
  if (onPress || variant === 'interactive') {
    return <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...(props.accessibilityState ?? {}) }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && !disabled && ui.pressed]}
    >{content}</Pressable>;
  }
  return <View {...props} style={cardStyle}>{content}</View>;
}

export function AppDivider({ darkMode, style, orientation = 'horizontal' }: ThemeProps & { style?: StyleProp<ViewStyle>; orientation?: 'horizontal' | 'vertical' }) {
  const p = getThemeColors(resolveDarkMode(darkMode));
  return <View accessible={false} style={[orientation === 'horizontal' ? ui.divider : ui.verticalDivider, { backgroundColor: p.divider }, style]} />;
}

export function AppSectionTitle({ children, darkMode, style, tone = 'primary', ...props }: ThemeProps & { children: React.ReactNode; style?: StyleProp<TextStyle>; tone?: TextTone } & Omit<AppTextProps, 'children' | 'variant' | 'darkMode' | 'style' | 'tone'>) {
  return <AppText {...props} variant="sectionTitle" tone={tone} darkMode={darkMode} style={[ui.sectionTitle, style]}>{children}</AppText>;
}

export type AppSectionProps = ThemeProps & {
  title: string; description?: string; icon?: CampusIconName; actionLabel?: string; onAction?: () => void;
  children?: React.ReactNode; style?: StyleProp<ViewStyle>; descriptionNumberOfLines?: number;
};
export function AppSectionHeader({ title, description, icon, actionLabel, onAction, darkMode, descriptionNumberOfLines = 2 }: Omit<AppSectionProps, 'children' | 'style'>) {
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  return <View style={ui.sectionHeader}>
    {icon ? <View style={[ui.sectionIcon, { backgroundColor: p.primarySoft }]}><CampusIcon name={icon} size={iconSizes.lg} color={p.primary} /></View> : null}
    <View style={ui.sectionCopy}>
      <AppSectionTitle accessibilityRole="header" darkMode={dark} style={ui.sectionTitleFlush}>{title}</AppSectionTitle>
      {description ? <AppText variant="caption" tone="secondary" darkMode={dark} numberOfLines={descriptionNumberOfLines} style={ui.sectionDescription}>{description}</AppText> : null}
    </View>
    {actionLabel && onAction ? <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8} style={({ pressed }) => [ui.sectionAction, pressed && ui.pressed]}><AppText variant="link" color={p.primary} darkMode={dark}>{actionLabel}</AppText></Pressable> : null}
  </View>;
}
export function AppSection({ title, description, icon, actionLabel, onAction, children, darkMode, style, descriptionNumberOfLines }: AppSectionProps) {
  return <View style={style}>
    <AppSectionHeader title={title} description={description} icon={icon} actionLabel={actionLabel} onAction={onAction} darkMode={darkMode} descriptionNumberOfLines={descriptionNumberOfLines} />
    {children}
  </View>;
}

export type AppBadgeProps = ThemeProps & {
  children: React.ReactNode; tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; variant?: 'subtle' | 'solid'; compact?: boolean;
  style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
};
export function AppBadge({ children, tone = 'info', variant = 'subtle', compact = false, darkMode, style, accessibilityLabel }: AppBadgeProps) {
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const fg = variant === 'solid' ? p.onPrimary : tone === 'neutral' ? p.textSecondary : p[tone];
  const bg = variant === 'solid' ? (tone === 'neutral' ? p.textSecondary : p[tone]) : tone === 'neutral' ? p.surfaceMuted : p[`${tone}Soft` as 'successSoft' | 'warningSoft' | 'dangerSoft' | 'infoSoft'];
  return <View accessible accessibilityRole="text" accessibilityLabel={accessibilityLabel} style={[ui.badge, compact && ui.compactBadge, { backgroundColor: bg, borderColor: tone === 'neutral' ? p.border : 'transparent' }, style]}>
    <AppText variant="badge" color={fg} style={compact && ui.compactBadgeText}>{children}</AppText>
  </View>;
}

export type AppAvatarProps = ThemeProps & {
  uri?: string | null; source?: ImageSourcePropType; size?: number; icon?: CampusIconName;
  name?: string; fallback?: 'icon' | 'initials'; style?: StyleProp<ViewStyle>; accessibilityLabel?: string; iconColor?: string; backgroundColor?: string;
};
export function AppAvatar({ uri, source, size = 44, icon = 'profile', name, fallback = 'icon', darkMode, style, accessibilityLabel, iconColor, backgroundColor }: AppAvatarProps) {
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [uri, source]);
  const imageSource = source ?? (uri ? { uri } : undefined);
  const initials = name?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase();
  const showImage = Boolean(imageSource && !imageFailed);
  return <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel ?? name} style={[ui.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: backgroundColor ?? p.primarySoft }, style]}>
    {showImage ? <Image source={imageSource!} onError={() => setImageFailed(true)} resizeMode="cover" style={{ width: size, height: size, borderRadius: size / 2 }} /> : fallback === 'initials' && initials
      ? <AppText variant="bodyMedium" color={p.primary} style={ui.avatarInitials}>{initials}</AppText>
      : <CampusIcon name={icon} size={Math.round(size * 0.48)} color={iconColor ?? p.primary} />}
  </View>;
}

export type AppListItemProps = ThemeProps & {
  title: string; subtitle?: string; icon?: CampusIconName; avatar?: React.ReactNode;
  onPress?: () => void; action?: () => void; actionLabel?: string;
  destructive?: boolean; disabled?: boolean; selected?: boolean; badge?: React.ReactNode;
  value?: React.ReactNode; trailing?: React.ReactNode; showChevron?: boolean;
  iconColor?: string; iconBackgroundColor?: string; iconSize?: number;
  minHeight?: number; accessibilityLabel?: string; accessibilityState?: AccessibilityState;
  style?: StyleProp<ViewStyle>; contentStyle?: StyleProp<ViewStyle>;
};

export function AppListItem({ title, subtitle, icon, avatar, onPress, action, actionLabel, destructive = false, disabled = false, selected, badge, value, trailing, showChevron, iconColor, iconBackgroundColor, iconSize = 40, minHeight = 56, accessibilityLabel, accessibilityState, style, contentStyle, darkMode }: AppListItemProps) {
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const fg = iconColor ?? (destructive ? p.danger : p.primary);
  const iconBg = iconBackgroundColor ?? (destructive ? p.dangerSoft : p.primarySoft);
  const hasAction = Boolean(onPress);
  const content = <>
    {avatar ?? (icon ? <View style={[ui.listIcon, { width: iconSize, height: iconSize, borderRadius: Math.min(radii.md, iconSize / 3), backgroundColor: iconBg }]}><CampusIcon name={icon} size={Math.round(iconSize * 0.5)} color={fg} /></View> : null)}
    <View style={ui.listCopy}>
      <View style={ui.listTitleRow}><AppText variant="cardTitle" color={destructive ? p.danger : p.textPrimary} numberOfLines={2}>{title}</AppText>{badge}</View>
      {subtitle ? <AppText variant="caption" tone="secondary" darkMode={dark} style={ui.subtitle}>{subtitle}</AppText> : null}
    </View>
    {value !== undefined ? value : null}
    {trailing ?? (action && actionLabel ? <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} disabled={disabled} onPress={action} hitSlop={8} style={({ pressed }) => [ui.trailingAction, pressed && ui.pressed]}><AppText variant="label" color={destructive ? p.danger : p.primary} darkMode={dark}>{actionLabel}</AppText></Pressable> : null)}
    {(showChevron ?? hasAction) ? <CampusIcon name="chevron" size={iconSizes.md} color={p.textSecondary} /> : null}
  </>;
  const rowStyle = [ui.listItem, { minHeight, opacity: disabled ? 0.55 : 1 }, contentStyle, style];
  if (!hasAction) return <View accessible={false} style={rowStyle}>{content}</View>;
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel ?? title}
    accessibilityState={{ disabled, selected, ...accessibilityState }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [rowStyle, pressed && ui.pressed]}
  >{content}</Pressable>;
}

export type MenuItemProps = Omit<AppListItemProps, 'iconSize' | 'minHeight' | 'contentStyle' | 'style' | 'iconColor' | 'iconBackgroundColor'> & { separator?: boolean };

/** A Menu row with shared dimensions, spacing, separators and pressed feedback. */
export function MenuItem({ separator = true, ...props }: MenuItemProps) {
  const p = getThemeColors(resolveDarkMode(props.darkMode));
  return <AppListItem
    {...props}
    iconColor={props.destructive ? p.dangerIcon : p.primary}
    iconBackgroundColor={props.destructive ? p.dangerIconSoft : p.primarySoft}
    iconSize={controlHeights.compact}
    minHeight={controlHeights.buttonLarge}
    contentStyle={[ui.menuItemRow, { borderBottomColor: p.borderSubtle }, !separator && ui.menuItemLast]}
  />;
}

export type MenuSectionProps = ThemeProps & { title: string; children: React.ReactNode; style?: StyleProp<ViewStyle> };

/** Every Menu group shares one heading, card surface, border, radius and spacing. */
export function MenuSection({ title, children, darkMode, style }: MenuSectionProps) {
  return <View style={[ui.menuSection, style]}>
    <AppSectionTitle accessibilityRole="header" darkMode={darkMode} style={ui.menuSectionTitle}>{title}</AppSectionTitle>
    <AppCard darkMode={darkMode} padding="none" style={ui.menuSectionCard}>{children}</AppCard>
  </View>;
}

type ButtonSize = 'small' | 'medium' | 'large';
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type AppButtonProps = ThemeProps & {
  label?: string; title?: string; onPress: () => void; variant?: ButtonVariant; size?: ButtonSize;
  disabled?: boolean; loading?: boolean; leftIcon?: CampusIconName; rightIcon?: CampusIconName; icon?: CampusIconName;
  fullWidth?: boolean; accessibilityLabel?: string; style?: StyleProp<ViewStyle>; labelStyle?: StyleProp<TextStyle>;
  gradientColors?: readonly [string, string, ...string[]]; gradientStyle?: StyleProp<ViewStyle>; reduceMotion?: boolean;
} & Pick<ViewProps, 'accessibilityHint' | 'testID'>;
export function AppButton({ label, title, onPress, variant = 'primary', size = 'medium', disabled = false, loading = false, darkMode, leftIcon, rightIcon, icon, fullWidth = false, accessibilityLabel, style, labelStyle, gradientColors, gradientStyle, reduceMotion = false, ...accessibilityProps }: AppButtonProps) {
  const systemReduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion || systemReduceMotion;
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const text = label ?? title ?? '';
  const isDisabled = disabled || loading;
  const isPrimary = variant === 'primary';
  const bg = variant === 'danger' ? p.danger : variant === 'secondary' ? p.primarySoft : variant === 'outline' || variant === 'ghost' ? 'transparent' : p.primary;
  const fg = variant === 'primary' ? p.onBrand : variant === 'danger' ? p.onPrimary : p.primary;
  const minHeight = size === 'small' ? controlHeights.compact : size === 'large' ? controlHeights.buttonLarge : controlHeights.button;
  const inner = <>
    {loading ? <ActivityIndicator size="small" color={fg} /> : leftIcon ?? icon ? <CampusIcon name={leftIcon ?? icon!} size={iconSizes.md} color={fg} /> : null}
    <AppText variant="button" color={fg} style={[ui.buttonLabel, labelStyle]} numberOfLines={2}>{text}</AppText>
    {!loading && rightIcon ? <CampusIcon name={rightIcon} size={iconSizes.md} color={fg} /> : null}
  </>;
  return <Pressable
    {...accessibilityProps}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel ?? text}
    accessibilityState={{ disabled: isDisabled, busy: loading }}
    disabled={isDisabled}
    onPress={onPress}
    style={({ pressed }) => [
      ui.button, { minHeight, backgroundColor: bg, borderColor: variant === 'outline' ? p.controlBorder : bg },
      variant === 'outline' && ui.outlineButton, variant === 'ghost' && ui.ghostButton,
      isPrimary && ui.primaryButton, isDisabled && { opacity: 0.56 }, fullWidth && ui.fullWidth,
      pressed && !isDisabled && (shouldReduceMotion ? ui.pressedNoMotion : ui.pressed), style,
    ]}
  >{isPrimary ? <LinearGradient colors={gradientColors ?? gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[ui.buttonGradient, { minHeight }, gradientStyle]}>{inner}</LinearGradient> : inner}</Pressable>;
}

type IconButtonSize = 'small' | 'medium' | 'large';
export type AppIconButtonProps = ThemeProps & {
  icon: CampusIconName; label: string; onPress: () => void; variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: IconButtonSize; disabled?: boolean; color?: string; style?: StyleProp<ViewStyle>; reduceMotion?: boolean;
};
export function AppIconButton({ icon, label, onPress, variant = 'default', size = 'medium', disabled = false, darkMode, color, style, reduceMotion = false }: AppIconButtonProps) {
  const systemReduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion || systemReduceMotion;
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const dims = size === 'small' ? 36 : size === 'large' ? 52 : controlHeights.standard;
  const fg = color ?? (variant === 'danger' ? p.danger : variant === 'primary' ? p.onPrimary : p.primary);
  const bg = variant === 'primary' ? p.primary : variant === 'danger' ? p.dangerSoft : variant === 'ghost' ? 'transparent' : p.surface;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [ui.iconButton, { width: dims, height: dims, borderRadius: Math.min(radii.md, dims / 3), backgroundColor: bg, borderColor: variant === 'ghost' ? 'transparent' : p.controlBorder, opacity: disabled ? 0.5 : 1 }, pressed && !disabled && (shouldReduceMotion ? ui.pressedNoMotion : ui.pressed), style]}>
    <CampusIcon name={icon} size={size === 'small' ? iconSizes.md : size === 'large' ? iconSizes.xl : iconSizes.lg} color={fg} />
  </Pressable>;
}

export type AppInputProps = ThemeProps & Omit<React.ComponentProps<typeof TextInput>, 'value' | 'onChangeText' | 'placeholder' | 'style'> & {
  label?: string; value: string; onChangeText: (value: string) => void; placeholder?: string;
  icon?: CampusIconName; labelIcon?: CampusIconName; leftAccessory?: React.ReactNode; rightAccessory?: React.ReactNode;
  error?: string; helperText?: string; required?: boolean; readOnly?: boolean; disabled?: boolean;
  focused?: boolean; onFocus?: () => void; onBlur?: () => void;
  style?: StyleProp<ViewStyle>; inputStyle?: StyleProp<TextStyle>; fieldStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>; errorStyle?: StyleProp<TextStyle>; focusColor?: string;
  inputRef?: React.Ref<TextInput>;
};

/** Labeled and unlabeled controlled input primitive; native autofill and security props pass through. */
export function AppInput({ label, value, onChangeText, placeholder, darkMode, icon, labelIcon, leftAccessory, rightAccessory, error, helperText, required = false, readOnly = false, disabled = false, focused: focusedProp, onFocus, onBlur, style, inputStyle, fieldStyle, labelStyle, errorStyle, focusColor, inputRef, ...inputProps }: AppInputProps) {
  const language = useLanguage();
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const [focusedLocal, setFocusedLocal] = useState(false);
  const focused = focusedProp ?? focusedLocal;
  const editable = inputProps.editable !== false && !readOnly && !disabled;
  return <View style={[ui.inputGroup, style]}>
    {label ? <View style={ui.inputLabelRow}>
      {labelIcon ? <CampusIcon name={labelIcon} size={iconSizes.sm} color={focused ? (focusColor ?? p.primary) : p.textSecondary} /> : null}
      <AppText variant="formLabel" darkMode={dark} style={[ui.inputLabel, labelStyle]}>{label}{required ? <AppText variant="formLabel" color={p.danger}> *</AppText> : null}</AppText>
    </View> : null}
    <View style={[ui.inputRow, { backgroundColor: p.inputBackground, borderColor: error ? p.danger : focused ? (focusColor ?? p.primary) : p.controlBorder, opacity: disabled ? 0.58 : 1 }, focused && !error && ui.inputFocused, fieldStyle]}>
      {leftAccessory ?? (icon ? <CampusIcon name={icon} size={iconSizes.md} color={focused ? (focusColor ?? p.primary) : p.textSecondary} /> : null)}
      <TextInput
        ref={inputRef}
        {...inputProps}
        accessibilityLabel={inputProps.accessibilityLabel ?? label}
        editable={editable}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={p.placeholder}
        onFocus={() => { setFocusedLocal(true); onFocus?.(); }}
        onBlur={() => { setFocusedLocal(false); onBlur?.(); }}
        style={[ui.input, { color: p.textPrimary, fontFamily: fontFamilyForWeight(typography.weight.regular, language) }, inputStyle]}
      />
      {rightAccessory}
    </View>
    {error ? <AppText accessibilityRole="alert" variant="error" tone="danger" darkMode={dark} style={[ui.inputMessage, errorStyle]}>{error}</AppText>
      : helperText ? <AppText variant="caption" tone="secondary" darkMode={dark} style={[ui.inputMessage, errorStyle]}>{helperText}</AppText> : null}
  </View>;
}

export type AppPasswordInputProps = Omit<AppInputProps, 'secureTextEntry' | 'rightAccessory'> & {
  visibleLabel: string; hiddenLabel: string;
};
export function AppPasswordInput({ label, value, onChangeText, placeholder, darkMode, visibleLabel, hiddenLabel, ...props }: AppPasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  return <AppInput
    {...props}
    label={label}
    value={value}
    onChangeText={onChangeText}
    placeholder={placeholder}
    darkMode={dark}
    secureTextEntry={!visible}
    rightAccessory={<AppIconButton
      icon={visible ? 'eyeOff' : 'eye'}
      label={visible ? visibleLabel : hiddenLabel}
      onPress={() => setVisible(current => !current)}
      variant="ghost"
      size="medium"
      darkMode={dark}
      color={p.textSecondary}
      style={ui.passwordToggle}
    />}
  />;
}

export type AppSearchInputProps = ThemeProps & {
  value: string; onChangeText: (value: string) => void; placeholder?: string;
  accessibilityLabel: string; clearLabel: string; style?: StyleProp<ViewStyle>; inputStyle?: StyleProp<TextStyle>;
  iconColor?: string; placeholderTextColor?: string; focusColor?: string; onSubmitEditing?: () => void;
} & Omit<React.ComponentProps<typeof TextInput>, 'value' | 'onChangeText' | 'placeholder' | 'style' | 'accessibilityLabel' | 'onSubmitEditing'>;
export function AppSearchInput({ value, onChangeText, placeholder, accessibilityLabel, clearLabel, darkMode, style, inputStyle, iconColor, placeholderTextColor, focusColor, onSubmitEditing, ...props }: AppSearchInputProps) {
  const language = useLanguage();
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const [focused, setFocused] = useState(false);
  return <View style={[ui.searchInput, { backgroundColor: p.surface, borderColor: focused ? (focusColor ?? p.primary) : p.controlBorder }, style]}>
    <CampusIcon name="search" size={iconSizes.lg} color={iconColor ?? p.textSecondary} />
    <TextInput {...props} accessibilityLabel={accessibilityLabel} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={placeholderTextColor ?? p.placeholder} onSubmitEditing={onSubmitEditing} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[ui.searchText, { color: p.textPrimary, fontFamily: fontFamilyForWeight(typography.weight.regular, language) }, inputStyle]} />
    {value.length > 0 ? <AppIconButton icon="close" label={clearLabel} onPress={() => onChangeText('')} size="small" variant="ghost" darkMode={dark} color={p.textSecondary} style={ui.searchClear} /> : null}
  </View>;
}

export type AppTabItem<Key extends string = string> = { key: Key; label: string; accessibilityLabel?: string };
export type AppTabsProps<Key extends string = string> = ThemeProps & {
  items: readonly AppTabItem<Key>[]; value: Key; onChange: (value: Key) => void; disabled?: boolean; reduceMotion?: boolean;
  style?: StyleProp<ViewStyle>; buttonStyle?: StyleProp<ViewStyle>; labelStyle?: StyleProp<TextStyle>; activeLabelStyle?: StyleProp<TextStyle>; indicatorStyle?: StyleProp<ViewStyle>; indicatorInset?: number;
};
export function AppTabs<Key extends string>({ items, value, onChange, darkMode, disabled = false, reduceMotion = false, style, buttonStyle, labelStyle, activeLabelStyle, indicatorStyle, indicatorInset = spacing.xxs }: AppTabsProps<Key>) {
  const systemReduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion || systemReduceMotion;
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const selectedIndex = Math.max(0, items.findIndex(item => item.key === value));
  const [containerWidth, setContainerWidth] = useState(0);
  const progress = useRef(new Animated.Value(selectedIndex)).current;
  const inset = indicatorInset;
  useEffect(() => {
    if (shouldReduceMotion) { progress.setValue(selectedIndex); return; }
    const animation = Animated.timing(progress, { toValue: selectedIndex, duration: animations.transition, easing: Easing.out(Easing.cubic), useNativeDriver: true, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [progress, shouldReduceMotion, selectedIndex]);
  const tabWidth = Math.max(0, (containerWidth - inset * 2) / Math.max(items.length, 1));
  const indicatorX = progress.interpolate({ inputRange: [0, Math.max(1, items.length - 1)], outputRange: [0, tabWidth * Math.max(0, items.length - 1)] });
  return <View onLayout={event => setContainerWidth(event.nativeEvent.layout.width)} accessibilityRole="tablist" style={[ui.tabs, { backgroundColor: p.surfaceMuted, borderColor: p.controlBorder }, style]}>
    {indicatorStyle ? <Animated.View pointerEvents="none" style={[ui.tabsIndicator, { width: tabWidth, left: inset, transform: [{ translateX: indicatorX }], backgroundColor: p.surface, borderColor: p.controlBorder }, indicatorStyle]} /> : null}
    {items.map(item => {
      const selected = item.key === value;
      return <Pressable key={item.key} accessibilityRole="tab" accessibilityLabel={item.accessibilityLabel ?? item.label} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={() => onChange(item.key)} style={({ pressed }) => [ui.tab, selected && !indicatorStyle && { backgroundColor: p.surface, borderColor: p.controlBorder }, selected && !shouldReduceMotion && !indicatorStyle && ui.tabActive, buttonStyle, pressed && (shouldReduceMotion ? ui.pressedNoMotion : ui.pressed)]}>
        <AppText variant="label" color={selected ? p.primary : p.textSecondary} darkMode={dark} style={[ui.tabLabel, selected && ui.tabLabelActive, labelStyle, selected && activeLabelStyle]}>{item.label}</AppText>
      </Pressable>;
    })}
    {indicatorStyle ? <View pointerEvents="none" style={[ui.tabsIndicator, { width: `${100 / Math.max(items.length, 1)}%`, left: `${(100 / Math.max(items.length, 1)) * selectedIndex}%`, backgroundColor: p.primary }, indicatorStyle]} /> : null}
  </View>;
}

export type AppChipProps = ThemeProps & {
  label: string; selected?: boolean; icon?: CampusIconName; onPress?: () => void; disabled?: boolean;
  style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
};
export function AppChip({ label, selected = false, icon, onPress, disabled = false, darkMode, style, accessibilityLabel }: AppChipProps) {
  const reduceMotion = useReducedMotion();
  const dark = resolveDarkMode(darkMode);
  const p = getThemeColors(dark);
  const content = <>
    {icon ? <CampusIcon name={icon} size={iconSizes.sm} color={selected ? p.onPrimary : p.primary} /> : null}
    <AppText variant="label" color={selected ? p.onPrimary : p.textSecondary} darkMode={dark} numberOfLines={1}>{label}</AppText>
  </>;
  const chipStyle = [ui.chip, { backgroundColor: selected ? p.primary : p.surface, borderColor: selected ? p.primary : p.controlBorder, opacity: disabled ? 0.55 : 1 }, style];
  if (!onPress) return <View accessibilityRole="text" style={chipStyle}>{content}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [chipStyle, pressed && !disabled && (reduceMotion ? ui.pressedNoMotion : ui.pressed)]}>{content}</Pressable>;
}

const ui = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radii.card, overflow: 'hidden' }, outlinedCard: { borderWidth: 1 },
  interactiveCard: { ...shadows.subtle }, gradientCard: { padding: spacing.card, borderRadius: radii.card, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, width: '100%' }, verticalDivider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  sectionTitle: { fontWeight: typography.weight.semibold }, sectionTitleFlush: { marginBottom: 0 },
  menuSection: { marginBottom: spacing.xl }, menuSectionTitle: { marginBottom: spacing.sm }, menuSectionCard: { overflow: 'hidden' },
  menuItemRow: { minHeight: controlHeights.buttonLarge, borderBottomWidth: 1, paddingHorizontal: spacing.sm }, menuItemLast: { borderBottomWidth: 0 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }, sectionIcon: { width: 36, height: 36, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' }, sectionCopy: { flex: 1, minWidth: 0 }, sectionDescription: { marginTop: 2 }, sectionAction: { minHeight: controlHeights.standard, justifyContent: 'center', paddingHorizontal: spacing.xs },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: radii.full, paddingHorizontal: spacing.xs, paddingVertical: spacing.xxs }, compactBadge: { minWidth: 22, height: 22, paddingHorizontal: 5, paddingVertical: 0, alignItems: 'center', justifyContent: 'center' }, compactBadgeText: { fontSize: 10, lineHeight: 12, fontWeight: typography.weight.semibold },
  avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, avatarInitials: { fontWeight: typography.weight.semibold },
  listItem: { minHeight: controlHeights.buttonLarge, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  listIcon: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, listCopy: { flex: 1, minWidth: 0 }, listTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs }, subtitle: { marginTop: 2 },
  trailingAction: { minHeight: controlHeights.standard, justifyContent: 'center', paddingHorizontal: spacing.xs },
  button: { minHeight: controlHeights.button, borderRadius: radii.button, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.xs, paddingHorizontal: spacing.lg, overflow: 'hidden' },
  primaryButton: { borderWidth: 0, paddingHorizontal: 0 }, buttonGradient: { width: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.xs, paddingHorizontal: spacing.lg },
  outlineButton: { borderWidth: 1 }, ghostButton: { borderColor: 'transparent' }, fullWidth: { alignSelf: 'stretch' }, buttonLabel: { textAlign: 'center', fontWeight: typography.weight.bold, flexShrink: 1 },
  iconButton: { minWidth: 36, minHeight: 36, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }, passwordToggle: { borderWidth: 0, marginRight: -spacing.xs },
  pressed: { opacity: 0.84, transform: [{ scale: 0.98 }] },
  pressedNoMotion: { opacity: 0.9 },
  inputGroup: { gap: spacing.xs }, inputLabelRow: { minHeight: 20, flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }, inputLabel: { fontWeight: typography.weight.semibold },
  inputRow: { minHeight: controlHeights.input, borderWidth: 1, borderRadius: radii.control, flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md },
  inputFocused: { borderWidth: 1.5 }, input: { flex: 1, minWidth: 0, minHeight: controlHeights.standard, fontSize: typography.size.body, lineHeight: typography.lineHeight.body, fontFamily: typography.family, paddingVertical: spacing.xs }, inputMessage: { marginTop: spacing.xxs },
  searchInput: { minHeight: controlHeights.input, borderWidth: 1, borderRadius: radii.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md }, searchText: { flex: 1, minWidth: 0, minHeight: controlHeights.input, fontSize: typography.size.body, fontFamily: typography.family, paddingVertical: spacing.xs }, searchClear: { width: 36, height: 36, minWidth: 36, minHeight: 36 },
  tabs: { minHeight: controlHeights.button, borderWidth: 1, borderRadius: radii.lg, padding: spacing.xxs, flexDirection: 'row', position: 'relative', overflow: 'hidden' }, tab: { flex: 1, minHeight: controlHeights.standard, borderWidth: 1, borderColor: 'transparent', borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', zIndex: 1, paddingHorizontal: spacing.xs }, tabActive: shadows.subtle, tabLabel: { textAlign: 'center' }, tabLabelActive: { fontWeight: typography.weight.semibold }, tabsIndicator: { position: 'absolute', top: spacing.xxs, bottom: spacing.xxs, borderRadius: radii.md, opacity: 0.12 },
  chip: { minHeight: controlHeights.compact, alignSelf: 'flex-start', borderWidth: 1, borderRadius: radii.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xxs, paddingHorizontal: spacing.md },
});
