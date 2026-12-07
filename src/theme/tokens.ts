import { Platform, StyleSheet } from 'react-native';

export const C = {
  green: '#0753C8',
  blue: '#0753C8',
  blueDark: '#0043B8',
  navActive: '#EAF2FF',
  navActiveDark: '#243B5B',
  navSelectedDark: '#6FAAFF',
  navInactive: '#465775',
  navDarkIcon: '#B7C7DD',
  navBorder: '#E7EDF7',
  dark: '#0F2342',
  text: '#25364E',
  muted: '#64748B',
  border: '#E2EAF5',
  canvas: '#F3F7FC',
  white: '#FFFFFF',
  softGreen: '#EAF2FF',
  danger: '#DC2626',
};

// Shared geometry keeps the menu, screens, and navigation visually aligned.
export const spacing = { page: 16, card: 16, section: 22, item: 12, compact: 8, micro: 4, comfortable: 20, large: 24, xlarge: 32 } as const;
export const radii = { card: 20, control: 14, navTop: 26 } as const;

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
    pageGutter: tablet ? 24 : compact ? 12 : 16,
    cardPadding: compact ? 12 : tablet ? 20 : 16,
    sectionGap: compact ? 18 : tablet ? 28 : 22,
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

export const brandGradient = ['#1688EB', '#0753C8', '#0642A8'] as const;
export const brandGradientLight = ['#EAF4FF', '#D7E9FF'] as const;

// One native sans-serif family across screens; sizes below define the shared type scale.
export const typography = {
  family: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) || 'System',
  size: { caption: 11, bodySmall: 12, label: 13, body: 14, bodyLarge: 15, card: 15, section: 18, title: 26, display: 32, amount: 32, amountSecondary: 19, navigation: 11 },
  lineHeight: { compact: 16, body: 20, comfortable: 24, title: 32, display: 38 },
  weight: { regular: '400', medium: '500', semibold: '600', bold: '700' } as const,
};

export const tones: Record<string, { bg: string; fg: string }> = {
  green: { bg: '#E6F5EE', fg: '#258A62' },
  blue: { bg: '#E7F1FD', fg: '#0753C8' },
  amber: { bg: '#FFF4D8', fg: '#BC8B22' },
  violet: { bg: '#EEF3FA', fg: '#526783' },
};

export const cardShadow = Platform.select({
  ios: { shadowColor: '#24466F', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  android: { elevation: 2 },
  default: {},
});

