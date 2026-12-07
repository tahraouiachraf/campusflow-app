import { Platform, StyleSheet } from 'react-native';

import { C, brandGradient, brandGradientLight, cardShadow, radii, spacing, tones, typography } from './theme/tokens';
export { C, brandGradient, brandGradientLight, radii, spacing, tones, typography } from './theme/tokens';


const homeWelcomePalettes = {
  light: {
    darkMode: false,
    gradient: brandGradientLight,
    title: '#0F2342', description: '#526783', border: '#FFFFFF', accent: '#0753C8',
    decoration: 'rgba(255,255,255,0.38)', decorationSecondary: 'rgba(255,255,255,0.24)',
    illustration: { page: '#FFFFFF', pageShade: '#D7E9FF', pageLine: '#8BAED8', cover: '#0753C8', coverDark: '#0642A8', cap: '#0753C8', capLight: '#1688EB', capDark: '#0642A8', tassel: '#F2B84B', detail: '#3B82D4', glow: '#FFFFFF' },
  },
  dark: {
    darkMode: true,
    gradient: ['#142B49', '#1B3D68'] as const,
    title: '#F1F5F9', description: '#B4C7E0', border: '#29486D', accent: '#60A5FA',
    decoration: 'rgba(96,165,250,0.15)', decorationSecondary: 'rgba(96,165,250,0.09)',
    illustration: { page: '#E8F1FC', pageShade: '#AFC8E8', pageLine: '#6C8DB7', cover: '#2E70B7', coverDark: '#1B4E86', cap: '#276CB2', capLight: '#60A5FA', capDark: '#173D6C', tassel: '#F2C46D', detail: '#8FC2FF', glow: '#83B9F5' },
  },
} as const;

/** Shared theme tokens for the welcome banner and its matching vector artwork. */
export function getHomeWelcomePalette() {
  return activeDarkTheme ? homeWelcomePalettes.dark : homeWelcomePalettes.light;
}

export function getLoadingPalette() {
  return activeDarkTheme
    ? { skeleton: '#26364C', reflection: '#384C66', surface: '#192538', border: '#2B3B51' }
    : { skeleton: '#E3EAF4', reflection: '#F4F7FC', surface: '#FFFFFF', border: '#E2EAF5' };
}

export function getMenuAccountPalette(darkMode: boolean) {
  const header = getHeaderPalette(darkMode);
  return darkMode
    ? { gradient: header.gradient, title: '#F1F5F9', subtitle: '#C4D5EE', border: 'rgba(196,213,238,0.18)', decoration: 'rgba(196,213,238,0.035)', decorationStrong: 'rgba(196,213,238,0.055)', avatarRing: 'rgba(241,245,249,0.34)', avatarBackground: 'rgba(96,165,250,0.16)', avatarIcon: '#D5E6FC', chevronBackground: 'rgba(241,245,249,0.08)', chevronBorder: 'rgba(241,245,249,0.16)', shadow: '#07182D' }
    : { gradient: header.gradient, title: '#FFFFFF', subtitle: '#D6E5FF', border: 'rgba(255,255,255,0.18)', decoration: 'rgba(255,255,255,0.035)', decorationStrong: 'rgba(255,255,255,0.055)', avatarRing: 'rgba(255,255,255,0.42)', avatarBackground: 'rgba(255,255,255,0.13)', avatarIcon: '#FFFFFF', chevronBackground: 'rgba(255,255,255,0.09)', chevronBorder: 'rgba(255,255,255,0.18)', shadow: '#17376F' };
}

/** Shared, subdued blue palette for the global header and the StatusBar area behind it. */
export function getHeaderPalette(darkMode: boolean) {
  return darkMode
    ? { gradient: ['#1E3A5F', '#172554'] as const, actionBackground: 'rgba(255,255,255,0.075)', actionBorder: 'rgba(255,255,255,0.16)', metadataBackground: 'rgba(7,18,40,0.17)', metadataBorder: 'rgba(255,255,255,0.13)', wave: 'rgba(255,255,255,0.055)', statusBase: '#1E3A5F' }
    : { gradient: ['#2563EB', '#1E40AF'] as const, actionBackground: 'rgba(255,255,255,0.12)', actionBorder: 'rgba(255,255,255,0.22)', metadataBackground: 'rgba(10,46,112,0.12)', metadataBorder: 'rgba(255,255,255,0.17)', wave: 'rgba(255,255,255,0.07)', statusBase: '#2563EB' };
}
export function getOnboardingPalette(darkMode: boolean) {
  return darkMode
    ? { background: '#0F172A', surface: '#1E293B', softSurface: '#172338', title: '#F8FAFC', muted: '#CBD5E1', accent: '#60A5FA', border: '#334155', buttonGradient: ['#3B82F6', '#1D4ED8'] as const, decoration: 'rgba(96,165,250,0.07)', decorationLine: 'rgba(191,219,254,0.11)', phoneShadow: '#0B1220', phoneNotch: '#475569', iconSurface: '#213754', pillSurface: 'rgba(30,41,59,0.86)', pillText: '#D8E8FF', pillDot: '#60A5FA', track: '#475569', shadow: '#07111F' }
    : { background: '#F4F7FC', surface: C.white, softSurface: '#FFFFFF', title: '#0F172A', muted: '#64748B', accent: '#2563EB', border: '#E2E8F0', buttonGradient: ['#2563EB', '#1E40AF'] as const, decoration: 'rgba(37,99,235,0.07)', decorationLine: 'rgba(37,99,235,0.12)', phoneShadow: '#C8D9F2', phoneNotch: '#CBD5E1', iconSurface: '#DBEAFE', pillSurface: 'rgba(255,255,255,0.82)', pillText: '#345477', pillDot: '#2563EB', track: '#D6E0EE', shadow: '#24466F' };
}
export type OnboardingPalette = ReturnType<typeof getOnboardingPalette>;
export function getMessagesPalette(darkMode: boolean) {
  return darkMode
    ? { background: '#101827', surface: '#192538', softSurface: '#152033', selectedSurface: '#213754', title: '#F1F5F9', muted: '#A4B5CB', accent: '#60A5FA', border: '#2B3B51', unreadSurface: '#1B2C43', decoration: 'rgba(96,165,250,0.10)', shadow: '#07182D', error: '#FF9B9B' }
    : { background: C.canvas, surface: C.white, softSurface: '#F8FAFE', selectedSurface: C.navActive, title: C.dark, muted: C.muted, accent: C.blue, border: C.border, unreadSurface: '#F2F7FF', decoration: 'rgba(7,83,200,0.08)', shadow: '#24466F', error: '#B42332' };
}
export type MessagesPalette = ReturnType<typeof getMessagesPalette>;
export function getSchoolPalette(darkMode: boolean) {
  return darkMode
    ? { background: '#101827', surface: '#192538', surfaceSoft: '#152033', border: '#2B3B51', title: '#F1F5F9', muted: '#A4B5CB', accent: '#60A5FA', iconBlueBg: '#203653', iconTealBg: '#173B42', iconAmberBg: '#44391F', iconVioletBg: '#302C4A', success: '#65D6A4', successBg: '#15372F', danger: '#FF9B9B', dangerBg: '#44272F', warning: '#F7BD61', warningBg: '#44351F', info: '#8FC2FF', infoBg: '#1D3450', shadow: '#07182D', error: '#FF9B9B' }
    : { background: C.canvas, surface: C.white, surfaceSoft: '#F8FAFE', border: C.border, title: C.dark, muted: C.muted, accent: C.blue, iconBlueBg: '#EAF2FF', iconTealBg: '#E6F7F5', iconAmberBg: '#FFF4DB', iconVioletBg: '#EEF1FF', success: '#18855A', successBg: '#E7F6EE', danger: '#B42332', dangerBg: '#FFF0F1', warning: '#A66B0A', warningBg: '#FFF4E2', info: '#0753C8', infoBg: '#EAF2FF', shadow: '#24466F', error: '#B42332' };
}
export type SchoolPalette = ReturnType<typeof getSchoolPalette>;
export function getStudentsPalette(darkMode: boolean) {
  return darkMode
    ? { background: '#101827', surface: '#192538', surfaceSoft: '#152033', border: '#2B3B51', title: '#F1F5F9', muted: '#A4B5CB', accent: '#60A5FA', iconSurface: '#213754', shadow: '#07182D', error: '#FF9B9B' }
    : { background: C.canvas, surface: C.white, surfaceSoft: '#F8FAFE', border: C.border, title: C.dark, muted: C.muted, accent: C.blue, iconSurface: C.navActive, shadow: '#24466F', error: '#B42332' };
}
export type StudentsPalette = ReturnType<typeof getStudentsPalette>;
export function getLoginPalette(darkMode: boolean) {
  return darkMode
    ? { background: getBrandBackgroundPalette(true).base, card: '#1B2636', field: '#151E2D', border: '#334155', title: '#FFFFFF', fieldLabel: '#F1F5F9', inputText: '#FFFFFF', flow: '#60A5FA', secondary: '#AABBD0', placeholder: '#94A3B8', primary: '#60A5FA', focusField: '#192538', button: ['#1688EB', '#0756CD'] as const, buttonDisabled: ['#647B98', '#536B8A'] as const, decoration: 'rgba(96,165,250,0.06)', illustration: 'rgba(96,165,250,0.10)', shadow: '#07182D', secure: '#56C58A' }
    : { background: getBrandBackgroundPalette(false).base, card: '#FFFFFF', field: '#F5F8FC', border: '#E2E8F0', title: '#10243E', fieldLabel: '#10243E', inputText: '#10243E', flow: '#1688EB', secondary: '#64748B', placeholder: '#64748B', primary: '#0756CD', focusField: '#FFFFFF', button: ['#1688EB', '#0756CD'] as const, buttonDisabled: ['#647B98', '#536B8A'] as const, decoration: 'rgba(7,86,205,0.045)', illustration: '#DBEAFE', shadow: '#24466F', secure: '#16A34A' };
}

/** Color tokens for the reusable animated brand backdrop used by auth and onboarding. */
const brandBackgroundPalettes = {
  light: { base: ['#E2EEFF', '#F8FAFF', '#FFFFFF', '#EAF3FF'], orb: ['#60A5FA55', '#0756CD14'], small: ['#1688EB30', '#60A5FA12'], ring: '#60A5FA55', glow: '#60A5FA18', dot: '#1688EB66' },
  dark: { base: ['#142E56', '#111B2D', '#101727', '#16325A'], orb: ['#2563EB55', '#0756CD18'], small: ['#1688EB40', '#60A5FA12'], ring: '#60A5FA44', glow: '#2563EB25', dot: '#60A5FA88' },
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
  homeHeaderAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#EAF2FF', borderWidth: 2, borderColor: '#B8DFFF', overflow: 'hidden', padding: 2 },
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
  familyIcon: { backgroundColor: '#EAF2FF' },
  schoolIcon: { backgroundColor: '#EAF2FF' },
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
  timetableRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#EAF0F6' },
  scheduleModeRow: { flexDirection: 'row', padding: 4, marginBottom: 12, borderRadius: 14, backgroundColor: '#EDF4FC' },
  scheduleModeButton: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  scheduleModeButtonActive: { backgroundColor: C.white, shadowColor: '#0F2342', shadowOpacity: 0.08, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  scheduleModeText: { color: C.muted, fontSize: 13, fontWeight: '600' },
  scheduleModeTextActive: { color: C.blue, fontWeight: '800' },
  scheduleDayList: { gap: 8, paddingBottom: 12 },
  scheduleDayChip: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 17, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  scheduleDayChipActive: { borderColor: C.blue, backgroundColor: '#E6F1FF' },
  scheduleDayText: { color: C.muted, fontSize: 12, fontWeight: '600' },
  scheduleDayTextActive: { color: C.blue, fontWeight: '800' },
  timetableTime: { minWidth: 84, minHeight: 54, paddingHorizontal: 8, borderRadius: 13, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' },
  timetableDay: { color: C.blue, fontSize: 11, lineHeight: 16, fontWeight: '800', textAlign: 'center' },
  timetableHours: { color: '#526783', fontSize: 10, lineHeight: 14, fontWeight: '700', marginTop: 2 },
  timetableDetails: { flex: 1, minWidth: 0 },
  timetableMarker: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#F1F6FF', alignItems: 'center', justifyContent: 'center' },
  timetableEmpty: { minHeight: 184, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 22, borderRadius: 18, backgroundColor: '#F7FAFF', borderWidth: 1, borderColor: '#E3ECFA' },
  timetableEmptyIcon: { width: 58, height: 58, borderRadius: 19, backgroundColor: '#E5F0FF', alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  timetableEmptyTitle: { color: C.dark, fontSize: 15, lineHeight: 21, fontWeight: '800', textAlign: 'center' },
  timetableEmptyText: { maxWidth: 270, color: C.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  homeWelcomeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, marginBottom: 22, gap: 12 },
  homeGreeting: { fontSize: 14, color: C.muted, fontWeight: '600' },
  homeName: { fontSize: 23, lineHeight: 30, color: C.dark, fontWeight: '800', marginTop: 2 },
  homeAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.white, ...cardShadow },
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
  homeTileBlue: { backgroundColor: '#E7F1FF' },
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
  homeEmptyIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' },
  homeSectionSubtitle: { color: C.muted, fontSize: 10, marginTop: 3 },
  homeQuickGrid: { width: '100%', marginBottom: 24 },
  homeQuickCard: { width: '100%', height: 116, paddingHorizontal: 6, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', borderRadius: radii.card, borderWidth: 1, borderColor: '#E5ECF6', backgroundColor: C.white, ...cardShadow },
  homeQuickIcon: { width: 52, height: 52, borderRadius: 17, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  homeQuickLabel: { color: C.dark, fontSize: 11, lineHeight: 15, fontWeight: '800', textAlign: 'center', maxWidth: '100%' },
  homeQuickBadge: { position: 'absolute', right: -4, top: -4, minWidth: 17, height: 17, borderRadius: 9, paddingHorizontal: 3, backgroundColor: '#E53E3E', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.white },
  homeQuickBadgeText: { color: C.white, fontSize: 8, lineHeight: 10, fontWeight: '900' },
  homeSeeAll: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 2 },
  homeSeeAllText: { color: C.blue, fontSize: 11, fontWeight: '800' },
  homeClassList: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radii.card, paddingHorizontal: 13, overflow: 'hidden', ...cardShadow },
  homeClassRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: '#EDF1F6', paddingVertical: 10 },
  homeClassRowLast: { borderBottomWidth: 0 },
  homeClassTime: { width: 47, minHeight: 47, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#EAF2FF' },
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
  studentSearchInput: { flex: 1, minWidth: 0, minHeight: 50, paddingVertical: 10, fontSize: 14, color: C.text },
  studentsHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  studentsTitle: { color: C.dark, fontSize: 17, fontWeight: '800' },
  studentsSubtitle: { color: C.muted, fontSize: 11, marginTop: 4 },
  studentsCount: { minWidth: 30, height: 28, borderRadius: 10, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  studentsCountText: { color: C.blue, fontWeight: '800', fontSize: 12 },
  studentsList: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radii.card, paddingHorizontal: 13, overflow: 'hidden', ...cardShadow },
  studentListRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#EDF1F6', paddingVertical: 11 },
  studentAvatarBlue: { backgroundColor: '#E7F1FF' },
  studentAvatarTeal: { backgroundColor: '#E5F5F4' },
  studentAvatarPink: { backgroundColor: '#FCECF2' },
  studentAvatarYellow: { backgroundColor: '#FFF5D9' },
  studentArrow: { width: 32, height: 32, borderRadius: 11, backgroundColor: '#F3F7FC', alignItems: 'center', justifyContent: 'center' },
  loadMoreButton: { minHeight: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 12, backgroundColor: '#EAF2FF' },
  loadMoreText: { color: C.blue, fontWeight: '800', fontSize: 13 },
  muted: { fontSize: 14, color: C.muted, lineHeight: 21, marginBottom: 16 },
  input: { minHeight: 52, borderRadius: 13, borderWidth: 1, borderColor: '#D8E4F2', backgroundColor: C.white, paddingHorizontal: 15, paddingVertical: 12, fontSize: 15, color: C.text, marginBottom: 12 },
  panel: { backgroundColor: C.white, borderRadius: radii.card, borderWidth: 1, borderColor: C.border, padding: spacing.card, marginBottom: spacing.section, ...cardShadow },
  panelHeading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 12, marginTop: 4 },
  sectionTitle: { fontSize: 16, lineHeight: 22, fontWeight: '800', color: C.dark, marginBottom: 10 },
  sectionHint: { fontSize: 12, color: C.muted },

  welcome: { backgroundColor: C.white, borderRadius: 22, padding: 20, flexDirection: 'row', borderWidth: 1, borderColor: C.border, alignItems: 'center', marginBottom: 20 },
  welcomeCaption: { fontSize: 11, color: C.green, fontWeight: '800', letterSpacing: 1.1 },
  welcomeTitle: { fontSize: 22, color: C.dark, fontWeight: '800', marginTop: 8 },
  welcomeSub: { color: C.muted, fontSize: 13, marginTop: 6, lineHeight: 19 },
  avatar: { width: 48, height: 48, borderRadius: 18, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  avatarText: { color: C.green, fontSize: 15, fontWeight: '800' },
  profileAvatar: { width: 62, height: 62, borderRadius: 22, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' },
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
  profileInputWrapFocused: { borderColor: '#1675DB', borderWidth: 1.5, backgroundColor: '#FBFDFF' },
  profileInput: { flex: 1, minWidth: 0, minHeight: 48, color: C.dark, fontSize: 14, paddingVertical: 10 },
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
  studentAvatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' },
  studentProfile: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 4, marginBottom: 16 },
  studentProfileAvatar: { width: 58, height: 58, borderRadius: 21, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center' },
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
  pill: { minHeight: 42, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 22, backgroundColor: '#EAF2FF', justifyContent: 'center' },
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
  loginDarkBrandFlow: { color: '#1688EB' },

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
  authHeroIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  connectionMark: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.softGreen, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  connectionMarkText: { fontSize: 28, fontWeight: '900', color: C.green },
  label: { fontSize: 13, fontWeight: '700', color: C.dark, marginBottom: 8, marginTop: 10 },
  help: { fontSize: 12, lineHeight: 18, color: C.muted, marginTop: 5 },
  serverHint: { fontSize: 12, color: C.green, marginTop: 10 },
  serverCard: { borderRadius: 13, borderWidth: 1, borderColor: C.border, backgroundColor: '#F7FAFE', padding: 13, marginBottom: 8 },
  serverLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1, color: C.muted },
  authSecurityBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20, backgroundColor: '#EAF2FF', marginBottom: 10 },
  authSecurityDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#5DBB91' },
  authSecurityText: { color: C.dark, fontSize: 11, fontWeight: '700' },
  authField: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 15, borderWidth: 1, borderColor: '#D8E4F2', backgroundColor: C.white, marginBottom: 7, paddingHorizontal: 14 },
  authFieldInput: { flex: 1, minWidth: 0, minHeight: 52, paddingVertical: 12, fontSize: 15, color: C.text },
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
    '#0753C8': '#6FAAFF', '#0043B8': '#75AFFF', '#1264D8': '#75AFFF', '#1479C9': '#69B6F2', '#1688EB': '#70C2FF',
    '#E23D52': '#FF8795', '#DC2626': '#FF8282', '#C44955': '#FF8795', '#B3414D': '#FF929B',
    '#18A66A': '#5CDB9E', '#16A34A': '#59D995', '#258A62': '#69D8A5', '#EE851B': '#FFB35B',
    '#BC8B22': '#F3C66A', '#087EA4': '#59CDE1', '#3C63D8': '#91A8FF', '#375889': '#AFC8EE', '#536F99': '#AFC8EE',
    '#465775': C.navDarkIcon, '#64748B': '#AAB8CB', '#718096': '#AAB8CB', '#8A98AB': '#AAB8CB',
  };
  if (known[normalized]) return known[normalized];
  if (normalized === '#FFFFFF' || normalized === '#FFF') return color;
  const match = /^#([0-9A-F]{6})$/i.exec(normalized);
  if (!match) return color;
  const channels = [0, 2, 4].map(i => parseInt(match[1].slice(i, i + 2), 16) / 255);
  const max = Math.max(...channels), min = Math.min(...channels);
  if ((max + min) / 2 > 0.58) return color;
  const factor = 0.68 / Math.max(max, 0.01);
  return `#${channels.map(value => Math.round(Math.min(1, value * factor) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** Darken pastel icon backplates while preserving their functional hue. */
export function resolveIconBackground(color: string) {
  if (!activeDarkTheme) return color;
  const known: Record<string, string> = {
    '#EAF2FF': '#213754', '#E7F1FD': '#213754', '#EDF2FF': '#263653', '#EAF4FF': '#213754',
    '#FFF0F1': '#452A34', '#E8F8EF': '#1D3A30', '#E6F5EE': '#1D3A30', '#FFF4E8': '#45372A',
    '#E9F6FF': '#1F394B', '#E7F8FC': '#1D3A43', '#EDF3FA': '#293647',
    '#DDF6FF': '#1D3A43',
  };
  return known[color.toUpperCase()] ?? darkPastelSurface(color);
}

const colorMap: Record<string, string> = {
  '#FFFFFF': '#1B2638', '#FFF': '#1B2638', '#FBFDFF': '#1B2638', '#F8FCFF': '#1B2638',
  '#F3F7FC': '#101827', '#F5F8FD': '#101827', '#F7FAFE': '#101827', '#F7FAFF': '#101827', '#F5F9FF': '#202E43',
  '#E2EAF5': '#334155', '#E7EDF7': '#334155', '#EAF0F6': '#334155', '#EDF1F6': '#334155', '#EDF4FC': '#202E43', '#EAF2FF': '#243B5B',
  '#0F2342': '#F1F5FB', '#0B2149': '#F1F5FB', '#16365E': '#D6E0EE', '#25364E': '#D6E0EE', '#64748B': '#AAB8CB', '#8493A8': '#AAB8CB', '#465775': '#AAB8CB', '#253750': '#D6E0EE', '#24364E': '#D6E0EE', '#4E6480': '#AAB8CB', '#59769E': '#AAB8CB', '#687A92': '#AAB8CB',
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
    else if (['borderColor', 'borderTopColor', 'borderBottomColor'].includes(key) && luminance > 0.52 && saturation < 0.2) result[key] = '#334155';
    else if (key === 'color' && luminance < 0.42 && saturation < 0.22) result[key] = '#D6E0EE';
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
