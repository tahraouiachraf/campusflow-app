import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { AppBadge, AppButton, AppCard, AppSection, AppText } from '@/shared/components';
import { AppErrorState } from '@/components/FeedbackStates';
import { EmptyState } from '@/components/EmptyState';
import { CampusIcon } from '@/components/CampusIcon';
import { SchoolProfileState } from '@/components/SchoolProfileState';
import { ApiError } from '@/api';
import type { ApiStudent } from '@/api';
import { t, useLanguage } from '@/i18n';
import { getThemeColors, spacing } from '@/theme';
import { errorMessage } from '@/shared/utils/errors';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';
import { fetchHomework } from './homeworkApi';
import { HomeworkSummaryCard } from './HomeworkSummaryCard';
import { formatHomeworkDueDate, homeworkStatusLabel, homeworkStatusTone, mergeHomeworkItems } from './homework.utils';
import type { HomeworkItem, HomeworkPagination, HomeworkStatus, HomeworkSummary } from './homework.types';
import { HomeworkDetailScreen } from './HomeworkDetailScreen';
import { HomeworkListSkeleton, HomeworkSummarySkeleton } from './HomeworkSkeleton';

type Props = {
  serverUrl: string; schoolId: string; enrollmentId: string; yearId: string; yearName: string; token: string;
  student: ApiStudent | null; studentTotal: number; studentsResolved: boolean; studentsError: boolean; studentsErrorMessage?: string;
  schoolYearAvailable: boolean; profileType: MobileAccountProfile; scopeKey: string; detailId: string | null;
  darkMode: boolean; canWriteProgress: boolean; onUnauthorized: () => void; onOpenDetail: (id: string) => void; onRetryStudents: () => void;
  summary: HomeworkSummary | null; summaryLoading: boolean; summaryError?: string; onRetrySummary: () => void; onRefreshSummary: () => void;
  loadListWhileDetail?: boolean;
};

type SubjectOption = { id: string; label: string };
type StatusFilter = 'all' | HomeworkStatus;
const pageSize = 20;

export function HomeworkScreen(props: Props) {
  const { serverUrl, schoolId, enrollmentId, yearId, yearName, token, student, studentTotal, studentsResolved, studentsError, studentsErrorMessage, schoolYearAvailable, profileType, scopeKey, detailId, darkMode, canWriteProgress, onUnauthorized, onOpenDetail, onRetryStudents, summary, summaryLoading, summaryError, onRetrySummary, onRefreshSummary, loadListWhileDetail = false } = props;
  const language = useLanguage();
  const theme = getThemeColors(darkMode);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [subjectId, setSubjectId] = useState('all');
  const [filterScope, setFilterScope] = useState(scopeKey);
  const [items, setItems] = useState<HomeworkItem[]>([]);
  const [itemsScope, setItemsScope] = useState('');
  const [pagination, setPagination] = useState<HomeworkPagination | null>(null);
  const [listLoading, setListLoading] = useState(false);
  const [listRequestKey, setListRequestKey] = useState('');
  const [listError, setListError] = useState('');
  const [listErrorKey, setListErrorKey] = useState('');
  const [listRetry, setListRetry] = useState(0);
  const [moreLoading, setMoreLoading] = useState(false);
  const [moreError, setMoreError] = useState('');
  const [subjectOptions, setSubjectOptions] = useState<SubjectOption[]>([]);
  const [subjectScope, setSubjectScope] = useState('');
  const [observedPages, setObservedPages] = useState(0);
  const moreRequest = useRef<AbortController | null>(null);
  const moreInFlight = useRef(false);
  const listKey = JSON.stringify([scopeKey, status, subjectId]);
  const listKeyRef = useRef(listKey);
  listKeyRef.current = listKey;
  const listEnabledRef = useRef(!detailId || loadListWhileDetail);
  listEnabledRef.current = !detailId || loadListWhileDetail;
  const subjectRequestScopeRef = useRef(scopeKey);
  subjectRequestScopeRef.current = scopeKey;
  const activeSubjectOptions = subjectScope === scopeKey ? subjectOptions : [];
  const visibleItems = itemsScope === listKey ? items : [];
  const visiblePagination = itemsScope === listKey ? pagination : null;
  const visibleListError = listErrorKey === listKey ? listError : '';
  const initialListLoading = Boolean(scopeKey) && (listRequestKey !== listKey || listLoading && itemsScope !== listKey);

  const subjectOptionsRef = useRef<SubjectOption[]>([]);
  const subjectOptionsScopeRef = useRef('');
  const noteSubjects = useCallback((received: HomeworkItem[], requestedScope: string) => {
    if (!requestedScope || subjectRequestScopeRef.current !== requestedScope) return;
    if (subjectOptionsScopeRef.current !== requestedScope) { subjectOptionsRef.current = []; subjectOptionsScopeRef.current = requestedScope; setSubjectScope(requestedScope); }
    const merged = new Map(subjectOptionsRef.current.map(option => [option.id, option]));
    received.forEach(item => { if (item.subject_id && item.subject?.trim()) merged.set(item.subject_id, { id: item.subject_id, label: item.subject }); });
    const next = [...merged.values()].sort((a, b) => a.label.localeCompare(b.label, language));
    subjectOptionsRef.current = next;
    setSubjectOptions(next);
  }, [language]);

  useEffect(() => () => { const request = moreRequest.current; request?.abort(); }, []);

  useEffect(() => {
    moreRequest.current?.abort(); moreRequest.current = null; moreInFlight.current = false; setMoreLoading(false);
    setItems([]); setItemsScope(''); setPagination(null);
    setListError(''); setListErrorKey(''); setSubjectOptions([]); subjectOptionsRef.current = []; subjectOptionsScopeRef.current = ''; setSubjectScope(''); setObservedPages(0); setMoreError('');
    setStatus('all'); setSubjectId('all'); setFilterScope(scopeKey);
  }, [scopeKey]);

  useEffect(() => {
    if (!scopeKey || filterScope !== scopeKey || !listEnabledRef.current) { setListLoading(false); return; }
    const controller = new AbortController();
    const requestedKey = listKey;
    const filters = { ...(status === 'all' ? {} : { status }), ...(subjectId === 'all' ? {} : { subject_id: subjectId }) };
    setListRequestKey(requestedKey); setListLoading(true); setListError(''); setListErrorKey(''); setMoreError('');
    void fetchHomework(serverUrl, schoolId, enrollmentId, yearId, token, { page: 1, perPage: pageSize, filters, signal: controller.signal })
      .then(result => {
        if (controller.signal.aborted || listKeyRef.current !== requestedKey) return;
        setItems(result.items); setItemsScope(requestedKey); setPagination(result.pagination); setObservedPages(result.items.length ? 1 : 0);
        noteSubjects(result.items, scopeKey);
      })
      .catch(reason => {
        if (controller.signal.aborted || listKeyRef.current !== requestedKey) return;
        if (reason instanceof ApiError && reason.status === 401) onUnauthorized();
        else { setListError(errorMessage(reason, language)); setListErrorKey(requestedKey); }
      })
      .finally(() => { if (!controller.signal.aborted && listKeyRef.current === requestedKey) setListLoading(false); });
    return () => controller.abort();
  }, [enrollmentId, filterScope, language, listKey, listRetry, noteSubjects, onUnauthorized, schoolId, scopeKey, serverUrl, status, subjectId, token, yearId]);

  const refresh = () => { onRefreshSummary(); setListRetry(value => value + 1); };
  const loadMore = async () => {
    if (!scopeKey || !visiblePagination || visiblePagination.current_page >= visiblePagination.last_page || moreInFlight.current) return;
    const requestedKey = listKey;
    const requestedScope = scopeKey;
    const nextPage = visiblePagination.current_page + 1;
    const filters = { ...(status === 'all' ? {} : { status }), ...(subjectId === 'all' ? {} : { subject_id: subjectId }) };
    const controller = new AbortController();
    moreRequest.current?.abort(); moreRequest.current = controller; moreInFlight.current = true;
    setMoreLoading(true); setMoreError('');
    try {
      const result = await fetchHomework(serverUrl, schoolId, enrollmentId, yearId, token, { page: nextPage, perPage: pageSize, filters, signal: controller.signal });
      if (controller.signal.aborted || listKeyRef.current !== requestedKey) return;
      setItems(current => mergeHomeworkItems(itemsScope === requestedKey ? current : [], result.items));
      setItemsScope(requestedKey); setPagination(result.pagination); setObservedPages(value => value + (result.items.length ? 1 : 0));
      noteSubjects(result.items, requestedScope);
    } catch (reason) {
      if (controller.signal.aborted || listKeyRef.current !== requestedKey) return;
      if (reason instanceof ApiError && reason.status === 401) onUnauthorized();
      else setMoreError(errorMessage(reason, language));
    } finally {
      if (moreRequest.current === controller) { moreRequest.current = null; moreInFlight.current = false; setMoreLoading(false); }
    }
  };

  const retryMore = async () => { setMoreError(''); await loadMore(); };
  const setStatusFilter = (value: StatusFilter) => { if (value !== status) setStatus(value); };
  const summaryValue = summary;

  if (!schoolYearAvailable) return <SchoolProfileState kind="no-academic-year" darkMode={darkMode} />;
  if (studentsError) return <SchoolProfileState kind="error" darkMode={darkMode} errorMessage={studentsErrorMessage} onRetry={onRetryStudents} />;
  if (!studentsResolved) return <HomeworkListSkeleton />;
  if (studentTotal === 0) return <SchoolProfileState kind={profileType === 'student' ? 'student-empty' : 'parent-empty'} darkMode={darkMode} />;
  if (!student || !enrollmentId) return <SchoolProfileState kind={profileType === 'student' ? 'student-ambiguous' : 'parent-select'} darkMode={darkMode} />;

  return <View style={{ gap: spacing.sectionCompact }}>
    {detailId ? <HomeworkDetailScreen key={`${scopeKey}:${detailId}`} serverUrl={serverUrl} schoolId={schoolId} enrollmentId={enrollmentId} yearId={yearId} token={token} homeworkId={detailId} scopeKey={scopeKey} darkMode={darkMode} canWriteProgress={canWriteProgress} onUnauthorized={onUnauthorized} onSaved={refresh} /> : <>
      {!(profileType === 'parent' && studentTotal > 1) ? <StudentContext student={student} yearName={yearName} darkMode={darkMode} /> : null}
      {summaryError && summaryValue ? <AppErrorState compact title="Actualisation de la synthèse impossible. Les données précédentes sont conservées." description={summaryError} onRetry={onRetrySummary} darkMode={darkMode} /> : null}
      {summaryLoading && !summaryValue ? <HomeworkSummarySkeleton /> : summaryError && !summaryValue ? <AppErrorState compact title="Synthèse indisponible." description={summaryError} onRetry={onRetrySummary} darkMode={darkMode} /> : summaryValue ? <HomeworkSummaryCard summary={summaryValue} darkMode={darkMode} /> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}><AppButton label={t(language, 'Actualiser')} onPress={refresh} variant="outline" size="small" darkMode={darkMode} accessibilityLabel={t(language, 'Actualiser les devoirs')} /></View>

      <AppSection title={t(language, 'Filtres de statut')} darkMode={darkMode}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
          {([['all', 'Tous'], ['pending', 'À faire'], ['completed', 'Terminés'], ['overdue', 'En retard']] as const).map(([value, label]) => {
            const selected = status === value;
            return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setStatusFilter(value)} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 14, justifyContent: 'center', borderWidth: 1, borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primarySoft : theme.surface }}>
              <AppText variant="label" color={selected ? theme.primary : theme.textSecondary} darkMode={darkMode}>{t(language, label)}</AppText>
            </Pressable>;
          })}
        </ScrollView>
      </AppSection>

      <AppSection title={t(language, 'Matière')} darkMode={darkMode}>
        <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ marginBottom: 8 }}>{t(language, 'Les matières proposées proviennent des devoirs déjà chargés et se complètent avec les pages suivantes.')}</AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
          <SubjectPill label={t(language, 'Toutes les matières')} selected={subjectId === 'all'} onPress={() => setSubjectId('all')} darkMode={darkMode} />
          {activeSubjectOptions.map(option => <SubjectPill key={option.id} label={option.label} selected={subjectId === option.id} onPress={() => setSubjectId(option.id)} darkMode={darkMode} />)}
        </ScrollView>
      </AppSection>

      <AppSection title={t(language, 'Exercices et devoirs')} icon="grades" darkMode={darkMode}>
        {visibleListError && visibleItems.length ? <AppErrorState compact title="Actualisation impossible." description={visibleListError} onRetry={() => setListRetry(value => value + 1)} darkMode={darkMode} /> : null}
        {initialListLoading && !visibleItems.length ? <HomeworkListSkeleton /> : null}
        {visibleListError && !visibleItems.length ? <AppErrorState title="Impossible de charger les devoirs." description={visibleListError} onRetry={() => setListRetry(value => value + 1)} darkMode={darkMode} /> : null}
        {!initialListLoading && !visibleListError && !visibleItems.length ? <EmptyState icon="grades" title={status === 'all' && subjectId === 'all' ? 'Aucun devoir disponible' : 'Aucun devoir ne correspond aux filtres'} description={status === 'all' && subjectId === 'all' ? 'Les devoirs publiés par votre établissement apparaîtront ici.' : 'Modifiez les filtres pour afficher d’autres devoirs.'} /> : null}
        {visibleItems.map(item => <HomeworkListCard key={item.id} item={item} language={language} darkMode={darkMode} onPress={() => onOpenDetail(item.id)} />)}
        {visiblePagination && visiblePagination.current_page < visiblePagination.last_page ? moreError
          ? <AppErrorState compact title="Chargement de la page suivante impossible." description={moreError} onRetry={() => { void retryMore(); }} darkMode={darkMode} />
          : <AppButton label={t(language, 'Charger plus')} onPress={() => { void loadMore(); }} loading={moreLoading} disabled={moreLoading} variant="outline" darkMode={darkMode} /> : null}
        {visiblePagination ? <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ textAlign: 'center', marginTop: 6 }}>{t(language, 'Page')} {visiblePagination.current_page}/{visiblePagination.last_page} · {visiblePagination.total}</AppText> : null}
        {observedPages > 1 ? <AppText variant="caption" tone="secondary" darkMode={darkMode}>{t(language, 'Le filtre matière s’étend à mesure que vous chargez les devoirs.')}</AppText> : null}
      </AppSection>
    </>}
  </View>;
}

function StudentContext({ student, yearName, darkMode }: { student: ApiStudent; yearName: string; darkMode: boolean }) {
  const language = useLanguage();
  return <AppCard darkMode={darkMode} variant="outlined" padding="compact">
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
      <View style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: getThemeColors(darkMode).primarySoft }}><CampusIcon name="profile" size={21} color={getThemeColors(darkMode).primary} /></View>
      <View style={{ flex: 1, minWidth: 0 }}><AppText variant="bodyMedium" darkMode={darkMode} numberOfLines={2}>{student.first_name} {student.last_name}</AppText><AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={2}>{[student.classroom, yearName ? `${t(language, 'Année scolaire')} ${yearName}` : null].filter(Boolean).join(' · ')}</AppText></View>
    </View>
  </AppCard>;
}

function HomeworkSummaryCards({ summary, darkMode }: { summary: HomeworkSummary; darkMode: boolean }) {
  const language = useLanguage();
  const metrics = [
    { label: 'À faire', value: summary.pending_count, icon: 'calendar' as const, tone: 'warning' as const },
    { label: 'Terminés', value: summary.completed_count, icon: 'check' as const, tone: 'success' as const },
    { label: 'En retard', value: summary.overdue_count, icon: 'calendar' as const, tone: 'danger' as const },
  ];
  return <View accessibilityLabel={t(language, 'Synthèse des devoirs')} style={{ flexDirection: 'row', gap: 8 }}>
    {metrics.map(metric => <AppCard key={metric.label} darkMode={darkMode} variant="outlined" padding="compact" style={{ flex: 1, minWidth: 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><CampusIcon name={metric.icon} size={15} color={getThemeColors(darkMode)[metric.tone]} /><AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={2} style={{ flex: 1 }}>{t(language, metric.label)}</AppText></View>
      <AppText variant="sectionTitle" tone={metric.tone} darkMode={darkMode} style={{ marginTop: 6 }}>{metric.value}</AppText>
    </AppCard>)}
  </View>;
}

function SubjectPill({ label, selected, onPress, darkMode }: { label: string; selected: boolean; onPress: () => void; darkMode: boolean }) {
  const theme = getThemeColors(darkMode);
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={{ minHeight: 44, paddingHorizontal: 13, borderRadius: 14, justifyContent: 'center', borderWidth: 1, borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primarySoft : theme.surface }}>
    <AppText variant="label" color={selected ? theme.primary : theme.textSecondary} darkMode={darkMode} numberOfLines={1}>{label}</AppText>
  </Pressable>;
}

function HomeworkListCard({ item, language, darkMode, onPress }: { item: HomeworkItem; language: ReturnType<typeof useLanguage>; darkMode: boolean; onPress: () => void }) {
  const theme = getThemeColors(darkMode);
  const tone = homeworkStatusTone(item.status);
  return <AppCard darkMode={darkMode} variant="interactive" padding="comfortable" onPress={onPress} accessibilityLabel={`${item.title}, ${t(language, homeworkStatusLabel[item.status])}`} style={{ marginTop: spacing.cardGap }}>
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
      <View style={{ width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primarySoft }}><CampusIcon name="grades" size={20} color={theme.primary} /></View>
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={1}>{item.subject ?? t(language, 'Matière non précisée')}</AppText>
        <AppText variant="cardTitle" darkMode={darkMode} numberOfLines={3}>{item.title}</AppText>
        <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={2}>{item.due_on ? `${t(language, 'Date limite')} · ${formatHomeworkDueDate(item.due_on, language)}` : t(language, 'Aucune date limite')}</AppText>
      </View>
      <CampusIcon name="chevron" size={18} color={theme.textSecondary} />
    </View>
    {item.instructions ? <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={2} style={{ marginTop: 10 }}>{item.instructions}</AppText> : null}
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 12 }}>
      <AppBadge tone={tone} darkMode={darkMode}>{t(language, homeworkStatusLabel[item.status])}</AppBadge>
      {item.classroom ? <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={1}>{item.classroom}</AppText> : null}
    </View>
  </AppCard>;
}
