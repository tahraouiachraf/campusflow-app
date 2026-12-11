import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TimetableItem } from '@/types';
import { CampusIcon } from '@/components/CampusIcon';
import { EmptyState } from '@/components/EmptyState';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { SkeletonBlock, SkeletonRows } from '@/components/Shared';
import { Text, t, useLanguage } from '@/i18n';
import { getSchoolPalette } from '@/theme';
import { AppButton } from '@/shared/components';
import { durationMinutes, formatDuration, intervalMinutes, isValidTimeRange, safeTimetableDuration, sortTimetableItems, timeLabel, weekdayLabel } from './timetable.utils';

type Props = { items: TimetableItem[]; isStudentAccount?: boolean; studentTotal: number; studentsReady: boolean; studentLoadError: boolean; hasSelectedStudent: boolean; loading: boolean; error: boolean; hasResolved?: boolean; errorMessage?: string; onRetry: () => void; onRetryStudents?: () => void; darkMode: boolean; schoolYearAvailable?: boolean; scopeKey?: string };
export function TimetableScreen({ items, isStudentAccount = false, studentTotal, studentsReady, studentLoadError, hasSelectedStudent, loading, error, hasResolved = false, errorMessage, onRetry, onRetryStudents = onRetry, darkMode, schoolYearAvailable = true, scopeKey = '' }: Props) {
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const palette = getSchoolPalette(darkMode);
  const s = useMemo(() => createStyles(palette, width), [palette, width]);
  const [selectedWeekday, setSelectedWeekday] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState<TimetableItem | null>(null);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [motionPreferenceReady, setMotionPreferenceReady] = useState(false);
  const dayOpacity = useRef(new Animated.Value(1)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const dayItems = useMemo(() => sortTimetableItems(items.filter(item => item.weekday === selectedWeekday)), [items, selectedWeekday]);
  const dayMinutes = safeTimetableDuration(dayItems);
  const dayAnimationRef = useRef<Animated.CompositeAnimation | null>(null);
  const selectionGenerationRef = useRef(0);
  const currentScopeRef = useRef(scopeKey);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) { setReduceMotion(value); setMotionPreferenceReady(true); } }).catch(() => { if (mounted) setMotionPreferenceReady(true); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);
  useEffect(() => {
    if (!motionPreferenceReady || reduceMotion) { screenOpacity.setValue(1); return; }
    screenOpacity.setValue(0.92);
    const animation = Animated.timing(screenOpacity, { toValue: 1, duration: 220, useNativeDriver: true, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [motionPreferenceReady, reduceMotion, screenOpacity]);
  useEffect(() => {
    if (currentScopeRef.current === scopeKey) return;
    currentScopeRef.current = scopeKey;
    selectionGenerationRef.current += 1;
    dayAnimationRef.current?.stop();
    dayAnimationRef.current = null;
    dayOpacity.setValue(1);
    setSelectedCourse(null);
    setSelectedWeekday(1);
  }, [scopeKey, dayOpacity]);
  useEffect(() => {
    if (!reduceMotion) return;
    selectionGenerationRef.current += 1;
    dayAnimationRef.current?.stop();
    dayAnimationRef.current = null;
    dayOpacity.setValue(1);
  }, [reduceMotion, dayOpacity]);
  useEffect(() => () => { selectionGenerationRef.current += 1; dayAnimationRef.current?.stop(); }, [dayOpacity]);
  const selectWeekday = (weekday: number) => {
    if (weekday === selectedWeekday) return;
    selectionGenerationRef.current += 1;
    const generation = selectionGenerationRef.current;
    dayAnimationRef.current?.stop();
    if (reduceMotion) { setSelectedWeekday(weekday); dayOpacity.setValue(1); return; }
    const fadeOut = Animated.timing(dayOpacity, { toValue: 0.45, duration: 100, useNativeDriver: true, isInteraction: false });
    dayAnimationRef.current = fadeOut;
    fadeOut.start(({ finished }) => {
      if (!finished || generation !== selectionGenerationRef.current) return;
      setSelectedWeekday(weekday);
      const fadeIn = Animated.timing(dayOpacity, { toValue: 1, duration: 160, useNativeDriver: true, isInteraction: false });
      dayAnimationRef.current = fadeIn;
      fadeIn.start(({ finished: completed }) => { if (completed && generation === selectionGenerationRef.current) dayAnimationRef.current = null; });
    });
  };

  if (!schoolYearAvailable) return <View style={s.root}><SchoolProfileState kind="no-academic-year" darkMode={darkMode} /></View>;
  if (studentsReady && studentLoadError) return <View style={s.root}><SchoolProfileState kind="error" darkMode={darkMode} errorMessage={errorMessage} onRetry={onRetryStudents} /></View>;
  if (studentsReady && studentTotal === 0) return <View style={s.root}><SchoolProfileState kind={isStudentAccount ? 'student-empty' : 'parent-empty'} darkMode={darkMode} /></View>;
  if (studentsReady && !isStudentAccount && studentTotal > 1 && !hasSelectedStudent) return <View style={s.root}><SchoolProfileState kind='parent-select' darkMode={darkMode} /></View>;
  if (studentsReady && isStudentAccount && studentTotal > 1) return <View style={s.root}><SchoolProfileState kind="student-ambiguous" darkMode={darkMode} /></View>;

  return <Animated.View style={[s.root, { opacity: screenOpacity }]}>
    <View style={s.weekSelector}><View style={s.weekLabelWrap}><Text style={s.weekLabel}>{t(language, 'Emploi du temps hebdomadaire')}</Text><Text style={s.weekCaption}>{t(language, 'Créneaux récurrents')}</Text></View></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.daysRow} accessibilityLabel={t(language, 'Jours de la semaine')}>
      {Array.from({ length: 7 }, (_, index) => index + 1).map(weekday => {
        const selected = weekday === selectedWeekday;
        const hasClasses = items.some(item => item.weekday === weekday);
        return <Pressable key={weekday} accessibilityRole="button" accessibilityLabel={weekdayLabel(weekday, language)} accessibilityState={{ selected }} onPress={() => selectWeekday(weekday)} style={({ pressed }) => [s.dayCard, selected && s.daySelected, pressed && { transform: [{ scale: 0.97 }] }]}>
          <Text style={[s.dayName, selected && s.daySelectedText]} numberOfLines={1}>{weekdayLabel(weekday, language, 'short')}</Text>
          <View style={[s.dayDot, hasClasses && (selected ? s.dayDotSelected : s.dayDotFilled), !hasClasses && s.dayDotHidden]} />
        </Pressable>;
      })}
    </ScrollView>
    <View style={s.summary}><View style={s.summaryDate}><Text style={s.summaryTitle}>{weekdayLabel(selectedWeekday, language)}</Text><Text style={s.summarySubtitle}>{!studentsReady ? t(language, 'Chargement des profils scolaires') : studentLoadError ? t(language, 'Profils scolaires indisponibles') : dayItems.length ? `${dayItems.length} ${t(language, dayItems.length === 1 ? 'Cours' : 'cours')}${dayMinutes !== null && dayMinutes > 0 ? ` · ${formatDuration(dayMinutes, language)}` : ''}` : t(language, 'Aucun cours ce jour-là.')}</Text></View></View>
    {!hasResolved && (loading || !studentsReady) && !items.length && !error ? <View style={s.skeleton}><SkeletonBlock width="100%" height={37} radius={12} /><SkeletonRows count={3} variant="course" /></View> : null}
    {error ? <View style={s.errorCard}><View style={s.errorIcon}><CampusIcon name="calendar" size={19} color={palette.danger} /></View><View style={s.errorCopy}><Text style={s.errorTitle}>{t(language, 'Impossible de charger l’emploi du temps.')}</Text><Text style={s.errorText}>{errorMessage || t(language, 'Vérifiez votre connexion et réessayez.')}</Text></View><AppButton label={t(language, 'Réessayer')} onPress={onRetry} variant="outline" size="small" darkMode={darkMode} style={s.retryButton} /></View> : null}
    {items.length > 0 ? <Text style={s.recurringNote}>{t(language, 'Ce planning présente les créneaux hebdomadaires récurrents transmis par l’établissement.')}</Text> : null}
    {hasResolved && studentsReady && !dayItems.length ? <TimetableEmptyState title={t(language, items.length ? 'Aucun cours prévu ce jour-là.' : 'Aucun créneau reçu')} description={t(language, items.length ? 'Aucun cours n’est prévu pour le jour sélectionné dans les créneaux publiés.' : 'Aucun créneau récurrent n’a été retourné pour la classe de cet élève.')} palette={palette} styles={s} /> : null}
    {dayItems.length > 0 ? <Animated.View style={[s.timeline, { opacity: dayOpacity }]}>{dayItems.map((item, index) => <React.Fragment key={item.id}><CourseTimeline item={item} palette={palette} styles={s} reduceMotion={reduceMotion} showDuration={dayMinutes !== null} onPress={() => setSelectedCourse(item)} />{dayMinutes !== null && index < dayItems.length - 1 && intervalMinutes(item.ends_at, dayItems[index + 1].starts_at) > 0 ? <View style={s.freeSlot}><View style={s.freeSlotLine} /><Text style={s.freeSlotText}>{t(language, 'Intervalle entre les cours')} · {formatDuration(intervalMinutes(item.ends_at, dayItems[index + 1].starts_at), language)}</Text><View style={s.freeSlotLine} /></View> : null}</React.Fragment>)}</Animated.View> : null}
    <Modal visible={Boolean(selectedCourse)} animationType={reduceMotion ? 'none' : 'slide'} transparent statusBarTranslucent onRequestClose={() => setSelectedCourse(null)}>
      <View style={s.modalRoot}><Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} style={[StyleSheet.absoluteFill, s.backdrop]} onPress={() => setSelectedCourse(null)} />
        {selectedCourse ? <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}><View style={s.sheetHandle} /><View style={s.sheetHeader}><View style={s.courseIcon}><CampusIcon name="school" size={20} color={palette.accent} /></View><View style={s.sheetHeaderCopy}><Text style={s.sheetTitle}>{selectedCourse.subject || t(language, 'Cours')}</Text><Text style={s.sheetMeta}>{weekdayLabel(selectedCourse.weekday, language)}</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setSelectedCourse(null)} style={s.closeButton}><CampusIcon name="close" size={19} color={palette.muted} /></TouchableOpacity></View>
          <ScrollView style={s.sheetScroll} contentContainerStyle={s.sheetScrollContent} showsVerticalScrollIndicator keyboardShouldPersistTaps="handled">
            <View style={s.sheetTime}><CampusIcon name="calendar" size={17} color={palette.accent} /><Text style={s.sheetTimeText}>{timeLabel(selectedCourse.starts_at)} – {timeLabel(selectedCourse.ends_at)}</Text>{dayMinutes !== null && durationMinutes(selectedCourse.starts_at, selectedCourse.ends_at) > 0 ? <Text style={s.sheetDuration}>{formatDuration(durationMinutes(selectedCourse.starts_at, selectedCourse.ends_at), language)}</Text> : null}</View>
            <View style={s.detailList}>{selectedCourse.teacher ? <Detail icon="profile" label={t(language, 'Enseignant')} value={selectedCourse.teacher} styles={s} palette={palette} /> : null}{selectedCourse.classroom?.name ? <Detail icon="children" label={t(language, 'Classe')} value={selectedCourse.classroom.name} styles={s} palette={palette} /> : null}{selectedCourse.room ? <Detail icon="school" label={t(language, 'Salle')} value={selectedCourse.room} styles={s} palette={palette} /> : null}</View><Text style={s.detailFootnote}>{t(language, 'Détail d’un créneau récurrent du planning scolaire.')}</Text>
          </ScrollView>
        </View> : null}
      </View>
    </Modal>
  </Animated.View>;
}

function CourseTimeline({ item, palette, styles, reduceMotion, showDuration, onPress }: { item: TimetableItem; palette: ReturnType<typeof getSchoolPalette>; styles: ReturnType<typeof createStyles>; reduceMotion: boolean; showDuration: boolean; onPress: () => void }) {
  const language = useLanguage();
  const opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(reduceMotion ? 0 : 6)).current;
  useEffect(() => {
    if (reduceMotion) { opacity.setValue(1); translateY.setValue(0); return; }
    const enter = Animated.parallel([Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true, isInteraction: false }), Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true, isInteraction: false })]);
    enter.start(); return () => enter.stop();
  }, [reduceMotion, opacity, translateY]);
  const duration = durationMinutes(item.starts_at, item.ends_at);
  return <Animated.View style={{ opacity, transform: [{ translateY }] }}><View style={styles.timelineRow}><View style={styles.timeColumn}><Text style={styles.timeStart}>{timeLabel(item.starts_at)}</Text><Text style={styles.timeEnd}>{timeLabel(item.ends_at)}</Text><View style={styles.timelineDot} /></View><Pressable accessibilityRole="button" accessibilityLabel={`${item.subject || t(language, 'Cours')}, ${timeLabel(item.starts_at)} – ${timeLabel(item.ends_at)}`} onPress={onPress} style={({ pressed }) => [styles.courseCard, pressed && { transform: [{ scale: 0.985 }] }]}>
    <View style={styles.courseAccent} /><View style={styles.courseCardContent}><View style={styles.courseTitleRow}><View style={styles.courseSubjectIcon}><CampusIcon name="school" size={14} color={palette.accent} /></View><Text style={styles.courseSubject}>{item.subject || t(language, 'Cours')}</Text></View><View style={styles.courseMetadata}>{item.teacher ? <Text style={styles.courseMeta}>{item.teacher}</Text> : null}{item.classroom?.name ? <Text style={styles.courseMeta}>{item.classroom.name}</Text> : null}{item.room ? <Text style={styles.courseMeta}>{item.room}</Text> : null}</View><View style={styles.courseFooter}>{showDuration && isValidTimeRange(item.starts_at, item.ends_at) ? <Text style={styles.duration}>{formatDuration(duration, language)}</Text> : <View />}<CampusIcon name="chevron" size={15} color={palette.muted} /></View></View>
  </Pressable></View></Animated.View>;
}
function TimetableEmptyState({ title, description, palette, styles }: { title: string; description: string; palette: ReturnType<typeof getSchoolPalette>; styles: ReturnType<typeof createStyles> }) {
  return <View style={styles.emptyState}><View style={styles.emptyIcon}><CampusIcon name="calendar" size={24} color={palette.accent} /></View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyDescription}>{description}</Text></View>;
}

function Detail({ icon, label, value, styles, palette }: { icon: 'profile' | 'children' | 'school'; label: string; value: string; styles: ReturnType<typeof createStyles>; palette: ReturnType<typeof getSchoolPalette> }) {
  return <View style={styles.detailRow}><View style={styles.detailIcon}><CampusIcon name={icon} size={16} color={palette.accent} /></View><View style={styles.detailCopy}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View></View>;
}

function createStyles(p: ReturnType<typeof getSchoolPalette>, width: number) {
  const compact = width < 360;
  return StyleSheet.create({
    root: { gap: 12, paddingBottom: 4 },
    weekSelector: { minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 2 }, weekLabelWrap: { flex: 1, minWidth: 0, alignItems: 'flex-start' }, weekLabel: { color: p.title, fontSize: compact ? 14 : 15, lineHeight: 20, fontWeight: '800' }, weekCaption: { color: p.muted, fontSize: 10, lineHeight: 14 },
    daysRow: { gap: 6, paddingVertical: 2, paddingRight: 4 }, dayCard: { flexGrow: 1, flexBasis: 0, minWidth: Math.max(34, (width - 32 - 36) / 7), height: 48, paddingVertical: 7, borderRadius: 15, borderWidth: 1, borderColor: p.border, backgroundColor: p.surface, alignItems: 'center', justifyContent: 'center', gap: 5 }, daySelected: { backgroundColor: p.accent, borderColor: p.accent }, dayName: { color: p.muted, fontSize: 9, lineHeight: 12, fontWeight: '700', textTransform: 'capitalize' }, dayNumber: { color: p.title, fontSize: 10, lineHeight: 12, fontWeight: '700', textAlign: 'center' }, daySelectedText: { color: '#FFFFFF' }, dayDot: { width: 4, height: 4, borderRadius: 2 }, dayDotFilled: { backgroundColor: p.accent }, dayDotSelected: { backgroundColor: '#FFFFFF' }, dayDotHidden: { backgroundColor: 'transparent' },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 2, paddingBottom: 3 }, summaryDate: { flex: 1, minWidth: 0, gap: 3 }, summaryTitle: { color: p.title, fontSize: 15, lineHeight: 20, fontWeight: '800', textTransform: 'capitalize' }, summarySubtitle: { color: p.muted, fontSize: 11, lineHeight: 15 }, recurringNote: { color: p.muted, fontSize: 10, lineHeight: 15, marginTop: -4 },
    timeline: { gap: 9 }, timelineRow: { flexDirection: 'row', alignItems: 'stretch', gap: 9 }, timeColumn: { width: 47, alignItems: 'flex-start', paddingTop: 11, position: 'relative' }, timeStart: { color: p.accent, fontSize: 10, lineHeight: 14, fontWeight: '800' }, timeEnd: { color: p.muted, fontSize: 9, lineHeight: 13, marginTop: 4 }, timelineDot: { position: 'absolute', right: -1, top: 16, width: 7, height: 7, borderRadius: 4, backgroundColor: p.accent, borderWidth: 1, borderColor: p.surface }, courseCard: { flex: 1, minWidth: 0, flexDirection: 'row', overflow: 'hidden', borderRadius: 15, borderWidth: 1, borderColor: p.border, backgroundColor: p.surface, shadowColor: p.shadow, shadowOpacity: 0.035, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }, courseAccent: { width: 3, backgroundColor: p.accent, opacity: 0.68 }, courseCardContent: { flex: 1, minWidth: 0, gap: 7, padding: 11 }, courseTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 }, courseSubjectIcon: { width: 22, height: 22, marginTop: -2, borderRadius: 7, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, courseSubject: { flex: 1, minWidth: 0, color: p.title, fontSize: 14, lineHeight: 18, fontWeight: '700', flexShrink: 1 }, courseMetadata: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 9, rowGap: 3 }, courseMeta: { color: p.muted, fontSize: 10, lineHeight: 14 }, courseFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 1 }, duration: { color: p.muted, fontSize: 9, lineHeight: 13, fontWeight: '600' }, freeSlot: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: 7, marginLeft: 56 }, freeSlotLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: p.border }, freeSlotText: { color: p.muted, fontSize: 9, lineHeight: 13 },
    skeleton: { gap: 10 }, errorCard: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 11, borderRadius: 15, borderWidth: 1, borderColor: p.danger, backgroundColor: p.surface }, errorIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: p.dangerBg, alignItems: 'center', justifyContent: 'center' }, errorCopy: { flex: 1, minWidth: 0, gap: 3 }, errorTitle: { color: p.title, fontSize: 11, lineHeight: 15, fontWeight: '700' }, errorText: { color: p.muted, fontSize: 10, lineHeight: 14 }, retryButton: { minHeight: 48, minWidth: 92, paddingHorizontal: 10, borderRadius: 12, justifyContent: 'center' }, retryText: { color: p.accent, fontSize: 10, fontWeight: '800' },
    emptyState: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 7 }, emptyIcon: { width: 50, height: 50, borderRadius: 17, marginBottom: 8, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { color: p.title, fontSize: 13, lineHeight: 18, fontWeight: '800', textAlign: 'center' }, emptyDescription: { maxWidth: 290, color: p.muted, fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 3 },
    modalRoot: { flex: 1, justifyContent: 'flex-end' }, backdrop: { backgroundColor: 'rgba(3,13,29,0.50)' }, sheet: { maxHeight: '82%', paddingTop: 9, paddingHorizontal: 18, borderTopLeftRadius: 25, borderTopRightRadius: 25, borderWidth: 1, borderBottomWidth: 0, borderColor: p.border, backgroundColor: p.surface, shadowColor: p.shadow, shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: -5 }, elevation: 15 }, sheetHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', backgroundColor: p.border, marginBottom: 13 }, sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 14 }, courseIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, sheetHeaderCopy: { flex: 1, minWidth: 0, gap: 3 }, sheetScroll: { maxHeight: '64%' }, sheetScrollContent: { paddingBottom: 8 }, sheetTitle: { color: p.title, fontSize: 17, lineHeight: 22, fontWeight: '800' }, sheetMeta: { color: p.muted, fontSize: 11, lineHeight: 15 }, closeButton: { width: 36, height: 36, borderRadius: 12, backgroundColor: p.surfaceSoft, borderWidth: 1, borderColor: p.border, alignItems: 'center', justifyContent: 'center' }, sheetTime: { minHeight: 45, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, borderRadius: 13, backgroundColor: p.surfaceSoft, borderWidth: 1, borderColor: p.border }, sheetTimeText: { flex: 1, color: p.title, fontSize: 13, fontWeight: '800' }, sheetDuration: { color: p.accent, fontSize: 11, fontWeight: '700' }, detailList: { gap: 6, paddingTop: 13 }, detailRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 }, detailIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, detailCopy: { flex: 1, minWidth: 0, gap: 2 }, detailLabel: { color: p.muted, fontSize: 10, lineHeight: 13 }, detailValue: { color: p.title, fontSize: 12, lineHeight: 16, fontWeight: '700' }, detailFootnote: { color: p.muted, fontSize: 10, lineHeight: 15, paddingTop: 8 },
  });
}
