import { Platform, StyleSheet } from 'react-native';

import { C, brandGradientLight, cardShadow, colors, fontFamilies, getFeatureColors, getThemeColors, radii, spacing } from './theme/tokens';
export { C, animations, avatarSizes, borderWidths, brandGradient, brandGradientLight, colors, controlHeights, dimensions, featureColors, fontFamilies, fontFamilyForWeight, normalizeFontWeight, getFeatureColors, getThemeColors, gradients, iconSizes, radii, shadows, spacing, tones, typography } from './theme/tokens';
export type { FeatureColorKey } from './theme/tokens';


const homeWelcomePalettes = {
  light: {
    darkMode: false,
    gradient: brandGradientLight,
    title: colors.light.textPrimary, description: colors.light.textSecondary, border: '#FFFFFF', accent: '#047857',
    decoration: 'rgba(255,255,255,0.38)', decorationSecondary: 'rgba(255,255,255,0.24)',
    illustration: { page: '#FFFFFF', pageShade: colors.light.primarySoft, pageLine: '#86B9A6', cover: '#047857', coverDark: '#065F46', cap: '#047857', capLight: '#10B981', capDark: '#065F46', tassel: '#F2B84B', detail: '#2E9D7E', glow: '#FFFFFF' },
  },
  dark: {
    darkMode: true,
    gradient: ['#10271F', '#152A46'] as const,
    title: '#FFFFFF', description: colors.dark.textSecondary, border: colors.dark.border, accent: '#34D399',
    decoration: 'rgba(52,211,153,0.13)', decorationSecondary: 'rgba(52,211,153,0.08)',
    illustration: { page: '#E8F1FC', pageShade: '#C8E7D9', pageLine: '#6F9C88', cover: '#1F684F', coverDark: '#144A39', cap: '#1F684F', capLight: '#6EE7B7', capDark: '#144A39', tassel: '#E5C16D', detail: '#60A88C', glow: '#83C7A8' },
  },
} as const;

/** Shared theme tokens for the welcome banner and its matching vector artwork. */
export function getHomeWelcomePalette() {
  return activeDarkTheme ? homeWelcomePalettes.dark : homeWelcomePalettes.light;
}

export function getLoadingPalette() {
  return activeDarkTheme
    ? { skeleton: colors.dark.skeletonBase, reflection: colors.dark.skeletonHighlight, secondary: '#1B3450', surface: colors.dark.surface, border: colors.dark.border }
    : { skeleton: colors.light.skeletonBase, reflection: colors.light.skeletonHighlight, secondary: '#DCE7F5', surface: colors.light.surface, border: colors.light.border };
}

/** Shared semantic palette for account/profile forms. */
export function getProfilePalette(darkMode: boolean) {
  const c = getThemeColors(darkMode);
  return { ...c, focused: c.primary, success: c.success, successSoft: c.successSoft, successBorder: c.successBorder, warning: c.warning, warningSoft: c.warningSoft, danger: c.danger, dangerSoft: c.dangerSoft, dangerBorder: c.dangerBorder, disabledGradient: darkMode ? ['#3B5878', colors.dark.border] as const : ['#5D786D', '#536B62'] as const };
}

export function getMenuAccountPalette(darkMode: boolean) {
  const gradient = darkMode ? [colors.dark.primarySoft, '#10261F'] as const : ['#047857', '#065F46'] as const;
  return darkMode
    ? { gradient, title: '#F1F5F9', subtitle: '#C4D5EE', border: 'rgba(196,213,238,0.18)', decoration: 'rgba(196,213,238,0.035)', decorationStrong: 'rgba(196,213,238,0.055)', avatarRing: 'rgba(241,245,249,0.34)', avatarBackground: 'rgba(110,231,183,0.16)', avatarIcon: '#D5E6FC', chevronBackground: 'rgba(241,245,249,0.08)', chevronBorder: 'rgba(241,245,249,0.16)', shadow: '#07182D', eyebrow: '#C6DAF8', meta: '#D8E8FF', chipBorder: 'rgba(255,255,255,0.28)', chipBackground: 'rgba(255,255,255,0.09)', chipActiveBackground: 'rgba(255,255,255,0.22)', chipActiveBorder: 'rgba(255,255,255,0.66)' }
    : { gradient, title: '#FFFFFF', subtitle: '#D6E5FF', border: 'rgba(255,255,255,0.18)', decoration: 'rgba(255,255,255,0.035)', decorationStrong: 'rgba(255,255,255,0.055)', avatarRing: 'rgba(255,255,255,0.42)', avatarBackground: 'rgba(255,255,255,0.13)', avatarIcon: '#FFFFFF', chevronBackground: 'rgba(255,255,255,0.09)', chevronBorder: 'rgba(255,255,255,0.18)', shadow: '#17376F', eyebrow: '#C6DAF8', meta: '#D8E8FF', chipBorder: 'rgba(255,255,255,0.28)', chipBackground: 'rgba(255,255,255,0.09)', chipActiveBackground: 'rgba(255,255,255,0.22)', chipActiveBorder: 'rgba(255,255,255,0.66)' };
}

/** Shared green brand palette for the global header and StatusBar area behind it. */
export function getHeaderPalette(darkMode: boolean) {
  return darkMode
    ? { gradient: [colors.light.primary, colors.light.primaryDark] as const, text: colors.dark.textPrimary, muted: '#D1FAE5', icon: colors.dark.textPrimary, accent: '#A7F3D0', avatarSurface: 'rgba(255,255,255,0.14)', avatarBorder: 'rgba(255,255,255,0.36)', avatarText: colors.dark.textPrimary, actionBackground: 'rgba(255,255,255,0.09)', actionBorder: 'rgba(255,255,255,0.20)', metadataBackground: 'rgba(9,20,38,0.22)', metadataBorder: 'rgba(255,255,255,0.18)', wavePrimary: '#34D399', waveSecondary: '#10B981', waveBottom: colors.light.primaryDark, waveFront: colors.dark.primarySoft, statusBase: colors.light.primary, badgeBackground: colors.dark.danger, badgeForeground: colors.dark.onPrimary, badgeBorder: 'rgba(255,255,255,0.9)' }
    : { gradient: [colors.light.primary, colors.light.primaryDark] as const, text: colors.light.surface, muted: colors.light.primarySoft, icon: colors.light.surface, accent: colors.light.primarySoft, avatarSurface: 'rgba(255,255,255,0.14)', avatarBorder: 'rgba(255,255,255,0.42)', avatarText: colors.light.surface, actionBackground: 'rgba(255,255,255,0.13)', actionBorder: 'rgba(255,255,255,0.26)', metadataBackground: 'rgba(255,255,255,0.10)', metadataBorder: 'rgba(255,255,255,0.19)', wavePrimary: '#6EE7B7', waveSecondary: '#34D399', waveBottom: colors.light.primaryDark, waveFront: colors.light.background, statusBase: colors.light.primary, badgeBackground: colors.dark.danger, badgeForeground: colors.dark.onPrimary, badgeBorder: 'rgba(255,255,255,0.9)' };
}
export function getOnboardingPalette(darkMode: boolean) {
  return darkMode
    ? { background: '#101827', surface: '#1B2638', softSurface: '#223247', controlBorder: colors.dark.controlBorder, onButton: '#FFFFFF', title: '#FFFFFF', muted: colors.dark.textSecondary, accent: '#34D399', border: colors.dark.border, buttonGradient: ['#047857', '#065F46'] as const, decoration: 'rgba(52,211,153,0.07)', decorationLine: 'rgba(193,208,229,0.11)', phoneShadow: '#06152E', phoneNotch: colors.dark.border, iconSurface: colors.dark.primarySoft, pillSurface: 'rgba(16,31,54,0.86)', pillText: '#C1D0E5', pillDot: '#34D399', track: colors.dark.border, shadow: '#06152E' }
    : { background: colors.light.background, surface: C.white, softSurface: '#FFFFFF', controlBorder: colors.light.controlBorder, onButton: '#FFFFFF', title: colors.light.textPrimary, muted: '#64748B', accent: '#047857', border: '#E2E8F0', buttonGradient: ['#047857', '#065F46'] as const, decoration: 'rgba(4,120,87,0.07)', decorationLine: 'rgba(4,120,87,0.12)', phoneShadow: '#C8D9F2', phoneNotch: '#CBD5E1', iconSurface: colors.light.primarySoft, pillSurface: 'rgba(255,255,255,0.82)', pillText: '#345477', pillDot: '#047857', track: '#D6E0EE', shadow: '#24466F' };
}
export type OnboardingPalette = ReturnType<typeof getOnboardingPalette>;
export function getMessagesPalette(darkMode: boolean) {
  return darkMode
    ? { background: '#101827', surface: '#1B2638', softSurface: '#152033', controlBorder: colors.dark.controlBorder, selectedSurface: colors.dark.primarySoft, title: '#FFFFFF', muted: colors.dark.textSecondary, accent: '#34D399', onAccent: colors.dark.onPrimary, border: colors.dark.border, unreadSurface: '#152033', decoration: 'rgba(52,211,153,0.10)', shadow: '#06152E', error: '#FF9B9B' }
    : { background: C.canvas, surface: C.white, softSurface: '#F8FAFC', controlBorder: colors.light.controlBorder, selectedSurface: C.navActive, title: C.dark, muted: C.muted, accent: C.blue, onAccent: colors.light.onPrimary, border: C.border, unreadSurface: '#F1F5F9', decoration: 'rgba(4,120,87,0.08)', shadow: '#24466F', error: '#B42332' };
}
export type MessagesPalette = ReturnType<typeof getMessagesPalette>;
export function getSchoolPalette(darkMode: boolean) {
  const c = getThemeColors(darkMode);
  const attendance = getFeatureColors('attendance', darkMode);
  const school = getFeatureColors('school', darkMode);
  return {
    background: c.background, surface: c.surface, surfaceSoft: c.surfaceElevated, border: c.border, controlBorder: c.controlBorder,
    title: c.textPrimary, muted: c.textSecondary, accent: c.primary, onAccent: c.onPrimary,
    iconBlueBg: c.infoSoft, iconTealBg: school.background, iconAmberBg: c.warningSoft,
    iconVioletBg: c.primarySoft, success: attendance.foreground, successBg: attendance.background,
    danger: c.danger, dangerBg: c.dangerSoft, dangerText: c.onDanger, warning: c.warning, warningBg: c.warningSoft,
    info: c.info, infoBg: c.infoSoft, shadow: darkMode ? '#06152E' : '#24466F', error: c.danger,
    attendancePresent: attendance.foreground, attendanceAbsent: c.danger,
    attendanceLate: c.warning,
    calendarCell: darkMode ? c.surfaceElevated : c.surfaceMuted, calendarText: c.textSecondary,
    calendarTitle: c.textPrimary,
  };
}
export type SchoolPalette = ReturnType<typeof getSchoolPalette>;
export function getStudentsPalette(darkMode: boolean) {
  const c = getThemeColors(darkMode);
  const accent = getFeatureColors('students', darkMode);
  const account = getMenuAccountPalette(darkMode);
  return {
    background: c.background, surface: c.surface, surfaceSoft: c.surfaceElevated, border: c.border, controlBorder: c.controlBorder,
    title: c.textPrimary, muted: c.textSecondary, accent: accent.foreground, iconSurface: accent.background,
    shadow: account.shadow, error: c.danger, iconColor: accent.foreground, schoolIcon: accent.foreground,
    referenceIcon: c.textSecondary, placeholder: c.placeholder,
    decorativeBorder: account.border, decorativeSurface: account.decoration, decorativeSurfaceStrong: account.decorationStrong,
    summaryIconBackground: account.avatarBackground, summaryEyebrow: account.eyebrow,
    whiteText: account.title, secondaryWhiteText: account.subtitle,
  };
}
export type StudentsPalette = ReturnType<typeof getStudentsPalette>;
export function getStudentFinancePalette(darkMode: boolean) {
  return darkMode
    ? {
        surface: '#1B2638', surfaceSoft: '#223247', border: colors.dark.border, controlBorder: colors.dark.controlBorder, text: '#F1F5F9', muted: colors.dark.textSecondary, accent: '#34D399', currentBorder: '#34D399', shadow: '#06152E', backdrop: 'rgba(2,8,20,0.66)',
        services: { schooling: { foreground: '#8FC2FF', background: colors.dark.primarySoft }, transport: { foreground: '#59CDE1', background: '#1D3A43' }, canteen: { foreground: '#FFB35B', background: '#45372A' }, care: { foreground: '#69D8A5', background: '#1D3A30' }, other: { foreground: '#C1D0E5', background: '#26364C' } },
        statuses: { paid: { foreground: '#69D8A5', background: '#1D3A30' }, partial: { foreground: '#FFB35B', background: '#45372A' }, due: { foreground: '#FF9B9B', background: '#44272F' }, cancelled: { foreground: colors.dark.textSecondary, background: '#26364C' }, empty: { foreground: colors.dark.textSecondary, background: '#26364C' } },
      }
    : {
        surface: '#FFFFFF', surfaceSoft: colors.light.background, border: '#E2E8F0', controlBorder: colors.light.controlBorder, text: colors.light.textPrimary, muted: '#64748B', accent: '#047857', currentBorder: '#86EFAC', shadow: '#24466F', backdrop: 'rgba(11,25,48,0.48)',
        services: { schooling: { foreground: '#047857', background: colors.light.primarySoft }, transport: { foreground: '#087EA4', background: '#E7F8FC' }, canteen: { foreground: '#B66A0C', background: '#FFF4E2' }, care: { foreground: '#18855A', background: '#E7F6EE' }, other: { foreground: colors.light.textSecondary, background: '#EDF3FA' } },
        statuses: { paid: { foreground: '#18855A', background: '#E7F6EE' }, partial: { foreground: '#A66B0A', background: '#FFF4E2' }, due: { foreground: '#B42332', background: '#FFF0F1' }, cancelled: { foreground: '#64748B', background: '#EDF3FA' }, empty: { foreground: '#64748B', background: '#EDF3FA' } },
      };
}
export type StudentFinancePalette = ReturnType<typeof getStudentFinancePalette>;
export function getFinancePalette(darkMode: boolean) {
  return darkMode
    ? { background: '#101827', surface: '#1B2638', surfaceElevated: '#223247', border: colors.dark.border, controlBorder: colors.dark.controlBorder, title: '#FFFFFF', muted: colors.dark.textSecondary, accent: '#34D399', accentSoft: colors.dark.primarySoft, success: '#6EE7B7', successSoft: '#103E35', warning: '#FBBF24', warningSoft: '#44351F', danger: '#FCA5A5', dangerSoft: '#44272F', neutral: '#AFC2D9', neutralSoft: '#1A3049', shadow: '#020B18', gradient: ['#047857', '#065F46'] as const, track: '#243B57', field: '#152033', modalBackdrop: '#00000080', studentCard: { border: '#FFFFFF1F', orbBorder: '#FFFFFF12', orbSmall: '#FFFFFF0A', avatar: '#FFFFFF15', avatarRing: '#FFFFFF55', white: '#FFFFFF', meta: '#E4EEFF', year: '#D1E3FF', glyphBorder: '#FFFFFF35', glyphBackground: '#FFFFFF18', chip: '#FFFFFF18', chipBorder: '#FFFFFF35', chipActive: '#FFFFFF', chipActiveText: '#065F46' } }
    : { background: '#F8FAFC', surface: '#FFFFFF', surfaceElevated: '#FFFFFF', border: '#E2E8F0', controlBorder: colors.light.controlBorder, title: colors.light.textPrimary, muted: '#64748B', accent: '#047857', accentSoft: colors.light.primarySoft, success: '#15803D', successSoft: '#E8F7EF', warning: '#B45309', warningSoft: '#FFF4E0', danger: '#B42332', dangerSoft: '#FFF0F1', neutral: '#64748B', neutralSoft: '#F1F5F9', shadow: '#24466F', gradient: ['#047857', '#065F46'] as const, track: '#E6ECF4', field: '#F8FAFC', modalBackdrop: '#00000080', studentCard: { border: '#FFFFFF70', orbBorder: '#FFFFFF12', orbSmall: '#FFFFFF0A', avatar: '#FFFFFF20', avatarRing: '#FFFFFF55', white: '#FFFFFF', meta: '#E4EEFF', year: '#D1E3FF', glyphBorder: '#FFFFFF35', glyphBackground: '#FFFFFF18', chip: '#FFFFFF18', chipBorder: '#FFFFFF35', chipActive: '#FFFFFF', chipActiveText: '#174D9B' } };
}
export type FinancePalette = ReturnType<typeof getFinancePalette>;

export function getLoginPalette(darkMode: boolean) {
  return darkMode
    ? { background: [colors.dark.background, colors.dark.background] as const, card: colors.dark.surface, cardBorder: colors.dark.border, field: colors.dark.inputBackground, border: colors.dark.border, title: colors.dark.textPrimary, fieldLabel: colors.dark.textPrimary, inputText: colors.dark.textPrimary, flow: colors.dark.primary, secondary: colors.dark.textSecondary, placeholder: colors.dark.placeholder, primary: colors.dark.primary, legalLink: colors.dark.primary, focusField: colors.dark.surfaceElevated, button: ['#047857', '#065F46', '#064E3B'] as const, buttonDisabled: ['#4A7668', '#3D6157'] as const, shadow: '#06152E', secure: colors.dark.success, error: colors.dark.danger, errorBorder: colors.dark.dangerBorder, errorBackground: colors.dark.dangerSoft, errorIconBackground: colors.dark.dangerSoft, errorIconText: colors.dark.danger, onButton: colors.light.onBrand }
    : { background: [colors.light.surface, colors.light.background, colors.light.surface] as const, card: colors.light.surface, cardBorder: colors.light.border, field: colors.light.inputBackground, border: colors.light.border, title: colors.light.textPrimary, fieldLabel: colors.light.textPrimary, inputText: colors.light.textPrimary, flow: colors.light.primary, secondary: colors.light.textSecondary, placeholder: colors.light.placeholder, primary: colors.light.primary, legalLink: colors.light.primary, focusField: colors.light.surface, button: ['#047857', '#065F46', '#064E3B'] as const, buttonDisabled: ['#647E74', '#536B62'] as const, shadow: '#315B91', secure: colors.light.success, error: colors.light.danger, errorBorder: colors.light.dangerBorder, errorBackground: colors.light.dangerSoft, errorIconBackground: colors.light.dangerSoft, errorIconText: colors.light.danger, onButton: colors.light.onBrand };
}

export function getLoginWavePalette(darkMode: boolean) {
  return darkMode
    ? { background: ['#101827', '#101827'] as const, wave: '#0B4B39', waveSecondary: '#0F6B51', highlight: '#10B981', light: false }
      : { background: ['#FFFFFF', '#F8FAFC', '#FFFFFF'] as const, wave: '#DCFCE7', waveSecondary: '#A7F3D0', highlight: '#34D399', light: true };
}

/** Color tokens for the reusable animated brand backdrop used by auth and onboarding. */
const brandBackgroundPalettes = {
  light: { base: ['#ECFDF5', '#F8FAFC', '#FFFFFF', '#ECFDF5'], orb: ['#34D39945', '#04785714'], small: ['#10B98130', '#6EE7B712'], ring: '#10B98155', glow: '#10B98118', dot: '#04785766' },
  dark: { base: ['#101827', '#101827', '#1B2638', colors.dark.primarySoft], orb: ['#04785755', '#04785718'], small: ['#10B98140', '#6EE7B712'], ring: '#34D39944', glow: '#04785725', dot: '#6EE7B788' },
} as const;

export function getBrandBackgroundPalette(darkMode: boolean) {
  const p = brandBackgroundPalettes[darkMode ? 'dark' : 'light'];
  return { ...p, gradient: p.base, circle: p.small[0], circleStrong: p.orb[0], particle: p.dot };
}

const lightStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.canvas },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.canvas },
  topbar: { minHeight: 68, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.page, gap: 10 },
  homeTopbar: { minHeight: 86, backgroundColor: C.blue, borderBottomColor: 'transparent', paddingHorizontal: 16, paddingVertical: 12 },
  topbarSeparator: { width: 1, height: 38, backgroundColor: 'rgba(255,255,255,0.30)' },
  homeHeaderAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.light.primarySoft, borderWidth: 2, borderColor: '#B8DFFF', overflow: 'hidden', padding: 2 },
  homeHeaderAvatarImage: { width: '100%', height: '100%', borderRadius: 22 },
  homeHeaderAvatarCore: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  homeHeaderAvatarInitials: { position: 'absolute', right: -1, bottom: -1, minWidth: 22, height: 20, paddingHorizontal: 4, borderRadius: 10, borderWidth: 1.5, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
  homeHeaderAvatarInitialsText: { color: C.white, fontSize: 8, lineHeight: 10, fontWeight: '900', letterSpacing: 0.15 },
  homeBrand: { color: C.white, fontSize: 17, lineHeight: 22, fontWeight: '800', letterSpacing: -0.3 },
  homeBrandSub: { color: '#D8E8FF', fontSize: 11, lineHeight: 16, marginTop: 3 },
  homeMenuButton: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.28)' },
  topbarLogo: { width: 42, height: 42, borderRadius: 14 },
  logo: { width: 42, height: 42, backgroundColor: C.green, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 22, fontWeight: '900', color: C.white },
  brand: { fontSize: 17, fontWeight: '800', color: C.dark },
  brandSub: { fontSize: 10, letterSpacing: 1.2, color: C.muted, marginTop: 3 },
  roundButton: { width: 44, height: 44, borderWidth: 1, borderColor: C.border, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  roundIcon: { fontSize: 20, color: C.green },
  topAction: { minHeight: 42, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 13, backgroundColor: C.softGreen, alignItems: 'center', justifyContent: 'center' },
  topActionText: { color: C.green, fontWeight: '800', fontSize: 12 },
  menuButton: { width: 46, height: 46, borderRadius: 16, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  menuBadge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: '#B74943', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.white },
  menuBadgeText: { color: C.white, fontSize: 9, lineHeight: 12, fontWeight: '900' },
  menuOverlay: { flex: 1, backgroundColor: 'rgba(32,31,55,0.24)', alignItems: 'flex-end', paddingTop: 64, paddingHorizontal: 12 },
  menuScrim: { ...StyleSheet.absoluteFillObject },
  menuCard: { width: '100%', maxWidth: 360, maxHeight: '92%', backgroundColor: C.white, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: C.border, ...cardShadow },
  menuHeader: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 3 },
  menuAvatar: { width: 44, height: 44, borderRadius: 15, backgroundColor: C.softGreen, alignItems: 'center', justifyContent: 'center' },
  menuAvatarText: { color: C.green, fontSize: 14, fontWeight: '900' },
  menuName: { color: C.dark, fontWeight: '800', fontSize: 14 },
  menuCaption: { color: C.muted, fontSize: 11, marginTop: 3 },
  menuClose: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.canvas, alignItems: 'center', justifyContent: 'center' },
  menuDivider: { height: 1, backgroundColor: C.border, marginVertical: 10 },
  menuRow: { minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, borderRadius: 13 },
  menuRowText: { flex: 1, color: C.dark, fontSize: 14, fontWeight: '700' },
  menuCount: { minWidth: 23, height: 23, borderRadius: 12, paddingHorizontal: 6, backgroundColor: C.softGreen, alignItems: 'center', justifyContent: 'center' },
  menuCountText: { color: C.green, fontSize: 11, fontWeight: '800' },
  menuLogout: { marginTop: 4, backgroundColor: '#FFF3F1' },
  languageTitle: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8 },
  languageSwitch: { flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: C.canvas, gap: 4, marginTop: 5 },
  languageOption: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  languageOptionActive: { backgroundColor: C.blue },
  languageOptionText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  languageOptionTextActive: { color: C.white },
  familyIcon: { backgroundColor: colors.light.primarySoft },
  schoolIcon: { backgroundColor: colors.light.primarySoft },
  messageIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#FCEAF2', alignItems: 'center', justifyContent: 'center' },
  authHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 10 },
  authLanguageSwitch: { flexDirection: 'row', backgroundColor: C.canvas, borderRadius: 12, padding: 3 },
  authLanguageOption: { paddingHorizontal: 9, minHeight: 32, justifyContent: 'center', borderRadius: 9 },
  authLanguageOptionActive: { backgroundColor: C.blue },
  authLanguageText: { fontSize: 11, fontWeight: '800', color: C.muted },
  authLanguageTextActive: { color: C.white },

  screenHeader: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: spacing.page, paddingTop: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  screenMeta: { color: C.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  eyebrow: { color: C.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginBottom: 5 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: C.dark, flexShrink: 1 },
  yearBadge: { alignItems: 'flex-end', maxWidth: 150, flexShrink: 1 },
  schoolName: { fontSize: 12, fontWeight: '800', color: C.dark, textAlign: 'right' },
  yearText: { fontSize: 11, color: C.muted, marginTop: 4, textAlign: 'right' },
  schoolPicker: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: 18, paddingBottom: 10, gap: 8 },
  schoolChip: { minHeight: 42, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, justifyContent: 'center' },
  schoolChipActive: { backgroundColor: C.green, borderColor: C.green },
  schoolChipText: { color: C.muted, fontSize: 12, fontWeight: '700' },
  schoolChipTextActive: { color: C.white },
  content: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: spacing.page, paddingTop: 8, paddingBottom: 28 },

  schoolHubIntro: { fontSize: 13, lineHeight: 20, color: C.muted, marginBottom: 15 },
  schoolServiceGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 11 },
  schoolServiceCard: { width: '48.3%', minHeight: 128, padding: 14, borderRadius: radii.card, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, ...cardShadow },
  schoolServiceIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  schoolServiceTitle: { color: C.dark, fontSize: 12, lineHeight: 17, fontWeight: '800' },
  schoolServiceSubtitle: { color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  homeWelcomeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, marginBottom: 22, gap: 12 },
  homeGreeting: { fontSize: 14, color: C.muted, fontWeight: '600' },
  homeName: { fontSize: 23, lineHeight: 30, color: C.dark, fontWeight: '800', marginTop: 2 },
  homeAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.white, ...cardShadow },
  homeAvatarText: { color: C.blue, fontSize: 14, fontWeight: '800' },
  homeHero: { minHeight: 178, borderRadius: 22, backgroundColor: C.blue, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', padding: 18, marginBottom: 26 },
  homeHeroCopy: { flex: 1.2, zIndex: 1, minWidth: 0 },
  homeHeroKicker: { color: '#D9E9FF', fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  homeHeroTitle: { color: '#FFFFFF', fontSize: 18, lineHeight: 24, fontWeight: '800', marginTop: 8, maxWidth: 230 },
  homeHeroMeta: { color: '#D8E8FF', fontSize: 12, marginTop: 6 },
  homeHeroButton: { alignSelf: 'flex-start', flexDirection: 'row', gap: 3, alignItems: 'center', backgroundColor: '#FFFFFF', minHeight: 38, paddingHorizontal: 13, borderRadius: 11, marginTop: 13 },
  homeHeroButtonText: { color: C.blue, fontSize: 11, fontWeight: '800' },
  homeHeroArt: { width: 104, height: 128, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  homeSectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 13, marginTop: 2 },
  homeSectionHeading: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 },
  homeSectionIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  homeSectionTitle: { flexShrink: 1, color: C.dark, fontSize: 18, lineHeight: 23, fontWeight: '800' },
  homeSectionMeta: { color: C.muted, fontSize: 11 },
  homeTileGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 15, marginBottom: 23 },
  homeTile: { width: '23%', minWidth: 68, alignItems: 'center', gap: 7, paddingVertical: 4 },
  homeTileIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  homeTileBlue: { backgroundColor: '#ECFDF5' },
  homeTileTeal: { backgroundColor: '#E5F5F4' },
  homeTilePink: { backgroundColor: '#FCECF2' },
  homeTileYellow: { backgroundColor: '#FFF5D9' },
  homeTileLabel: { color: C.dark, fontSize: 10, fontWeight: '700', textAlign: 'center' },
  homeScheduleCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 17, padding: 13 },
  homeScheduleIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: '#E5F5F4', alignItems: 'center', justifyContent: 'center' },
  homeScheduleTitle: { color: C.dark, fontSize: 13, fontWeight: '800' },
  homeScheduleText: { color: C.muted, fontSize: 11, marginTop: 4 },
  homeWelcomeCard: { minHeight: 158, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 20, backgroundColor: '#EAF4FF', borderWidth: 1, borderColor: '#FFFFFF', marginTop: 0, marginBottom: 24, ...cardShadow },
  homeWelcomeCardCompact: { minHeight: 136, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 19 },
  homeWelcomeCardDark: { shadowColor: '#07182D', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  homeWelcomeCopy: { flex: 1, minWidth: 0, zIndex: 1 },
  homeWelcomeTitle: { color: C.dark, fontSize: 18, lineHeight: 23, fontWeight: '900', maxWidth: 235 },
  homeWelcomeTitleCompact: { fontSize: 15, lineHeight: 19, maxWidth: 195 },
  homeWelcomeDescription: { color: C.muted, fontSize: 12, lineHeight: 17, marginTop: 7, maxWidth: 240 },
  homeWelcomeDescriptionCompact: { fontSize: 10, lineHeight: 14, maxWidth: 195 },
  homeWelcomeArt: { width: 122, height: 128, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  homeWelcomeArtCompact: { width: 92, height: 94, marginLeft: 1 },
  homeQuickCardContainer: { minWidth: 0 },
  homeWelcomeCircle: { position: 'absolute', width: 160, height: 160, borderRadius: 80, right: -30, top: -62, backgroundColor: 'rgba(255,255,255,0.42)' },
  homeWelcomeCircleSecondary: { position: 'absolute', width: 96, height: 96, borderRadius: 48, right: 60, bottom: -58, backgroundColor: 'rgba(255,255,255,0.28)' },
  homeWelcomeAccent: { width: 36, height: 4, borderRadius: 2, backgroundColor: C.blue, marginTop: 8 },
  homeSectionCopy: { flex: 1, minWidth: 0 },
  homeQuickRow: { width: '100%', flexDirection: 'row', alignItems: 'stretch', marginBottom: 12 },
  homeClassDivider: { width: 1, height: 36, backgroundColor: C.border },
  homeEmptyIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center' },
  homeSectionSubtitle: { color: C.muted, fontSize: 10, marginTop: 3 },
  homeQuickGrid: { width: '100%', marginBottom: 24 },
  homeQuickCard: { width: '100%', minHeight: 104, paddingHorizontal: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', borderRadius: radii.card, borderWidth: 1 },
  homeQuickIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  homeQuickLabel: { textAlign: 'center', maxWidth: '100%' },
  homeQuickBadge: { position: 'absolute', right: -4, top: -4, minWidth: 20, minHeight: 20, borderRadius: 10, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  homeQuickBadgeText: { fontSize: 10, lineHeight: 13, fontWeight: '700' },
  homeSeeAll: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 2 },
  homeSeeAllText: { color: C.blue, fontSize: 11, fontWeight: '800' },
  homeClassList: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radii.card, paddingHorizontal: 13, overflow: 'hidden', ...cardShadow },
  homeClassRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#EDF1F6', paddingVertical: 10 },
  homeClassRowLast: { borderBottomWidth: 0 },
  homeClassTime: { width: 47, minHeight: 47, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.light.primarySoft },
  homeClassStart: { color: C.blue, fontSize: 12, fontWeight: '900' },
  homeClassEnd: { color: '#59769E', fontSize: 10, marginTop: 2 },
  homeClassIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#F0F5FD', alignItems: 'center', justifyContent: 'center' },
  homeClassDetails: { flex: 1, minWidth: 0 },
  homeClassTitle: { color: C.dark, fontSize: 12, fontWeight: '900' },
  homeClassMeta: { color: C.muted, fontSize: 10, marginTop: 4 },
  homeEmptyClasses: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 17, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  homeEmptyText: { flexShrink: 1, color: C.muted, fontSize: 11, lineHeight: 16 },
  studentsIntro: { fontSize: 13, lineHeight: 20, color: C.muted, marginBottom: 16 },
  studentSearchWrap: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, paddingHorizontal: 14, marginBottom: 23 },
  studentSearchInput: { flex: 1, minWidth: 0, minHeight: 50, paddingVertical: 10, fontFamily: fontFamilies.regular, fontSize: 14, color: C.text },
  studentsHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  studentsTitle: { color: C.dark, fontSize: 17, fontWeight: '800' },
  studentsSubtitle: { color: C.muted, fontSize: 11, marginTop: 4 },
  studentsCount: { minWidth: 30, height: 28, borderRadius: 10, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  studentsCountText: { color: C.blue, fontWeight: '800', fontSize: 12 },
  studentsList: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radii.card, paddingHorizontal: 13, overflow: 'hidden', ...cardShadow },
  studentListRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#EDF1F6', paddingVertical: 11 },
  studentAvatarBlue: { backgroundColor: '#ECFDF5' },
  studentAvatarTeal: { backgroundColor: '#E5F5F4' },
  studentAvatarPink: { backgroundColor: '#FCECF2' },
  studentAvatarYellow: { backgroundColor: '#FFF5D9' },
  studentArrow: { width: 32, height: 32, borderRadius: 11, backgroundColor: '#F3F7FC', alignItems: 'center', justifyContent: 'center' },
  loadMoreButton: { minHeight: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 12, backgroundColor: colors.light.primarySoft },
  loadMoreText: { color: C.blue, fontWeight: '800', fontSize: 13 },
  muted: { fontSize: 14, color: C.muted, lineHeight: 21, marginBottom: 16 },
  input: { minHeight: 52, borderRadius: 13, borderWidth: 1, borderColor: '#D8E4F2', backgroundColor: C.white, paddingHorizontal: 15, paddingVertical: 12, fontFamily: fontFamilies.regular, fontSize: 15, color: C.text, marginBottom: 12 },
  panel: { backgroundColor: C.white, borderRadius: radii.card, borderWidth: 1, borderColor: C.border, padding: spacing.card, marginBottom: spacing.section, ...cardShadow },
  panelHeading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 12, marginTop: 4 },
  sectionTitle: { fontSize: 16, lineHeight: 22, fontWeight: '800', color: C.dark, marginBottom: 10 },
  sectionHint: { fontSize: 12, color: C.muted },

  welcome: { backgroundColor: C.white, borderRadius: 22, padding: 20, flexDirection: 'row', borderWidth: 1, borderColor: C.border, alignItems: 'center', marginBottom: 20 },
  welcomeCaption: { fontSize: 11, color: C.green, fontWeight: '800', letterSpacing: 1.1 },
  welcomeTitle: { fontSize: 22, color: C.dark, fontWeight: '800', marginTop: 8 },
  welcomeSub: { color: C.muted, fontSize: 13, marginTop: 6, lineHeight: 19 },
  avatar: { width: 48, height: 48, borderRadius: 18, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  avatarText: { color: C.green, fontSize: 15, fontWeight: '800' },
  profileAvatar: { width: 62, height: 62, borderRadius: 22, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { color: C.green, fontSize: 20, fontWeight: '900' },
  profileDetails: { borderTopWidth: 1, borderTopColor: C.border, marginTop: 18, paddingTop: 14 },
  profileLabel: { fontSize: 11, color: C.muted, marginTop: 8 },
  profileValue: { fontSize: 14, color: C.dark, fontWeight: '700', marginTop: 4 },
  profileCard: { width: '100%', backgroundColor: C.white, borderRadius: radii.card, borderWidth: 1, borderColor: '#DFE9F6', padding: 18, marginBottom: 16, ...cardShadow },
  profileIdentity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  profileAvatarFrame: { width: 72, height: 72, padding: 4, borderRadius: 23, backgroundColor: '#E8F2FF', borderWidth: 1, borderColor: '#D5E6FB', overflow: 'hidden' },
  profileAvatarImage: { width: '100%', height: '100%', borderRadius: 19 },
  profileAvatarGradient: { width: '100%', height: '100%', borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  profileIdentityCopy: { flex: 1, minWidth: 0 },
  profileEyebrow: { color: C.blue, fontSize: 10, fontWeight: '900', letterSpacing: 1.15, marginBottom: 5 },
  profileName: { color: C.dark, fontSize: 18, lineHeight: 23, fontWeight: '900' },
  profileUsername: { color: C.muted, fontSize: 13, lineHeight: 18, marginTop: 3 },
  profileDivider: { height: 1, backgroundColor: '#E7EEF7', marginVertical: 16 },
  profileSchoolRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 5 },
  profileInfoIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#E9F3FF', alignItems: 'center', justifyContent: 'center' },
  profileInfoCopy: { flex: 1, minWidth: 0 },
  profileInfoLabel: { color: C.muted, fontSize: 11, lineHeight: 15 },
  profileInfoValue: { color: C.dark, fontSize: 14, lineHeight: 20, fontWeight: '800', marginTop: 2 },
  profileCardHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginBottom: 18 },
  profileCardTitle: { color: C.dark, fontSize: 17, lineHeight: 22, fontWeight: '900' },
  profileSecurityHint: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  profileFieldGroup: { marginBottom: 14 },
  profileFieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 7 },
  profileFieldLabel: { color: C.dark, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  profileInputWrap: { minHeight: 50, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DCE6F3', borderRadius: 13, backgroundColor: C.white, paddingLeft: 13, paddingRight: 5 },
  profileInputWrapFocused: { borderColor: '#047857', borderWidth: 1.5, backgroundColor: '#FBFDFF' },
  profileInput: { flex: 1, minWidth: 0, minHeight: 48, color: C.dark, fontFamily: fontFamilies.regular, fontSize: 14, paddingVertical: 10 },
  profilePasswordVisibility: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  profileValidation: { color: '#B45309', fontSize: 12, lineHeight: 17, marginTop: -5, marginBottom: 9 },
  profilePasswordButton: { minHeight: 52, borderRadius: 14, overflow: 'hidden', marginTop: 5 },
  profilePasswordButtonDisabled: { opacity: 0.85 },
  profilePasswordButtonGradient: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 14 },
  profilePasswordButtonText: { color: C.white, fontSize: 14, lineHeight: 20, fontWeight: '800' },
  profileLogoutButton: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.white, borderWidth: 1, borderColor: '#F2D9D9', borderRadius: 18, paddingHorizontal: 16, marginTop: 1, marginBottom: 12, ...cardShadow },
  profileLogoutIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#FFF0F0', alignItems: 'center', justifyContent: 'center' },
  profileLogoutText: { color: '#DC2626', fontSize: 14, fontWeight: '800' },
  successMessage: { color: C.green, fontSize: 13, lineHeight: 19, marginTop: 8 },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  metric: { flexBasis: '47%', flexGrow: 1, minWidth: 135, minHeight: 112, backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 14, ...cardShadow },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metricIcon: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 9 },
  metricLabel: { fontSize: 12, color: C.muted, marginBottom: 5, lineHeight: 17 },
  metricValue: { fontSize: 16, fontWeight: '800', color: C.dark, flexShrink: 1 },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  shortcutCard: { flexBasis: '47%', flexGrow: 1, minWidth: 150, minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, borderRadius: 18, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, ...cardShadow },
  shortcutIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  shortcutGlyph: { fontSize: 19, fontWeight: '800' },
  shortcutTitle: { fontSize: 13, fontWeight: '800', color: C.dark },
  shortcutSub: { fontSize: 11, color: C.muted, marginTop: 3, lineHeight: 15 },
  shortcutArrow: { fontSize: 23, color: C.muted },

  studentRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#EAF0F6', paddingHorizontal: 3, paddingVertical: 9 },
  studentSelected: { backgroundColor: '#EDF5FF' },
  studentAvatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center' },
  studentProfile: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 4, marginBottom: 16 },
  studentProfileAvatar: { width: 58, height: 58, borderRadius: 21, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center' },
  studentProfileInitial: { color: C.green, fontSize: 18, fontWeight: '800' },
  studentProfileName: { fontSize: 18, color: C.dark, fontWeight: '800' },
  studentProfileMeta: { fontSize: 12, color: C.muted, marginTop: 4 },
  studentInitial: { color: C.green, fontSize: 12, fontWeight: '800' },
  studentName: { fontSize: 14, fontWeight: '800', color: C.dark },
  studentMeta: { fontSize: 12, color: C.muted, marginTop: 4, lineHeight: 17 },
  chevron: { fontSize: 24, color: C.muted, paddingHorizontal: 5 },
  noBorder: { borderBottomWidth: 0 },
  empty: { fontSize: 14, color: C.muted, textAlign: 'center', padding: 20, lineHeight: 20 },
  listRow: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EAF0F6' },
  listTitle: { fontSize: 14, color: C.dark, fontWeight: '700', lineHeight: 20, flexShrink: 1 },
  listMeta: { fontSize: 12, color: C.muted, marginTop: 5, lineHeight: 18 },
  methodRow: { borderBottomWidth: 1, borderBottomColor: '#EAF0F6', paddingVertical: 13 },
  methodNet: { fontSize: 13, fontWeight: '800', color: C.green, marginTop: 5 },
  chartRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#EAF0F6' },
  chartTrack: { height: 10, flex: 0.8, borderRadius: 6, backgroundColor: '#EAF0F6', overflow: 'hidden' },
  chartBar: { height: '100%', backgroundColor: '#4D85D8', borderRadius: 6 },
  financeTotal: { backgroundColor: C.blue, borderRadius: 20, padding: 20, marginBottom: 14 },
  financeTotalLabel: { fontSize: 11, letterSpacing: 0.8, fontWeight: '800', color: '#D7E8FF' },
  financeTotalValue: { fontSize: 28, fontWeight: '900', color: C.white, marginTop: 9 },
  financeTotalFoot: { fontSize: 13, color: '#E2EEFF', marginTop: 7 },
  periodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  pill: { minHeight: 42, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22, backgroundColor: colors.light.primarySoft, justifyContent: 'center' },
  pillActive: { backgroundColor: C.blue },
  pillText: { fontSize: 12, fontWeight: '700', color: C.muted },
  pillTextActive: { color: C.white },
  activityRow: { minHeight: 68, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#EAF0F6', paddingVertical: 8 },
  activityMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#E8F1FC', alignItems: 'center', justifyContent: 'center' },
  activityMarkText: { fontWeight: '800', color: C.green, fontSize: 15 },
  activityTitle: { fontSize: 13, fontWeight: '700', color: C.text },
  activityDetail: { fontSize: 11, color: C.muted, marginTop: 4, lineHeight: 16 },
  activityAmount: { maxWidth: '44%', fontSize: 12, fontWeight: '800', color: C.dark, textAlign: 'right' },
  loadingInline: { minHeight: 110, alignItems: 'center', justifyContent: 'center', padding: 18 },



  /* =========================================================
     LOGIN SCREEN — CAMPUSFLOW PREMIUM BLUE
  ========================================================= */

  loginViewport: {
    flex: 1,
    backgroundColor: C.canvas,
  },

  loginRoot: {
    flexGrow: 1,
    position: 'relative',
    paddingTop: 78,
    paddingBottom: 86,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },

  loginBody: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    zIndex: 1,
  },

  /* DECORATIVE WAVES */

  loginTopWaves: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 112,
  },

  loginBottomWaves: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 95,
  },

  /* BRAND */

  loginBrand: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    paddingTop: 3,
  },

  loginBrandImage: {
    width: 280,
    maxWidth: '92%',
    height: 84,
  },
  loginDarkBrand: { width: '100%', minHeight: 82, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  loginDarkBrandIcon: { width: 58, height: 58, borderRadius: 17 },
  loginDarkBrandText: { fontSize: 26, lineHeight: 34, fontWeight: '900', letterSpacing: -0.7, flexShrink: 1 },
  loginDarkBrandCampus: { color: C.white },
  loginDarkBrandFlow: { color: '#10B981' },

  loginBrandSub: {
    color: '#16365E',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 3,
    textAlign: 'center',
  },

  /* WELCOME */

  loginWelcome: {
    marginBottom: 19,
    paddingHorizontal: 3,
  },

  loginWelcomeTitle: {
    color: '#0B2149',
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '900',
    letterSpacing: -0.7,
  },

  loginWelcomeText: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 4,
    fontWeight: '400',
  },

  /* FORM CARD */

  loginForm: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 17,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: '#E7EFF9',

    ...Platform.select({
      ios: {
        shadowColor: '#24466F',
        shadowOpacity: 0.08,
        shadowRadius: 18,
        shadowOffset: {
          width: 0,
          height: 7,
        },
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },

  /* FORM FIELDS */

  loginFieldGroup: {
    marginBottom: 20,
  },

  loginLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 9,
  },

  loginFieldLabel: {
    flexShrink: 1,
    color: C.dark,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
  },

  loginField: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D5E0EE',
    backgroundColor: '#FBFDFF',
    paddingHorizontal: 14,
  },

  loginFieldFocused: {
    borderColor: C.blue,
    backgroundColor: '#FFFFFF',
  },

  loginInput: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    minWidth: 0,
    minHeight: 50,
    color: C.dark,
    fontSize: 14,
    paddingVertical: 12,
    paddingHorizontal: 0,
  },

  loginPasswordToggle: {
    width: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -7,
    borderRadius: 10,
  },

  /* LOGIN BUTTON */

  loginButton: {
    width: '100%',
    minHeight: 64,
    borderRadius: 17,
    marginTop: 5,
    ...Platform.select({
      ios: { shadowColor: C.blue, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
      android: { elevation: 4 },
      default: {},
    }),
  },

  loginButtonGradient: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 17,
    overflow: 'hidden',
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    textAlign: 'center',
    flexShrink: 1,
  },

  /* SECURITY NOTE */

  loginSecureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 2,
  },

  loginSecureText: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 17,
    flexShrink: 1,
    textAlign: 'center',
  },

  /* SCHOOL ILLUSTRATION */

  loginIllustration: {
    width: '100%',
    aspectRatio: 360 / 190,
    alignSelf: 'center',
    maxWidth: 390,
    marginTop: 22,
    marginBottom: 5,
  },
  loginIllustrationDark: { opacity: 0.88 },


  loginBrandIcon: { width: 64, height: 64, borderRadius: 21, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  loginBrandName: { color: '#111F49', fontSize: 24, lineHeight: 30, fontWeight: '900', letterSpacing: -0.4 },
  loginSky: { ...StyleSheet.absoluteFillObject, backgroundColor: '#EEF6FF' },
  loginCloud: { position: 'absolute', width: 52, height: 13, borderRadius: 10, backgroundColor: '#FFFFFF' },
  loginCloudLeft: { top: 35, left: '13%' },
  loginCloudRight: { top: 53, right: '12%', width: 40, opacity: 0.85 },
  loginSun: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: '#F7D875', top: 24, right: '25%' },
  loginSchoolFront: { width: 158, height: 82, position: 'absolute', bottom: 25, alignSelf: 'center', backgroundColor: '#FFFFFF', borderColor: '#BCD2F0', borderWidth: 1, borderTopLeftRadius: 5, borderTopRightRadius: 5, alignItems: 'center' },
  loginSchoolRoof: { position: 'absolute', top: -18, width: 0, height: 0, borderLeftWidth: 80, borderRightWidth: 80, borderBottomWidth: 20, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#3679D5' },
  loginSchoolSign: { position: 'absolute', top: 4, paddingHorizontal: 12, paddingVertical: 2, borderRadius: 4, backgroundColor: '#FFF8DE' },
  loginSchoolSignText: { color: '#273B60', fontSize: 8, letterSpacing: 0.8, fontWeight: '900' },
  loginSchoolDoor: { width: 24, height: 43, position: 'absolute', bottom: 0, alignSelf: 'center', backgroundColor: '#C8DFFF', borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  loginSchoolWindow: { width: 25, height: 23, position: 'absolute', top: 33, backgroundColor: '#C8E4FF', borderWidth: 2, borderColor: '#FFFFFF', borderRadius: 3 },
  loginSchoolWindowLeft: { left: 15 },
  loginSchoolWindowRight: { right: 15 },
  loginSchoolBase: { height: 4, position: 'absolute', bottom: -4, left: -7, right: -7, backgroundColor: '#8FB1DC', borderRadius: 2 },
  loginTree: { position: 'absolute', bottom: 24, width: 43, height: 76, alignItems: 'center' },
  loginTreeLeft: { left: '12%' },
  loginTreeRight: { right: '12%', transform: [{ scale: 0.82 }] },
  loginTreeTop: { width: 42, height: 42, borderRadius: 22, backgroundColor: '#83C889', borderWidth: 4, borderColor: '#A5D99D' },
  loginTreeTrunk: { width: 8, height: 25, backgroundColor: '#B98D61', marginTop: -1 },
  loginGround: { height: 24, position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#A6DDA6', borderTopLeftRadius: 50, borderTopRightRadius: 50 },
  authRoot: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 26, backgroundColor: C.white },
  authCard: { width: '100%', maxWidth: 460, alignSelf: 'center', backgroundColor: C.white, borderRadius: 26, padding: 22, borderWidth: 1, borderColor: '#EAF0F7', ...cardShadow },
  authBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  authBrandText: { fontSize: 19, fontWeight: '800', color: C.dark },
  authBrandSub: { fontSize: 9, color: C.muted, letterSpacing: 1.2, marginTop: 4, fontWeight: '700' },
  authAccentImage: { width: 48, height: 48, borderRadius: 15 },
  authAccent: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  authAccentText: { fontSize: 25, color: C.white, fontWeight: '900' },
  authHeading: { fontSize: 27, lineHeight: 33, color: C.dark, fontWeight: '800', marginBottom: 8 },
  authDescription: { fontSize: 14, lineHeight: 21, color: C.muted, marginBottom: 22 },
  connectionHero: { marginBottom: 12 },
  authHeroIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.light.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  connectionMark: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.softGreen, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  connectionMarkText: { fontSize: 28, fontWeight: '900', color: C.green },
  label: { fontSize: 13, fontWeight: '700', color: C.dark, marginBottom: 8, marginTop: 10 },
  help: { fontSize: 12, lineHeight: 18, color: C.muted, marginTop: 5 },
  serverHint: { fontSize: 12, color: C.green, marginTop: 10 },
  serverCard: { borderRadius: 13, borderWidth: 1, borderColor: C.border, backgroundColor: '#F7FAFE', padding: 13, marginBottom: 8 },
  serverLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1, color: C.muted },
  authSecurityBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.light.primarySoft, marginBottom: 10 },
  authSecurityDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#5DBB91' },
  authSecurityText: { color: C.dark, fontSize: 11, fontWeight: '700' },
  authField: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 15, borderWidth: 1, borderColor: '#D8E4F2', backgroundColor: C.white, marginBottom: 7, paddingHorizontal: 14 },
  authFieldInput: { flex: 1, minWidth: 0, minHeight: 52, paddingVertical: 12, fontFamily: fontFamilies.regular, fontSize: 15, color: C.text },
  passwordToggle: { minHeight: 42, justifyContent: 'center', paddingLeft: 10, paddingRight: 2 },
  passwordToggleText: { color: C.green, fontSize: 12, fontWeight: '800' },
  authErrorBox: { backgroundColor: '#FFF1EE', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 3, marginTop: 5 },
  authSecureNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginTop: 17, paddingTop: 15, borderTopWidth: 1, borderTopColor: C.border },
  authSecureIcon: { color: C.green, fontSize: 15, fontWeight: '900' },
  authSecureText: { flex: 1, color: C.muted, fontSize: 11, lineHeight: 17 },
  authFooter: { maxWidth: 520, alignSelf: 'center', marginTop: 16, color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
  primaryButton: { minHeight: 52, borderRadius: 13, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12, marginTop: 16 },
  primaryText: { color: C.white, fontSize: 15, fontWeight: '800', textAlign: 'center' },
  disabledButton: { opacity: 0.55 },
  secondaryButton: { minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10, marginTop: 10 },
  secondaryText: { color: C.dark, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  dangerText: { color: C.danger, fontSize: 13, fontWeight: '700' },
  error: { color: C.danger, fontSize: 13, lineHeight: 19, marginTop: 8 },
  errorBanner: { width: '100%', maxWidth: 1120, alignSelf: 'center', marginHorizontal: 16, marginBottom: 8, backgroundColor: '#FFF0ED', borderRadius: 13, padding: 13 },
  privacyNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#EDF6F1', borderRadius: 14, padding: 14, marginTop: 18 },
  privacyIcon: { color: C.green, fontWeight: '800', fontSize: 16 },
  privacyText: { flex: 1, fontSize: 12, lineHeight: 18, color: C.dark },
  portalWrap: { flex: 1, width: '100%', maxWidth: 1120, alignSelf: 'center' },
  portalBack: { minHeight: 48, padding: 14, backgroundColor: C.white, justifyContent: 'center' },
  portalBackText: { color: C.green, fontWeight: '700', fontSize: 14 },
});

let activeDarkTheme = false;

/** Called by the app shell before rendering so every screen shares the selected palette. */
export function setThemeMode(dark: boolean) {
  activeDarkTheme = dark;
}

/** Current app theme for shared primitives that are not passed an explicit screen theme. */
export function isDarkModeActive() {
  return activeDarkTheme;
}

function darkPastelSurface(hex: string) {
  const match = /^#([0-9A-F]{6})$/i.exec(hex);
  if (!match) return hex;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(match[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), lightness = (max + min) / 2;
  if (lightness < 0.68) return hex;
  const delta = max - min;
  let hue = 0;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  const darkLightness = 0.22;
  const chroma = (1 - Math.abs(2 * darkLightness - 1)) * Math.min(Math.max(saturation, 0.24), 0.58);
  const section = hue / 60;
  const x = chroma * (1 - Math.abs((section % 2) - 1));
  const rgb = section < 1 ? [chroma, x, 0] : section < 2 ? [x, chroma, 0] : section < 3 ? [0, chroma, x] : section < 4 ? [0, x, chroma] : section < 5 ? [x, 0, chroma] : [chroma, 0, x];
  const m = darkLightness - chroma / 2;
  return `#${rgb.map(value => Math.round((value + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** Resolve feature icon colors against the globally selected palette. */
export function resolveIconColor(color: string) {
  if (!activeDarkTheme) return color;
  const normalized = color.toUpperCase();
  const known: Record<string, string> = {
    '#047857': '#34D399', '#065F46': '#6EE7B7', '#0756E8': '#34D399', '#0756FF': '#34D399', '#0753C8': '#34D399', '#0642A8': '#34D399', '#1688EB': '#6EE7B7', '#2563EB': '#60A5FA', '#1E40AF': '#60A5FA', '#0043B8': '#6EE7B7', '#1264D8': '#75AFFF', '#1479C9': '#69B6F2', '#00B8F5': '#6EE7B7', '#38BDF8': '#6EE7B7',
    '#E23D52': '#FF8795', '#DC2626': '#FF8282', '#C44955': '#FF8795', '#B3414D': '#FF929B', '#18A66A': '#5CDB9E', '#16A34A': '#59D995', '#258A62': '#69D8A5', '#EE851B': '#FFB35B', '#BC8B22': '#F3C66A', '#087EA4': '#59CDE1', '#3C63D8': '#91A8FF', '#375889': '#AFC8EE', '#536F99': '#AFC8EE', '#465775': C.navDarkIcon, '#64748B': '#AAB8CB', '#718096': '#AAB8CB', '#8A98AB': '#AAB8CB', '#D97706': '#FBBF24',
  };
  if (known[normalized]) return known[normalized];
  if (normalized === '#FFFFFF' || normalized === '#FFF') return color;
  const match = /^#([0-9A-F]{6})$/i.exec(normalized);
  if (!match) return color;
  const channels = [0, 2, 4].map(i => parseInt(match[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(...channels), min = Math.min(...channels);
  if ((max + min) / 2 > 0.58) return color;
  const factor = 0.68 / Math.max(max, 0.01);
  return '#' + channels.map(value => Math.round(Math.min(1, value * factor) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Darken pastel icon backplates while preserving their functional hue. */
export function resolveIconBackground(color: string) {
  if (!activeDarkTheme) return color;
  const known: Record<string, string> = {
    '#D1FAE5': colors.dark.primarySoft, '#ECFDF5': colors.dark.primarySoft, '#EFF6FF': '#1A3049', '#DBEAFE': '#1A3049',
    '#FFF0F1': '#452A34', '#E8F8EF': '#1D3A30', '#E6F5EE': '#1D3A30', '#FFF4E8': '#45372A',
    '#E9F6FF': '#1F394B', '#E7F8FC': '#1D3A43', '#EDF3FA': '#293647', '#DDF6FF': '#1D3A43',
  };
  return known[color.toUpperCase()] ?? darkPastelSurface(color);
}

const colorMap: Record<string, string> = {
  '#FFFFFF': '#1B2638', '#FFF': '#101F36', '#FBFDFF': '#101F36', '#F8FCFF': '#101F36',
  '#F8FAFD': '#101827', '#F8FAFC': '#101827', '#F3F7FC': '#101827', '#F5F8FD': '#101827', '#F7FAFE': '#101827', '#F7FAFF': '#101827', '#F5F9FF': '#152033',
  '#E2E8F0': colors.dark.border, '#E2EAF5': colors.dark.border, '#E7EDF7': colors.dark.border, '#EAF0F6': colors.dark.border, '#EDF1F6': colors.dark.border, '#EDF4FC': '#152033', '#D1FAE5': colors.dark.primarySoft, '#E6F5EE': '#1D3A30',
  '#047857': '#34D399', '#065F46': '#6EE7B7', '#10B981': '#6EE7B7', '#2563EB': '#60A5FA', '#3C63D8': '#91A8FF', '#0756E8': '#34D399', '#0756FF': '#34D399', '#0753C8': '#34D399', '#1688EB': '#6EE7B7', '#1E40AF': '#60A5FA', '#102043': '#FFFFFF', '#0F2342': '#FFFFFF', '#0B2149': '#FFFFFF', '#16365E': '#D6E0EE', '#25364E': '#D6E0EE', '#64748B': colors.dark.textSecondary, '#8493A8': colors.dark.textSecondary, '#465775': '#C1D0E5', '#253750': '#D6E0EE', '#24364E': '#D6E0EE', '#4E6480': colors.dark.textSecondary, '#59769E': colors.dark.textSecondary, '#687A92': colors.dark.textSecondary, '#258A62': '#69D8A5',
};

function darkenStyle(style: Record<string, unknown>) {
  const result = { ...style } as Record<string, unknown>;
  for (const key of ['backgroundColor', 'borderColor', 'borderTopColor', 'borderBottomColor', 'color']) {
    const value = result[key];
    if (typeof value !== 'string') continue;
    const normalized = value.toUpperCase();
    // White foregrounds on brand buttons and banners must stay white.
    if (key === 'color' && (normalized === '#FFFFFF' || normalized === '#FFF')) continue;
    if (key === 'color' && normalized === '#10243E') { result[key] = '#FFFFFF'; continue; }
    if (colorMap[normalized]) {
      result[key] = key === 'backgroundColor' ? resolveIconBackground(colorMap[normalized]) : colorMap[normalized];
      continue;
    }
    const match = /^#([0-9A-F]{6})$/i.exec(value);
    if (!match) continue;
    const hex = match[1];
    const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    const max = Math.max(...channels);
    const min = Math.min(...channels);
    const luminance = channels.reduce((sum, channel) => sum + channel, 0) / 3;
    const saturation = max === 0 ? 0 : (max - min) / max;
    if (key === 'backgroundColor' && luminance > 0.93 && saturation < 0.12) result[key] = '#1B2638';
    else if (key === 'backgroundColor' && luminance > 0.58) result[key] = darkPastelSurface(value);
    else if (['borderColor', 'borderTopColor', 'borderBottomColor'].includes(key) && luminance > 0.52 && saturation < 0.2) result[key] = colors.dark.border;
    else if (key === 'color' && luminance < 0.42 && saturation < 0.22) result[key] = colors.dark.textSecondary;
  }
  return result;
}

export function makeThemeStyleSheet<T extends Record<string, unknown>>(light: T) {
  const dark = StyleSheet.create(Object.fromEntries(Object.keys(light).map(key => [
    key,
    darkenStyle(StyleSheet.flatten(light[key as keyof T] as never) as Record<string, unknown>),
  ])) as Record<keyof T, object>);
  return new Proxy(light, {
    get(target, property: string | symbol) {
      return Reflect.get(activeDarkTheme ? dark : target, property);
    },
  });
}

const darkStyles = StyleSheet.create(Object.fromEntries(Object.keys(lightStyles).map(key => [
  key,
  darkenStyle(StyleSheet.flatten(lightStyles[key as keyof typeof lightStyles]) as Record<string, unknown>),
])) as Record<keyof typeof lightStyles, object>);

/** Style ids resolve to the active shared palette on every screen render. */
export const styles = new Proxy(lightStyles, {
  get(target, property: string | symbol) {
    const current = activeDarkTheme ? darkStyles : target;
    return Reflect.get(current, property);
  },
});

