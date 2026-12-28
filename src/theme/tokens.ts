import { Platform } from 'react-native';

export const colors = {
  light: {
    primary: '#047857', primaryDark: '#065F46', primarySoft: '#E7F5EF', accent: '#10B981',
    background: '#F8FAFC', surface: '#FFFFFF', surfaceElevated: '#FFFFFF', surfaceMuted: '#F1F5F9',
    textPrimary: '#0F172A', textSecondary: '#475569', textMuted: '#475569',
    border: '#E2E8F0', controlBorder: '#718096', borderSubtle: '#EDF1F6', borderStrong: '#CBD5E1', divider: '#EDF1F6',
    success: '#18794E', successSoft: '#E6F5EE', warning: '#A45D00', warningSoft: '#FFF4D8',
    danger: '#C81E32', dangerSoft: '#FFF0F1', dangerIcon: '#DC2626', dangerIconSoft: '#FEE2E2', dangerBorder: '#F4D7D7', successBorder: '#CDEBDD', info: '#2563EB', infoSoft: '#EFF6FF',
    disabled: '#94A3B8', overlay: 'rgba(11,25,48,0.48)', onPrimary: '#FFFFFF', onDanger: '#FFFFFF', onBrand: '#FFFFFF',
    inputBackground: '#F8FAFC', placeholder: '#64748B', skeletonBase: '#E7EEF7', skeletonHighlight: '#F8FBFF',
  },
  dark: {
    primary: '#34D399', primaryDark: '#065F46', primarySoft: '#153D32', accent: '#34D399',
    background: '#101827', surface: '#1B2638', surfaceElevated: '#223247', surfaceMuted: '#152033',
    textPrimary: '#F1F5F9', textSecondary: '#CBD5E1', textMuted: '#CBD5E1',
    border: '#334155', controlBorder: '#64748B', borderSubtle: '#273548', borderStrong: '#465D77', divider: '#334155',
    success: '#6EE7B7', successSoft: '#15372F', warning: '#FBBF24', warningSoft: '#44351F',
    danger: '#F87171', dangerSoft: '#44272F', dangerIcon: '#F87171', dangerIconSoft: '#45262D', dangerBorder: '#70414A', successBorder: '#285B4B', info: '#60A5FA', infoSoft: '#17345C',
    disabled: '#61748C', overlay: 'rgba(2,8,20,0.66)', onPrimary: '#052E22', onDanger: '#450A0A', onBrand: '#FFFFFF',
    inputBackground: '#152033', placeholder: '#94A3B8', skeletonBase: '#26364C', skeletonHighlight: '#384C66',
  },
} as const;

export type ThemeColorTokens = typeof colors.light;
export const getThemeColors = (darkMode: boolean): ThemeColorTokens | typeof colors.dark => darkMode ? colors.dark : colors.light;

/** Semantic feature accents: stable pastel hues in Light and subdued surfaces in Dark. */
export const featureColors = {
  home: { light: { foreground: '#047857', background: '#E7F5EF' }, dark: { foreground: '#6EE7B7', background: '#153D32' } },
  timetable: { light: { foreground: '#1264D8', background: '#EFF6FF' }, dark: { foreground: '#75AFFF', background: '#1A3049' } },
  grades: { light: { foreground: '#E23D52', background: '#FFF0F1' }, dark: { foreground: '#FF8795', background: '#452A34' } },
  attendance: { light: { foreground: '#168A58', background: '#E8F8EF' }, dark: { foreground: '#5CDB9E', background: '#1D3A30' } },
  students: { light: { foreground: colors.light.primary, background: colors.light.primarySoft }, dark: { foreground: colors.dark.primary, background: colors.dark.primarySoft } },
  finance: { light: { foreground: '#C26A0B', background: '#FFF4E8' }, dark: { foreground: '#FFB35B', background: '#45372A' } },
  transport: { light: { foreground: '#1479C9', background: '#E9F6FF' }, dark: { foreground: '#69B6F2', background: '#1F394B' } },
  messages: { light: { foreground: '#3C63D8', background: '#EDF2FF' }, dark: { foreground: '#91A8FF', background: '#17345C' } },
  school: { light: { foreground: '#087EA4', background: '#E7F8FC' }, dark: { foreground: '#59CDE1', background: '#1D3A43' } },
  profile: { light: { foreground: '#375889', background: '#EDF3FA' }, dark: { foreground: '#AFC8EE', background: '#293647' } },
} as const;
export type FeatureColorKey = keyof typeof featureColors;
export function getFeatureColors(feature: FeatureColorKey, darkMode: boolean) {
  return featureColors[feature][darkMode ? 'dark' : 'light'];
}

/** Compatibility aliases used by legacy screen styles; new components should use semantic colors. */
export const C = {
  green: colors.light.primary, blue: colors.light.primary, blueDark: colors.light.primaryDark,
  navActive: colors.light.primarySoft, navActiveDark: colors.dark.primarySoft, navSelectedDark: colors.dark.primary,
  navInactive: colors.light.textSecondary, navDarkIcon: colors.dark.textSecondary, navBorder: colors.light.border,
  dark: colors.light.textPrimary, text: colors.light.textPrimary, muted: colors.light.textSecondary,
  border: colors.light.border, canvas: colors.light.background, white: colors.light.surface,
  softGreen: colors.light.successSoft, danger: colors.light.danger,
};

// Shared geometry keeps the menu, screens, and navigation visually aligned.
export const spacing = { none: 0, xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 40, page: 16, card: 16, cardGap: 12, section: 24, sectionCompact: 16, item: 12, compact: 8, micro: 4, comfortable: 20, large: 24, xlarge: 32, formFieldGap: 16 } as const;
export const radii = { xs: 6, sm: 8, md: 12, lg: 16, button: 17, xl: 20, xxl: 24, full: 999, card: 20, control: 14, navTop: 26 } as const;
export const iconSizes = { xs: 14, sm: 16, md: 18, lg: 20, xl: 24, xxl: 28 } as const;
export const avatarSizes = { sm: 32, md: 40, lg: 48, xl: 56, xxl: 64 } as const;
export const controlHeights = { compact: 40, standard: 44, input: 52, inputComfortable: 56, button: 56, buttonLarge: 56 } as const;
export const borderWidths = { hairline: 0.5, regular: 1, focus: 1.5 } as const;

export const breakpoints = { compact: 360, small: 390, standard: 430, tablet: 600, contentMax: 760 } as const;

export function responsiveMetrics(width: number, height: number) {
  const tablet = width >= breakpoints.tablet;
  const compact = width < breakpoints.compact;
  const size = compact ? 'compact' : width < breakpoints.small ? 'small' : width < breakpoints.standard ? 'standard' : width < breakpoints.tablet ? 'large' : 'tablet';
  return {
    size,
    compact,
    tablet,
    landscape: width > height,
    pageGutter: tablet ? 24 : 16,
    cardPadding: compact ? 12 : tablet ? 20 : 16,
    sectionGap: compact ? spacing.sectionCompact : tablet ? 28 : spacing.section,
    contentMaxWidth: tablet ? breakpoints.contentMax : undefined,
    iconScale: compact ? 0.94 : tablet ? 1.08 : 1,
    typeScale: compact ? 0.94 : width < breakpoints.small ? 0.97 : tablet ? 1.06 : 1,
  } as const;
}

export function responsiveFontSize(base: number, width: number) {
  if (base < 10) return base;
  const compact = width < breakpoints.compact;
  const standard = width < breakpoints.standard;
  const large = width >= breakpoints.standard;
  if (base >= 25) return compact ? 23 : standard ? 26 : 28;
  if (base >= 17) return compact ? 17 : standard ? 18 : 20;
  if (base >= 14) return compact ? 14 : standard ? 15 : 16;
  if (base >= 13) return compact ? 13 : standard ? 14 : 15;
  if (base >= 12) return compact ? 12 : standard ? 13 : 14;
  return large ? 13 : standard ? 12 : 11;
}

export function responsiveIconSize(base: number, width: number) {
  const { iconScale } = responsiveMetrics(width, 1);
  return Math.max(14, Math.round(base * iconScale));
}

export const gradients = { primary: ['#047857', '#065F46', '#064E3B'], primaryLight: ['#FFFFFF', '#ECFDF5', '#D1FAE5'], skeletonLight: ['#E7EEF7', '#F8FBFF', '#E7EEF7'], skeletonDark: ['#26364C', '#384C66', '#26364C'] } as const;
export const brandGradient = gradients.primary;
export const brandGradientLight = gradients.primaryLight;

// Inter is bundled locally so Android and iOS use the same real font faces.
export const fontFamilies = {
  regular: 'Inter_400Regular', medium: 'Inter_500Medium', semibold: 'Inter_600SemiBold', bold: 'Inter_700Bold',
  arabicRegular: 'NotoSansArabic_400Regular', arabicMedium: 'NotoSansArabic_500Medium', arabicSemibold: 'NotoSansArabic_600SemiBold', arabicBold: 'NotoSansArabic_700Bold',
} as const;
export function normalizeFontWeight(weight?: string | number) {
  const value = String(weight ?? '400');
  if (value === '500') return '500';
  if (value === '600') return '600';
  if (value === '700' || value === '800' || value === '900' || value === 'bold') return '700';
  return '400';
}
export function fontFamilyForWeight(weight?: string | number, language?: string) {
  const normalized = normalizeFontWeight(weight);
  if (language === 'ar') return normalized === '500' ? fontFamilies.arabicMedium : normalized === '600' ? fontFamilies.arabicSemibold : normalized === '700' ? fontFamilies.arabicBold : fontFamilies.arabicRegular;
  return normalized === '500' ? fontFamilies.medium : normalized === '600' ? fontFamilies.semibold : normalized === '700' ? fontFamilies.bold : fontFamilies.regular;
}

export const typography = {
  family: fontFamilies.regular,
  families: fontFamilies,
  size: { badge: 12, caption: 12, bodySmall: 12, error: 12, status: 12, label: 13, formLabel: 13, subtitle: 13, link: 13, tileLabel: 13, body: 14, bodyMedium: 14, bodyLarge: 15, card: 15, cardTitle: 16, section: 18, sectionTitle: 18, pageTitle: 24, screenTitle: 24, title: 26, display: 28, amount: 18, amountSecondary: 19, navigation: 12, navigationLabel: 12, footer: 12, button: 15 },
  lineHeight: { compact: 16, body: 20, comfortable: 24, title: 32, display: 34 },
  letterSpacing: { tight: -0.4, normal: 0, wide: 0.4 },
  weight: { regular: '400', medium: '500', semibold: '600', bold: '700' } as const,
  variants: {
    display: { fontSize: 28, lineHeight: 34, fontWeight: '700' }, pageTitle: { fontSize: 24, lineHeight: 32, fontWeight: '600' }, screenTitle: { fontSize: 24, lineHeight: 32, fontWeight: '600' },
    sectionTitle: { fontSize: 18, lineHeight: 24, fontWeight: '600' }, cardTitle: { fontSize: 16, lineHeight: 22, fontWeight: '500' },
    body: { fontSize: 14, lineHeight: 20, fontWeight: '400' }, bodyStrong: { fontSize: 14, lineHeight: 20, fontWeight: '600' }, bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
    subtitle: { fontSize: 13, lineHeight: 18, fontWeight: '400' }, tileLabel: { fontSize: 13, lineHeight: 18, fontWeight: '500' }, caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' }, error: { fontSize: 12, lineHeight: 17, fontWeight: '500' }, status: { fontSize: 12, lineHeight: 16, fontWeight: '500' }, formLabel: { fontSize: 13, lineHeight: 18, fontWeight: '600' }, button: { fontSize: 15, lineHeight: 20, fontWeight: '700' }, link: { fontSize: 13, lineHeight: 18, fontWeight: '500' }, badge: { fontSize: 12, lineHeight: 16, fontWeight: '500' }, amount: { fontSize: 18, lineHeight: 24, fontWeight: '600' }, amountSecondary: { fontSize: 19, lineHeight: 25, fontWeight: '500' }, navigationLabel: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  } as const,
};

export const tones: Record<string, { bg: string; fg: string }> = {
  green: { bg: colors.light.successSoft, fg: colors.light.success },
  blue: { bg: colors.light.infoSoft, fg: colors.light.info },
  amber: { bg: '#FFF4D8', fg: '#BC8B22' },
  violet: { bg: '#EEF3FA', fg: '#526783' },
};

export const shadows = {
  none: {},
  subtle: Platform.select({ ios: { shadowColor: '#24466F', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }, android: { elevation: 1 }, default: {} }),
  card: Platform.select({ ios: { shadowColor: '#24466F', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } }, android: { elevation: 2 }, default: {} }),
  elevated: Platform.select({ ios: { shadowColor: '#163B75', shadowOpacity: 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 7 } }, android: { elevation: 5 }, default: {} }),
} as const;
export const cardShadow = shadows.card;
export const animations = { press: 120, fade: 180, slide: 220, transition: 250, modal: 300, shimmer: 1600 } as const;
export const dimensions = { breakpoints, maxContentWidth: breakpoints.contentMax, standardTouchTarget: 44 } as const;


