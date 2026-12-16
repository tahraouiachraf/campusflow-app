import { StyleSheet } from 'react-native';
import type { OnboardingPalette } from '@/theme';

export function createOnboardingStyles(palette: OnboardingPalette) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: palette.background },
    frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
    header: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 },
    logoBadge: { width: 42, height: 42, borderRadius: 14, overflow: 'hidden', backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: palette.controlBorder },
    logo: { width: 40, height: 40, borderRadius: 12 },
    brandText: { flex: 1, minWidth: 0 },
    brandName: { color: palette.title, fontSize: 17, lineHeight: 21, fontWeight: '800', letterSpacing: -0.35 },
    brandSubtitle: { color: palette.muted, fontSize: 9, lineHeight: 13, fontWeight: '700', letterSpacing: 1.05, marginTop: 1 },
    skipButton: { minHeight: 42, minWidth: 68, paddingHorizontal: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.softSurface, borderWidth: 1, borderColor: palette.controlBorder },
    skipText: { color: palette.accent, fontSize: 13, fontWeight: '700' },
    scroll: { flexGrow: 1 },
    slide: { flexGrow: 1, justifyContent: 'center', paddingBottom: 8 },
    hero: { width: '100%', justifyContent: 'center', alignItems: 'center', overflow: 'visible' },
    heroOrb: { position: 'absolute', width: 210, height: 210, borderRadius: 105, right: '8%', top: '2%', backgroundColor: palette.decoration },
    heroRing: { position: 'absolute', width: 170, height: 170, borderRadius: 85, borderWidth: 1, borderColor: palette.decorationLine, left: '8%', bottom: '2%' },
    heroSparkle: { position: 'absolute', width: 7, height: 7, borderRadius: 4, top: '21%', left: '20%', backgroundColor: palette.accent, opacity: 0.35 },
    illustration: { alignSelf: 'center' },
    copy: { paddingTop: 3, paddingHorizontal: 4, alignItems: 'center' },
    title: { color: palette.title, fontSize: 28, lineHeight: 34, letterSpacing: -0.55, fontWeight: '800', textAlign: 'center', maxWidth: 500 },
    description: { color: palette.muted, fontSize: 16, lineHeight: 23, marginTop: 8, maxWidth: 470, textAlign: 'center', alignSelf: 'center' },
    pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 0, paddingBottom: 8 },
    pageHit: { minWidth: 30, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
    pageTrack: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.track },
    footer: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8, paddingBottom: 8 },
    backButton: { width: 56, height: 56, borderRadius: 17, borderWidth: 1, borderColor: palette.controlBorder, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' },
    nextButton: { flex: 1, minHeight: 56, borderRadius: 17, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, shadowColor: palette.shadow, shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
    nextText: { color: palette.onButton, fontSize: 15, fontWeight: '700' },
  });
}

export type OnboardingStyles = ReturnType<typeof createOnboardingStyles>;
