import { StyleSheet } from 'react-native';
import { borderWidths, controlHeights, radii, shadows, spacing, typography } from '@/theme/tokens';
import type { StudentsPalette } from '@/theme';

export function createStudentsStyles(p: StudentsPalette) {
  return StyleSheet.create({
    screen: { flex: 1, gap: spacing.cardGap },
    summaryShadow: { borderRadius: radii.card, marginBottom: spacing.xxs, ...shadows.card, shadowColor: p.shadow },
    summary: { minHeight: 148, borderRadius: radii.card, borderWidth: borderWidths.regular, borderColor: p.decorativeBorder, paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.md, overflow: 'hidden', justifyContent: 'center' },
    summaryDecorLarge: { position: 'absolute', width: 146, height: 146, borderRadius: 73, right: -43, top: -49, backgroundColor: p.decorativeSurface },
    summaryDecorSmall: { position: 'absolute', width: 82, height: 82, borderRadius: 41, right: 27, bottom: -48, backgroundColor: p.decorativeSurfaceStrong },
    summaryContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    summaryIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: p.summaryIconBackground, borderWidth: 1, borderColor: p.decorativeBorder, alignItems: 'center', justifyContent: 'center' },
    summaryCopy: { flex: 1, minWidth: 0, gap: 3 },
    summaryEyebrow: { color: p.summaryEyebrow, fontSize: typography.size.badge, lineHeight: typography.lineHeight.compact, fontWeight: typography.weight.bold, letterSpacing: 0.9, textTransform: 'uppercase' },
    summaryTitle: { color: p.whiteText, fontSize: typography.size.cardTitle, lineHeight: typography.lineHeight.body, fontWeight: typography.weight.bold },
    summaryDescription: { color: p.secondaryWhiteText, fontSize: typography.size.bodySmall, lineHeight: typography.lineHeight.compact },
    summaryCountWrap: { minWidth: 42, alignItems: 'center', gap: 2 },
    summaryCount: { color: p.whiteText, fontSize: 25, lineHeight: 30, fontWeight: '800' },
    summaryCountLabel: { color: p.secondaryWhiteText, fontSize: 9, fontWeight: '700' },
    search: { minHeight: controlHeights.input, borderRadius: radii.lg, borderWidth: borderWidths.regular, borderColor: p.border, backgroundColor: p.surface, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    searchFocused: { borderColor: p.accent, borderWidth: 1.5 },
    searchInput: { flex: 1, minWidth: 0, minHeight: controlHeights.input - 2, paddingVertical: spacing.xs, color: p.title, fontSize: typography.size.body },
    clearButton: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: p.surfaceSoft },
    section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginTop: spacing.xxs },
    sectionTitle: { color: p.title, ...typography.variants.sectionTitle },
    countBadge: { minWidth: 34, height: 32, borderRadius: 12, paddingHorizontal: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: p.iconSurface, borderWidth: 1, borderColor: p.border },
    countText: { color: p.accent, fontSize: 13, fontWeight: '800' },
    list: { gap: spacing.cardGap },
    studentCard: { borderRadius: radii.card, borderWidth: borderWidths.regular, borderColor: p.border, backgroundColor: p.surface, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, overflow: 'hidden' },
    studentTop: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    avatarRing: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: p.border, padding: 3, backgroundColor: p.surfaceSoft },
    avatar: { flex: 1, borderRadius: 24, backgroundColor: p.iconSurface, alignItems: 'center', justifyContent: 'center' },
    studentInfo: { flex: 1, minWidth: 0, gap: 4 },
    studentName: { color: p.title, fontSize: 14, lineHeight: 19, fontWeight: '800' },
    classLine: { flexDirection: 'row', alignItems: 'center', gap: 5, minWidth: 0 },
    classText: { flex: 1, minWidth: 0, color: p.muted, fontSize: 11, lineHeight: 15 },
    chevronButton: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: p.surfaceSoft },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: p.border, marginTop: spacing.sm, marginBottom: spacing.xs },
    studentFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    referenceLine: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 },
    referenceText: { flex: 1, minWidth: 0, color: p.muted, fontSize: 10, lineHeight: 14 },
    actionText: { color: p.accent, fontSize: 10, fontWeight: '700' },
    emptyArt: { width: 92, height: 88, alignItems: 'center', justifyContent: 'center' },
    emptyCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: p.iconSurface, alignItems: 'center', justifyContent: 'center' },
    emptyDot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: p.accent, opacity: 0.16 },
    errorCard: { padding: 16, borderWidth: 1, borderColor: p.error, borderRadius: 16, backgroundColor: p.surface, gap: 6 },
    errorText: { color: p.title, fontSize: 13, lineHeight: 18, textAlign: 'center' },
    loadMore: { minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: p.iconSurface, borderWidth: 1, borderColor: p.border, marginTop: 2 },
    loadMoreText: { color: p.accent, fontSize: 13, fontWeight: '800' },
  });
}

export type StudentsStyles = ReturnType<typeof createStudentsStyles>;
