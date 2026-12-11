import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ApiStudent } from '@/api';
import type { TimetableItem } from '@/types';
import { CampusIcon } from '@/components/CampusIcon';
import { EmptyState } from '@/components/EmptyState';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { SkeletonBlock, SkeletonRows } from '@/components/Shared';
import { Text, t, useLanguage } from '@/i18n';
import { getSchoolPalette } from '@/theme';
import { initials } from '@/utils';
import { dateKey, durationMinutes, formatDuration, formatSelectedDate, formatWeekRange, intervalMinutes, isoWeekday, mondayOf, parseLocalDate, shortWeekday, timeLabel, timeMinutes } from './timetable.utils';

type Props = { items: TimetableItem[]; isStudentAccount?: boolean; student: ApiStudent | null; students: ApiStudent[]; studentTotal: number; studentsReady: boolean; studentLoadError: boolean; canLoadMoreStudents?: boolean; loadingMoreStudents?: boolean; onLoadMoreStudents?: () => void; onStudentSelect: (student: ApiStudent) => void; yearStartsOn: string; yearEndsOn: string; loading: boolean; error: boolean; errorMessage?: string; onRetry: () => void; darkMode: boolean; schoolYearAvailable?: boolean };
type CourseMarker = 'current' | 'next' | 'ended' | null;

export function TimetableScreen({ items, isStudentAccount = false, student, students, studentTotal, studentsReady, studentLoadError, canLoadMoreStudents = false, loadingMoreStudents = false, onLoadMoreStudents, onStudentSelect, yearStartsOn, yearEndsOn, loading, error, errorMessage, onRetry, darkMode, schoolYearAvailable = true }: Props) {
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const palette = getSchoolPalette(darkMode);
  const s = useMemo(() => createStyles(palette, width), [palette, width]);
  const yearStart = parseLocalDate(yearStartsOn);
  const yearEnd = parseLocalDate(yearEndsOn);
  const today = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 12);
  const clampToYear = (date: Date) => !yearStart || !yearEnd ? date : date < yearStart ? yearStart : date > yearEnd ? yearEnd : date;
  const [selectedDate, setSelectedDate] = useState(() => clampToYear(today));
  const [selectedCourse, setSelectedCourse] = useState<TimetableItem | null>(null);
  const [studentPickerOpen, setStudentPickerOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [motionPreferenceReady, setMotionPreferenceReady] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const dayOpacity = useRef(new Animated.Value(1)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const selectedKey = dateKey(selectedDate);
  const weekDays = useMemo(() => {
    const monday = mondayOf(selectedDate);
    return Array.from({ length: 7 }, (_, index) => { const date = new Date(monday); date.setDate(monday.getDate() + index); return date; });
  }, [selectedDate]);
  const canGoPrevious = !yearStart || dateKey(weekDays[0]) > dateKey(yearStart);
  const canGoNext = !yearEnd || dateKey(weekDays[6]) < dateKey(yearEnd);
  const dayItems = useMemo(() => items.filter(item => item.weekday === isoWeekday(selectedDate)).slice().sort((a, b) => timeLabel(a.starts_at).localeCompare(timeLabel(b.starts_at))), [items, selectedDate]);
  const dayMinutes = dayItems.reduce((sum, item) => sum + durationMinutes(item.starts_at, item.ends_at), 0);
  const todaysKey = dateKey(today);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  let nextMarked = false;
  const markers: CourseMarker[] = dayItems.map(item => {
    if (selectedKey !== todaysKey) return null;
    const starts = timeMinutes(item.starts_at);
    const ends = timeMinutes(item.ends_at);
    if (!Number.isFinite(starts) || !Number.isFinite(ends) || ends <= starts) return null;
    if (nowMinutes >= starts && nowMinutes < ends) return 'current';
    if (nowMinutes >= ends) return 'ended';
    if (!nextMarked && starts > nowMinutes) { nextMarked = true; return 'next'; }
    return null;
  });

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) { setReduceMotion(value); setMotionPreferenceReady(true); } }).catch(() => { if (mounted) setMotionPreferenceReady(true); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!motionPreferenceReady || reduceMotion) { screenOpacity.setValue(1); return; }
    screenOpacity.setValue(0.92);
    const animation = Animated.timing(screenOpacity, { toValue: 1, duration: 220, useNativeDriver: true, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [motionPreferenceReady, reduceMotion, screenOpacity]);

  useEffect(() => { if (!studentsReady || studentTotal > 1) return; setStudentPickerOpen(false); }, [studentsReady, studentTotal]);

  useEffect(() => {
    if ((yearStart && selectedDate < yearStart) || (yearEnd && selectedDate > yearEnd)) setSelectedDate(clampToYear(selectedDate));
  }, [yearStartsOn, yearEndsOn]);

  const selectDate = (date: Date) => {
    if ((yearStart && date < yearStart) || (yearEnd && date > yearEnd)) return;
    if (reduceMotion) { setSelectedDate(date); return; }
    Animated.timing(dayOpacity, { toValue: 0.35, duration: 100, useNativeDriver: true, isInteraction: false }).start(() => {
      setSelectedDate(date);
      Animated.timing(dayOpacity, { toValue: 1, duration: 160, useNativeDriver: true, isInteraction: false }).start();
    });
  };
  const moveWeek = (offset: number) => { const target = new Date(selectedDate); target.setDate(target.getDate() + offset * 7); selectDate(clampToYear(target)); };
  const goToday = () => selectDate(clampToYear(today));
  const formatFullDate = (date: Date) => formatSelectedDate(date, language);

  if (!schoolYearAvailable) return <View style={s.root}><SchoolProfileState kind="no-academic-year" darkMode={darkMode} /></View>;
  if (studentsReady && studentLoadError) return <View style={s.root}><SchoolProfileState kind="error" darkMode={darkMode} errorMessage={errorMessage} onRetry={onRetry} /></View>;
  if (studentsReady && studentTotal === 0) return <View style={s.root}><SchoolProfileState kind={isStudentAccount ? 'student-empty' : 'parent-empty'} darkMode={darkMode} /></View>;
  if (studentsReady && isStudentAccount && studentTotal > 1) return <View style={s.root}><SchoolProfileState kind="student-ambiguous" darkMode={darkMode} /></View>;
  if (studentsReady && !isStudentAccount && studentTotal > 1 && !student) return <View style={s.root}><SchoolProfileState kind="parent-select" darkMode={darkMode} /></View>;

  return <Animated.View style={[s.root, { opacity: screenOpacity }]}>
    {studentsReady && studentTotal > 0 && student ? <View style={s.studentCard}>
      <View style={s.avatar}><Text style={s.avatarText}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View>
      <View style={s.studentCopy}><Text style={s.studentName} numberOfLines={1}>{student.first_name} {student.last_name}</Text><Text style={s.studentMeta} numberOfLines={1}>{student.classroom ?? t(language, 'Classe non définie')}</Text></View>
      {studentsReady && studentTotal > 1 ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Changer de profil scolaire')} onPress={() => setStudentPickerOpen(true)} style={s.selectorButton}><CampusIcon name="chevron" size={19} color={palette.accent} /></TouchableOpacity> : null}
    </View> : null}

    <View style={s.weekSelector}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Semaine précédente')} accessibilityState={{ disabled: !canGoPrevious }} disabled={!canGoPrevious} onPress={() => moveWeek(-1)} style={[s.weekArrow, !canGoPrevious && s.disabledArrow]}><CampusIcon name="back" size={18} color={canGoPrevious ? palette.accent : palette.muted} /></TouchableOpacity>
      <View style={s.weekLabelWrap}><Text style={s.weekLabel} numberOfLines={2}>{formatWeekRange(weekDays, language)}</Text><Text style={s.weekCaption}>{t(language, 'Créneaux récurrents')}</Text></View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Semaine suivante')} accessibilityState={{ disabled: !canGoNext }} disabled={!canGoNext} onPress={() => moveWeek(1)} style={[s.weekArrow, !canGoNext && s.disabledArrow]}><CampusIcon name="next" size={18} color={canGoNext ? palette.accent : palette.muted} /></TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" onPress={goToday} style={s.todayButton}><Text style={s.todayText}>{t(language, 'Aujourd’hui')}</Text></TouchableOpacity>
    </View>

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.daysRow} accessibilityLabel={t(language, 'Jours de la semaine')}>
      {weekDays.map(date => {
        const key = dateKey(date);
        const selected = key === selectedKey;
        const isToday = key === todaysKey;
        const inYear = (!yearStart || date >= yearStart) && (!yearEnd || date <= yearEnd);
        const hasClasses = items.some(item => item.weekday === isoWeekday(date));
        return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected, disabled: !inYear }} disabled={!inYear} onPress={() => selectDate(date)} style={({ pressed }) => [s.dayCard, selected && s.daySelected, !selected && isToday && s.dayToday, !inYear && s.dayOutside, pressed && inYear && { transform: [{ scale: 0.97 }] }]}>
          <Text style={[s.dayName, selected && s.daySelectedText, !inYear && s.outsideText]} numberOfLines={1}>{shortWeekday(date, language)}</Text>
          <Text style={[s.dayNumber, selected && s.daySelectedText, !inYear && s.outsideText]}>{date.getDate()}</Text>
          <View style={[s.dayDot, hasClasses && (selected ? s.dayDotSelected : s.dayDotFilled), !hasClasses && s.dayDotHidden]} />
        </Pressable>;
      })}
    </ScrollView>

    <View style={s.summary}>
      <View style={s.summaryDate}><Text style={s.summaryTitle} numberOfLines={2}>{formatFullDate(selectedDate)}</Text><Text style={s.summarySubtitle}>{!studentsReady ? t(language, 'Chargement des profils scolaires') : studentLoadError ? t(language, 'Profils scolaires indisponibles') : studentTotal === 0 ? t(language, isStudentAccount ? 'Aucun cours disponible' : 'Aucun enfant associé') : dayItems.length ? `${dayItems.length} ${language === 'en' ? t(language, dayItems.length === 1 ? 'Cours' : 'cours') : t(language, 'cours')}${dayMinutes > 0 ? ` · ${formatDuration(dayMinutes, language)}` : ''}` : t(language, 'Aucun cours ce jour-là.')}</Text></View>
      {selectedKey === todaysKey ? <View style={s.todayMarker}><View style={s.todayMarkerDot} /><Text style={s.todayMarkerText}>{t(language, 'Aujourd’hui')}</Text></View> : null}
    </View>

    {(loading || !studentsReady && !studentLoadError) && !error && !items.length ? <View style={s.skeleton}><SkeletonBlock width="100%" height={37} radius={12} /><SkeletonRows count={3} variant="course" /></View> : null}
    {error && !(studentLoadError && !studentTotal) ? <View style={s.errorCard}><View style={s.errorIcon}><CampusIcon name="calendar" size={19} color={palette.danger} /></View><View style={s.errorCopy}><Text style={s.errorTitle}>{t(language, 'Impossible de charger l’emploi du temps.')}</Text><Text style={s.errorText}>{errorMessage || t(language, 'Vérifiez votre connexion et réessayez.')}</Text></View><TouchableOpacity accessibilityRole="button" onPress={onRetry} style={s.retryButton}><Text style={s.retryText}>{t(language, 'Réessayer')}</Text></TouchableOpacity></View> : null}
    {studentsReady && !studentLoadError && studentTotal === 0 && !isStudentAccount ? <EmptyState icon="children" title="Aucun enfant associé" description="Les profils scolaires liés à votre compte apparaîtront ici." /> : null}
    {studentsReady && !studentLoadError && studentTotal === 0 && isStudentAccount && !loading && !error && !items.length ? <EmptyState icon="calendar" title="Aucun cours disponible" description={t(language, 'Votre emploi du temps apparaîtra ici dès sa publication.')} /> : null}
    {!error && !loading && items.length > 0 ? <Text style={s.recurringNote}>{t(language, 'Ce planning présente les créneaux hebdomadaires récurrents transmis par l’établissement.')}</Text> : null}
    {!error && !loading && studentsReady && studentTotal > 0 && student && !dayItems.length ? <TimetableEmptyState title={t(language, items.length ? 'Aucun cours prévu ce jour-là.' : 'Aucun créneau reçu')} description={t(language, items.length ? 'Aucun cours n’est prévu pour le jour sélectionné dans les créneaux publiés.' : 'Aucun créneau récurrent n’a été retourné pour la classe de cet élève.')} palette={palette} styles={s} reduceMotion={reduceMotion} /> : null}

    {!error && dayItems.length > 0 ? <Animated.View style={[s.timeline, { opacity: dayOpacity }]}>
      {dayItems.map((item, index) => <React.Fragment key={item.id}><CourseTimeline item={item} marker={markers[index]} palette={palette} styles={s} reduceMotion={reduceMotion} onPress={() => setSelectedCourse(item)} />{index < dayItems.length - 1 && intervalMinutes(item.ends_at, dayItems[index + 1].starts_at) > 0 ? <View style={s.freeSlot}><View style={s.freeSlotLine} /><Text style={s.freeSlotText}>{t(language, 'Créneau libre')} · {formatDuration(intervalMinutes(item.ends_at, dayItems[index + 1].starts_at), language)}</Text><View style={s.freeSlotLine} /></View> : null}</React.Fragment>)}
    </Animated.View> : null}

    <Modal visible={Boolean(selectedCourse)} animationType={reduceMotion ? 'none' : 'slide'} transparent statusBarTranslucent onRequestClose={() => setSelectedCourse(null)}>
      <View style={s.modalRoot}><Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} style={[StyleSheet.absoluteFill, s.backdrop]} onPress={() => setSelectedCourse(null)} />
        {selectedCourse ? <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}><View style={s.sheetHandle} /><View style={s.sheetHeader}><View style={s.courseIcon}><CampusIcon name="school" size={20} color={palette.accent} /></View><View style={s.sheetHeaderCopy}><Text style={s.sheetTitle}>{selectedCourse.subject || t(language, 'Cours')}</Text><Text style={s.sheetMeta}>{formatFullDate(selectedDate)}</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setSelectedCourse(null)} style={s.closeButton}><CampusIcon name="close" size={19} color={palette.muted} /></TouchableOpacity></View>
          <View style={s.sheetTime}><CampusIcon name="calendar" size={17} color={palette.accent} /><Text style={s.sheetTimeText}>{timeLabel(selectedCourse.starts_at)} – {timeLabel(selectedCourse.ends_at)}</Text>{durationMinutes(selectedCourse.starts_at, selectedCourse.ends_at) > 0 ? <Text style={s.sheetDuration}>{formatDuration(durationMinutes(selectedCourse.starts_at, selectedCourse.ends_at), language)}</Text> : null}</View>
          <View style={s.detailList}>{selectedCourse.teacher ? <Detail icon="profile" label={t(language, 'Enseignant')} value={selectedCourse.teacher} styles={s} palette={palette} /> : null}<Detail icon="children" label={t(language, 'Classe')} value={selectedCourse.classroom.name} styles={s} palette={palette} />{selectedCourse.room ? <Detail icon="school" label={t(language, 'Salle')} value={selectedCourse.room} styles={s} palette={palette} /> : null}</View>
          <Text style={s.detailFootnote}>{t(language, 'Détail d’un créneau récurrent du planning scolaire.')}</Text>
        </View> : null}
      </View>
    </Modal>

    {studentsReady && studentTotal > 1 ? <Modal visible={studentPickerOpen} animationType={reduceMotion ? 'none' : 'slide'} transparent statusBarTranslucent onRequestClose={() => setStudentPickerOpen(false)}>
      <View style={s.modalRoot}><Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} style={[StyleSheet.absoluteFill, s.backdrop]} onPress={() => setStudentPickerOpen(false)} />
        <View style={[s.sheet, s.studentSheet, { paddingBottom: Math.max(insets.bottom, 16) }]}><View style={s.sheetHandle} /><View style={s.sheetHeader}><View style={s.sheetHeaderCopy}><Text style={s.sheetTitle}>{t(language, 'Choisir un profil scolaire')}</Text><Text style={s.sheetMeta}>{t(language, 'Le planning affiché dépend de la classe sélectionnée.')}</Text></View><TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer')} onPress={() => setStudentPickerOpen(false)} style={s.closeButton}><CampusIcon name="close" size={19} color={palette.muted} /></TouchableOpacity></View>
          <ScrollView style={s.studentList} showsVerticalScrollIndicator={false}>{students.map(option => { const active = option.enrollment_id === student?.enrollment_id; return <TouchableOpacity key={option.enrollment_id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => { onStudentSelect(option); setStudentPickerOpen(false); }} style={[s.studentOption, active && s.studentOptionActive]}><View style={s.optionAvatar}><Text style={s.optionAvatarText}>{initials(`${option.first_name} ${option.last_name}`)}</Text></View><View style={s.studentCopy}><Text style={s.studentName} numberOfLines={1}>{option.first_name} {option.last_name}</Text><Text style={s.studentMeta}>{option.classroom ?? t(language, 'Classe non définie')}</Text></View>{active ? <CampusIcon name="check" size={18} color={palette.accent} /> : null}</TouchableOpacity>; })}</ScrollView>
          {canLoadMoreStudents && onLoadMoreStudents ? <TouchableOpacity accessibilityRole="button" disabled={loadingMoreStudents} onPress={onLoadMoreStudents} style={[s.retryButton, { alignSelf: 'center', marginTop: 8, marginBottom: 12 }]}><Text style={s.retryText}>{t(language, loadingMoreStudents ? 'Chargement…' : 'Charger la suite')}</Text></TouchableOpacity> : null}
        </View>
      </View>
    </Modal> : null}
  </Animated.View>;
}

function CourseTimeline({ item, marker, palette, styles, reduceMotion, onPress }: { item: TimetableItem; marker: CourseMarker; palette: ReturnType<typeof getSchoolPalette>; styles: ReturnType<typeof createStyles>; reduceMotion: boolean; onPress: () => void }) {
  const language = useLanguage();
  const status = marker === 'current' ? t(language, 'En cours') : marker === 'next' ? t(language, 'Prochain cours') : marker === 'ended' ? t(language, 'Terminé') : null;
  const opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const translateY = useRef(new Animated.Value(reduceMotion ? 0 : 6)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) { opacity.setValue(1); translateY.setValue(0); pulse.setValue(0); return; }
    const enter = Animated.parallel([Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true, isInteraction: false }), Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true, isInteraction: false })]);
    enter.start();
    return () => enter.stop();
  }, [reduceMotion, opacity, translateY, pulse]);
  useEffect(() => {
    if (reduceMotion || marker !== 'current') { pulse.stopAnimation(); pulse.setValue(0); return; }
    const animation = Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true, isInteraction: false }), Animated.timing(pulse, { toValue: 0, duration: 1100, useNativeDriver: true, isInteraction: false })]));
    animation.start();
    return () => animation.stop();
  }, [marker, reduceMotion, pulse]);
  const duration = durationMinutes(item.starts_at, item.ends_at);
  return <Animated.View style={{ opacity, transform: [{ translateY }] }}><View style={styles.timelineRow}><View style={styles.timeColumn}><Text style={styles.timeStart}>{timeLabel(item.starts_at)}</Text><Text style={styles.timeEnd}>{timeLabel(item.ends_at)}</Text><Animated.View style={[styles.timelineDot, marker === 'current' && styles.timelineDotActive, marker === 'ended' && styles.timelineDotEnded, marker === 'current' && !reduceMotion ? { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.76, 1] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] }) }] } : null]} /></View><Pressable accessibilityRole="button" accessibilityLabel={`${item.subject || t(language, 'Cours')}, ${timeLabel(item.starts_at)} – ${timeLabel(item.ends_at)}`} onPress={onPress} style={({ pressed }) => [styles.courseCard, marker === 'current' && styles.courseCurrent, marker === 'ended' && styles.courseEnded, pressed && { transform: [{ scale: 0.985 }] }]}>
    <View style={[styles.courseAccent, marker === 'current' && styles.courseAccentCurrent, marker === 'ended' && styles.courseAccentEnded]} /><View style={styles.courseCardContent}><View style={styles.courseTitleRow}><View style={styles.courseSubjectIcon}><CampusIcon name="school" size={14} color={palette.accent} /></View><Text style={styles.courseSubject} numberOfLines={2}>{item.subject || t(language, 'Cours')}</Text>{status ? <View style={[styles.courseBadge, marker === 'current' && styles.currentBadge, marker === 'ended' && styles.endedBadge]}><Text style={[styles.courseBadgeText, marker === 'current' && styles.currentBadgeText, marker === 'ended' && styles.endedBadgeText]}>{status}</Text></View> : null}</View><View style={styles.courseMetadata}>{item.teacher ? <Text style={styles.courseMeta}>{item.teacher}</Text> : null}<Text style={styles.courseMeta}>{item.classroom.name}</Text>{item.room ? <Text style={styles.courseMeta}>{item.room}</Text> : null}</View><View style={styles.courseFooter}>{duration > 0 ? <Text style={styles.duration}>{formatDuration(duration, language)}</Text> : <View /> }<CampusIcon name="chevron" size={15} color={palette.muted} /></View></View>
  </Pressable></View></Animated.View>;
}

function TimetableEmptyState({ title, description, palette, styles, reduceMotion }: { title: string; description: string; palette: ReturnType<typeof getSchoolPalette>; styles: ReturnType<typeof createStyles>; reduceMotion: boolean }) {
  const iconY = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) { iconY.setValue(0); return; }
    const animation = Animated.loop(Animated.sequence([Animated.timing(iconY, { toValue: -3, duration: 900, useNativeDriver: true, isInteraction: false }), Animated.timing(iconY, { toValue: 0, duration: 900, useNativeDriver: true, isInteraction: false })]));
    animation.start();
    return () => animation.stop();
  }, [iconY, reduceMotion]);
  return <View style={styles.emptyState}><Animated.View style={[styles.emptyIcon, { transform: [{ translateY: iconY }] }]}><CampusIcon name="calendar" size={24} color={palette.accent} /></Animated.View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyDescription}>{description}</Text></View>;
}

function Detail({ icon, label, value, styles, palette }: { icon: 'profile' | 'children' | 'school'; label: string; value: string; styles: ReturnType<typeof createStyles>; palette: ReturnType<typeof getSchoolPalette> }) {
  return <View style={styles.detailRow}><View style={styles.detailIcon}><CampusIcon name={icon} size={16} color={palette.accent} /></View><View style={styles.detailCopy}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View></View>;
}

function createStyles(p: ReturnType<typeof getSchoolPalette>, width: number) {
  const compact = width < 360;
  return StyleSheet.create({
    root: { gap: 12, paddingBottom: 4 },
    studentCard: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 17, borderWidth: 1, borderColor: p.border, backgroundColor: p.surface, shadowColor: p.shadow, shadowOpacity: 0.04, shadowRadius: 7, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
    avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: p.accent, fontSize: 13, fontWeight: '800' }, studentCopy: { flex: 1, minWidth: 0, gap: 3 }, studentName: { color: p.title, fontSize: 13, lineHeight: 18, fontWeight: '800' }, studentMeta: { color: p.muted, fontSize: 11, lineHeight: 15 }, selectorButton: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: p.border, backgroundColor: p.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
    weekSelector: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: compact ? 5 : 8, paddingHorizontal: 2 }, weekArrow: { width: 34, height: 34, borderRadius: 12, backgroundColor: p.surface, borderWidth: 1, borderColor: p.border, alignItems: 'center', justifyContent: 'center' }, disabledArrow: { opacity: 0.42 }, weekLabelWrap: { flex: 1, minWidth: 0, alignItems: 'center' }, weekLabel: { color: p.title, fontSize: compact ? 12 : 13, lineHeight: 17, fontWeight: '800', textAlign: 'center' }, weekCaption: { color: p.muted, fontSize: 9, lineHeight: 13, textAlign: 'center' }, todayButton: { minHeight: 32, paddingHorizontal: compact ? 7 : 10, borderRadius: 11, backgroundColor: p.iconBlueBg, justifyContent: 'center' }, todayText: { color: p.accent, fontSize: 10, fontWeight: '800' },
    daysRow: { gap: 7, paddingVertical: 2, paddingRight: 4 }, dayCard: { width: Math.max(39, Math.min(48, (width - 32 - 42) / 7)), height: 66, paddingVertical: 7, borderRadius: 15, borderWidth: 1, borderColor: p.border, backgroundColor: p.surface, alignItems: 'center', justifyContent: 'space-between' }, daySelected: { backgroundColor: p.accent, borderColor: p.accent }, dayToday: { borderColor: p.accent }, dayOutside: { opacity: 0.38 }, dayName: { color: p.muted, fontSize: 9, lineHeight: 12, fontWeight: '700', textTransform: 'capitalize' }, dayNumber: { color: p.title, fontSize: 15, lineHeight: 18, fontWeight: '800' }, daySelectedText: { color: '#FFFFFF' }, outsideText: { color: p.muted }, dayDot: { width: 4, height: 4, borderRadius: 2 }, dayDotFilled: { backgroundColor: p.accent }, dayDotSelected: { backgroundColor: '#FFFFFF' }, dayDotHidden: { backgroundColor: 'transparent' },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 2, paddingBottom: 3 }, summaryDate: { flex: 1, minWidth: 0, gap: 3 }, summaryTitle: { color: p.title, fontSize: 15, lineHeight: 20, fontWeight: '800', textTransform: 'capitalize' }, summarySubtitle: { color: p.muted, fontSize: 11, lineHeight: 15 }, todayMarker: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, minHeight: 25, borderRadius: 9, backgroundColor: p.iconBlueBg }, todayMarkerDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: p.accent }, todayMarkerText: { color: p.accent, fontSize: 9, fontWeight: '800' }, recurringNote: { color: p.muted, fontSize: 10, lineHeight: 15, marginTop: -4 },
    timeline: { gap: 9 }, timelineRow: { flexDirection: 'row', alignItems: 'stretch', gap: 9 }, timeColumn: { width: 47, alignItems: 'flex-start', paddingTop: 11, position: 'relative' }, timeStart: { color: p.accent, fontSize: 10, lineHeight: 14, fontWeight: '800' }, timeEnd: { color: p.muted, fontSize: 9, lineHeight: 13, marginTop: 4 }, timelineDot: { position: 'absolute', right: -1, top: 16, width: 7, height: 7, borderRadius: 4, backgroundColor: p.accent, borderWidth: 1, borderColor: p.surface }, timelineDotActive: { width: 9, height: 9, right: -2, top: 15, backgroundColor: p.success }, timelineDotEnded: { backgroundColor: p.muted }, courseCard: { flex: 1, minWidth: 0, flexDirection: 'row', overflow: 'hidden', borderRadius: 15, borderWidth: 1, borderColor: p.border, backgroundColor: p.surface, shadowColor: p.shadow, shadowOpacity: 0.035, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 }, courseCurrent: { borderColor: p.accent, backgroundColor: p.surfaceSoft }, courseEnded: { backgroundColor: p.surfaceSoft }, courseAccent: { width: 3, backgroundColor: p.accent, opacity: 0.68 }, courseAccentCurrent: { opacity: 1 }, courseAccentEnded: { backgroundColor: p.muted, opacity: 0.42 }, courseCardContent: { flex: 1, minWidth: 0, gap: 7, padding: 11 }, courseTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 }, courseSubjectIcon: { width: 22, height: 22, marginTop: -2, borderRadius: 7, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, courseSubject: { flex: 1, minWidth: 0, color: p.title, fontSize: 14, lineHeight: 18, fontWeight: '700' }, courseBadge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 7, backgroundColor: p.iconBlueBg }, currentBadge: { backgroundColor: p.successBg }, endedBadge: { backgroundColor: p.surfaceSoft }, courseBadgeText: { color: p.accent, fontSize: 8, fontWeight: '800' }, currentBadgeText: { color: p.success }, endedBadgeText: { color: p.muted }, courseMetadata: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 9, rowGap: 3 }, courseMeta: { color: p.muted, fontSize: 10, lineHeight: 14 }, courseFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 1 }, duration: { color: p.muted, fontSize: 9, lineHeight: 13, fontWeight: '600' }, freeSlot: { minHeight: 22, flexDirection: 'row', alignItems: 'center', gap: 7, marginLeft: 56 }, freeSlotLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: p.border }, freeSlotText: { color: p.muted, fontSize: 9, lineHeight: 13 },
    skeleton: { gap: 10 }, errorCard: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 11, borderRadius: 15, borderWidth: 1, borderColor: p.danger, backgroundColor: p.surface }, errorIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: p.dangerBg, alignItems: 'center', justifyContent: 'center' }, errorCopy: { flex: 1, minWidth: 0, gap: 3 }, errorTitle: { color: p.title, fontSize: 11, lineHeight: 15, fontWeight: '700' }, errorText: { color: p.muted, fontSize: 10, lineHeight: 14 }, retryButton: { minHeight: 36, paddingHorizontal: 10, borderRadius: 11, backgroundColor: p.iconBlueBg, justifyContent: 'center' }, retryText: { color: p.accent, fontSize: 10, fontWeight: '800' },
    emptyState: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 7 }, emptyIcon: { width: 50, height: 50, borderRadius: 17, marginBottom: 8, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { color: p.title, fontSize: 13, lineHeight: 18, fontWeight: '800', textAlign: 'center' }, emptyDescription: { maxWidth: 290, color: p.muted, fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 3 },
    modalRoot: { flex: 1, justifyContent: 'flex-end' }, backdrop: { backgroundColor: 'rgba(3,13,29,0.50)' }, sheet: { maxHeight: '82%', paddingTop: 9, paddingHorizontal: 18, borderTopLeftRadius: 25, borderTopRightRadius: 25, borderWidth: 1, borderBottomWidth: 0, borderColor: p.border, backgroundColor: p.surface, shadowColor: p.shadow, shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: -5 }, elevation: 15 }, studentSheet: { maxHeight: '75%' }, sheetHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', backgroundColor: p.border, marginBottom: 13 }, sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 14 }, courseIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, sheetHeaderCopy: { flex: 1, minWidth: 0, gap: 3 }, sheetTitle: { color: p.title, fontSize: 17, lineHeight: 22, fontWeight: '800' }, sheetMeta: { color: p.muted, fontSize: 11, lineHeight: 15 }, closeButton: { width: 36, height: 36, borderRadius: 12, backgroundColor: p.surfaceSoft, borderWidth: 1, borderColor: p.border, alignItems: 'center', justifyContent: 'center' }, sheetTime: { minHeight: 45, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, borderRadius: 13, backgroundColor: p.surfaceSoft, borderWidth: 1, borderColor: p.border }, sheetTimeText: { flex: 1, color: p.title, fontSize: 13, fontWeight: '800' }, sheetDuration: { color: p.accent, fontSize: 11, fontWeight: '700' }, detailList: { gap: 6, paddingTop: 13 }, detailRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 }, detailIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, detailCopy: { flex: 1, minWidth: 0, gap: 2 }, detailLabel: { color: p.muted, fontSize: 10, lineHeight: 13 }, detailValue: { color: p.title, fontSize: 12, lineHeight: 16, fontWeight: '700' }, detailFootnote: { color: p.muted, fontSize: 10, lineHeight: 15, paddingTop: 8 }, studentList: { flexShrink: 1 }, studentOption: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: p.border }, studentOptionActive: { backgroundColor: p.surfaceSoft, borderRadius: 13 }, optionAvatar: { width: 38, height: 38, borderRadius: 13, backgroundColor: p.iconBlueBg, alignItems: 'center', justifyContent: 'center' }, optionAvatarText: { color: p.accent, fontSize: 12, fontWeight: '800' }, modalStudentName: { color: p.title, fontSize: 12, fontWeight: '800' },
  });
}
