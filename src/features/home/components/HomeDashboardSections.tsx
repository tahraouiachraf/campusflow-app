import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import type { ApiStudent } from '@/api';
import type { AttendanceItem, MessageItem, StudentFinance } from '@/types';
import { AppBadge, AppButton, AppCard, AppDivider, AppListItem, AppSection, AppText } from '@/shared/components';
import { SkeletonRows } from '@/components/Shared';
import { AppErrorState } from '@/components/FeedbackStates';
import { money } from '@/shared/utils/currency';
import { Text, t, useLanguage } from '@/i18n';
import { getThemeColors, spacing } from '@/theme/tokens';
import { nearestOutstandingDueDate, summarizeAttendance } from '../homeDashboard';
import { sortMessagesChronologically } from '@/features/school/components/messages/messages.utils';
import { MOBILE_FEATURES } from '@/config/app';
import { HomeworkSummaryCard } from '@/features/homework/HomeworkSummaryCard';
import { HomeworkSummarySkeleton } from '@/features/homework/HomeworkSkeleton';
import type { HomeworkSummary } from '@/features/homework/homework.types';

type Props = {
  student: ApiStudent | null;
  attendance: AttendanceItem[];
  attendanceLoading: boolean;
  attendanceError?: string;
  attendancePeriod: string;
  finance: StudentFinance | null;
  financeLoading: boolean;
  financeError?: string;
  messages: MessageItem[];
  messagesLoading: boolean;
  messagesError?: string;
  homeworkSummary: HomeworkSummary | null;
  homeworkSummaryLoading: boolean;
  homeworkSummaryError?: string;
  retryHomeworkSummary?: () => void;
  openHomework?: () => void;
  openHomeworkDetail?: (id: string) => void;
  retryAttendance?: () => void;
  retryFinance?: () => void;
  retryMessages?: () => void;
  unreadMessages: number;
  darkMode: boolean;
  openAttendance: () => void;
  openPayments: () => void;
  openMessages: () => void;
};

function formatPeriod(value: string, language: 'fr' | 'en') {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return '';
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1, 12);
  return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { month: 'long', year: 'numeric' }).format(date);
}

function formatDate(value: string, language: 'fr' | 'en') {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'short' }).format(date);
}

function formatMessageDate(value: string, language: 'fr' | 'en') {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
}

function Metric({ label, value, tone, darkMode }: { label: string; value: number; tone: 'success' | 'danger' | 'warning' | 'info'; darkMode: boolean }) {
  const colors = getThemeColors(darkMode);
  const color = colors[tone];
  const background = colors[`${tone}Soft` as 'successSoft' | 'dangerSoft' | 'warningSoft' | 'infoSoft'];
  return <View style={{ flex: 1, minWidth: 0, borderRadius: 14, padding: 12, gap: 5, backgroundColor: background }}>
    <AppText variant="amountSecondary" color={color} darkMode={darkMode}>{value}</AppText>
    <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={2}>{label}</AppText>
  </View>;
}

export function HomeDashboardSections({ student, attendance, attendanceLoading, attendanceError, attendancePeriod, finance, financeLoading, financeError, messages, messagesLoading, messagesError, homeworkSummary, homeworkSummaryLoading, homeworkSummaryError, retryHomeworkSummary, openHomework, openHomeworkDetail, retryAttendance, retryFinance, retryMessages, unreadMessages, darkMode, openAttendance, openPayments, openMessages }: Props) {
  const language = useLanguage();
  const { width } = useWindowDimensions();
  const columns = width >= 600 ? 4 : 2;
  const gap = spacing.sm;
  const attendanceSummary = summarizeAttendance(attendance);
  const period = formatPeriod(attendancePeriod, language);
  const dueDate = nearestOutstandingDueDate(finance);
  const sortedMessages = sortMessagesChronologically(messages).slice(0, 2);

  return <>
    {student ? <>
      {MOBILE_FEATURES.homework ? <AppSection title={t(language, 'Exercices et devoirs')} description={t(language, 'Prochaines échéances')} icon="grades" actionLabel={t(language, 'Voir tout')} onAction={openHomework} darkMode={darkMode} style={{ marginTop: spacing.section }}>
        {homeworkSummaryError && homeworkSummary ? <AppErrorState compact title="Actualisation de la synthèse impossible. Les données précédentes sont conservées." description={homeworkSummaryError} onRetry={retryHomeworkSummary} darkMode={darkMode} /> : null}
        {homeworkSummaryLoading && !homeworkSummary ? <HomeworkSummarySkeleton />
          : homeworkSummaryError && !homeworkSummary ? <AppErrorState compact title="Synthèse indisponible." description={homeworkSummaryError} onRetry={retryHomeworkSummary} darkMode={darkMode} />
            : homeworkSummary ? <HomeworkSummaryCard summary={homeworkSummary} darkMode={darkMode} showUpcoming onHomeworkPress={openHomeworkDetail} /> : null}
      </AppSection> : null}
      <AppSection title={t(language, 'Présences et retards')} description={period || undefined} icon="attendance" actionLabel={t(language, 'Voir le détail')} onAction={openAttendance} darkMode={darkMode} style={{ marginTop: spacing.section }}>
        <AppCard darkMode={darkMode} padding="compact">
          {attendanceLoading && !attendance.length ? <SkeletonRows count={2} variant="attendance" />
            : <>
              {attendanceError ? <AppErrorState compact title="Présences indisponibles." description={attendanceError} onRetry={retryAttendance} darkMode={darkMode} /> : null}
              {attendanceSummary.recognized === 0 ? <AppText variant="body" tone="secondary" darkMode={darkMode}>{t(language, attendanceError ? 'Aucune donnée précédente à afficher.' : 'Aucune donnée d’assiduité disponible pour cette période.')}</AppText>
                : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
                    <Metric label={t(language, 'Présents')} value={attendanceSummary.present} tone="success" darkMode={darkMode} />
                    <Metric label={t(language, 'Absences')} value={attendanceSummary.absent} tone="danger" darkMode={darkMode} />
                    <Metric label={t(language, 'Retards')} value={attendanceSummary.late} tone="warning" darkMode={darkMode} />
                    <Metric label={t(language, 'Justifiées')} value={attendanceSummary.justified} tone="info" darkMode={darkMode} />
                    <Metric label={t(language, 'Non justifiées')} value={attendanceSummary.unjustified} tone="danger" darkMode={darkMode} />
                  </View>}
            </>}
        </AppCard>
      </AppSection>

      <AppSection title={t(language, 'Situation financière')} description={`${student.first_name} ${student.last_name}`} icon="payments" actionLabel={t(language, 'Voir les paiements')} onAction={openPayments} darkMode={darkMode} style={{ marginTop: spacing.section }}>
        <AppCard darkMode={darkMode} padding="compact">
          {financeLoading && !finance ? <SkeletonRows count={2} variant="payment" />
            : !finance ? financeError ? <AppErrorState compact title="Situation financière indisponible." description={financeError} onRetry={retryFinance} darkMode={darkMode} /> : <AppText variant="body" tone="secondary" darkMode={darkMode}>{t(language, 'Situation financière indisponible.')}</AppText>
                : <>
                    {financeError ? <AppErrorState compact title="Actualisation financière impossible. Les données précédentes sont conservées." description={financeError} onRetry={retryFinance} darkMode={darkMode} /> : null}
                    <View style={{ flexDirection: 'row', gap, flexWrap: 'wrap' }}>
                      <View style={{ flex: 1, minWidth: 130, gap: 4 }}>
                        <AppText variant="caption" tone="secondary" darkMode={darkMode}>{t(language, 'Montant payé')}</AppText>
                        <AppText variant="cardTitle" darkMode={darkMode}>{money(finance.summary.paid_cents)}</AppText>
                      </View>
                      <View style={{ flex: 1, minWidth: 130, gap: 4 }}>
                        <AppText variant="caption" tone="secondary" darkMode={darkMode}>{t(language, 'Reste à régler')}</AppText>
                        <AppText variant="cardTitle" tone={finance.summary.balance_cents > 0 ? 'warning' : 'success'} darkMode={darkMode}>{money(finance.summary.balance_cents)}</AppText>
                      </View>
                    </View>
                    {dueDate ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap, marginTop: spacing.sm }}>
                      <AppText variant="caption" tone="secondary" darkMode={darkMode}>{t(language, 'Prochaine échéance')}</AppText>
                      <AppBadge tone="warning" compact darkMode={darkMode}>{formatDate(dueDate, language)}</AppBadge>
                    </View> : null}
                  </>}
        </AppCard>
      </AppSection>
    </> : null}

    <AppSection title={t(language, 'Messages')} description={t(language, 'Derniers messages reçus')} icon="message" actionLabel={t(language, 'Ouvrir les messages')} onAction={openMessages} darkMode={darkMode} style={{ marginTop: spacing.section }}>
      <AppCard darkMode={darkMode} padding="compact">
        {messagesLoading && !messages.length ? <SkeletonRows count={2} variant="message" />
          : <>
            {messagesError ? <AppErrorState compact title="Actualisation des messages impossible. Les données précédentes sont conservées." description={messagesError} onRetry={retryMessages} darkMode={darkMode} /> : null}
            {!sortedMessages.length ? <AppText variant="body" tone="secondary" darkMode={darkMode}>{t(language, messagesError ? 'Aucun message précédent à afficher.' : 'Aucun message à afficher.')}</AppText>
              : sortedMessages.map((message, index) => <React.Fragment key={message.id}>
                  {index ? <AppDivider darkMode={darkMode} /> : null}
                  <AppListItem
                    title={message.subject || t(language, 'Message sans objet')}
                    subtitle={[message.body?.replace(/\s+/g, ' ').trim(), formatMessageDate(message.sent_at, language)].filter(Boolean).join(' · ')}
                    icon="message"
                    minHeight={64}
                    darkMode={darkMode}
                    onPress={openMessages}
                    showChevron
                    trailing={message.read_at ? undefined : <AppBadge tone="info" compact darkMode={darkMode}>{t(language, 'Nouveau')}</AppBadge>}
                    accessibilityLabel={`${message.subject || t(language, 'Message sans objet')}. ${t(language, 'Ouvrir les messages')}`}
                  />
                </React.Fragment>)}
          </>}
        {unreadMessages > 0 ? <AppText variant="caption" tone="info" darkMode={darkMode} style={{ paddingHorizontal: spacing.sm, paddingBottom: spacing.xs }}>{t(language, 'Messages non lus')}: {unreadMessages}</AppText> : null}
      </AppCard>
    </AppSection>
  </>;
}
