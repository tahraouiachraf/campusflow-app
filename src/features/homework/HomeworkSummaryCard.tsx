import React from 'react';
import { Pressable, View } from 'react-native';
import { AppBadge, AppCard, AppDivider, AppText } from '@/shared/components';
import { CampusIcon } from '@/components/CampusIcon';
import { getThemeColors, spacing } from '@/theme';
import { t, useLanguage } from '@/i18n';
import { formatHomeworkDueDate, homeworkStatusLabel, homeworkStatusTone } from './homework.utils';
import type { HomeworkItem, HomeworkSummary } from './homework.types';

type Props = { summary: HomeworkSummary; darkMode: boolean; showUpcoming?: boolean; onHomeworkPress?: (id: string) => void };

/** Shared server-backed homework counters. Home may opt into the compact upcoming list. */
export function HomeworkSummaryCard({ summary, darkMode, showUpcoming = false, onHomeworkPress }: Props) {
  const language = useLanguage();
  const theme = getThemeColors(darkMode);
  const metrics = [
    { key: 'À faire', value: summary.pending_count, tone: 'warning' as const, icon: 'calendar' as const },
    { key: 'Terminés', value: summary.completed_count, tone: 'success' as const, icon: 'check' as const },
    { key: 'En retard', value: summary.overdue_count, tone: 'danger' as const, icon: 'calendar' as const },
  ];
  const upcoming = showUpcoming ? summary.upcoming_homework.slice(0, 2) : [];

  return <AppCard darkMode={darkMode} padding="compact" accessibilityLabel={t(language, 'Synthèse des devoirs')}>
    <View style={{ flexDirection: 'row', gap: spacing.xs }}>
      {metrics.map(metric => <View key={metric.key} accessibilityLabel={`${t(language, metric.key)}: ${metric.value}`} style={{ flex: 1, minWidth: 0, borderRadius: 13, paddingHorizontal: 9, paddingVertical: 10, gap: 5, backgroundColor: theme.surfaceMuted }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><CampusIcon name={metric.icon} size={15} color={theme[metric.tone]} /><AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={2} style={{ flex: 1 }}>{t(language, metric.key)}</AppText></View>
        <AppText variant="sectionTitle" color={theme[metric.tone]} darkMode={darkMode}>{metric.value}</AppText>
      </View>)}
    </View>
    {showUpcoming ? <>
      <View style={{ marginTop: spacing.md, marginBottom: spacing.xs }}><AppDivider darkMode={darkMode} /></View>
      <AppText variant="label" darkMode={darkMode}>{t(language, 'Prochaines échéances')}</AppText>
      {upcoming.length ? upcoming.map((item, index) => <React.Fragment key={item.id}>
        {index > 0 ? <AppDivider darkMode={darkMode} /> : null}
        <UpcomingHomework item={item} darkMode={darkMode} onPress={onHomeworkPress ? () => onHomeworkPress(item.id) : undefined} />
      </React.Fragment>) : <AppText variant="caption" tone="secondary" darkMode={darkMode} style={{ marginTop: spacing.sm }}>{summary.total_count === 0 ? t(language, 'Aucun devoir disponible') : t(language, 'Aucune échéance à venir')}</AppText>}
    </> : null}
  </AppCard>;
}

function UpcomingHomework({ item, darkMode, onPress }: { item: HomeworkItem; darkMode: boolean; onPress?: () => void }) {
  const language = useLanguage();
  const theme = getThemeColors(darkMode);
  const tone = homeworkStatusTone(item.status);
  const content = <View style={{ minHeight: 58, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
    <View style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primarySoft }}><CampusIcon name="grades" size={18} color={theme.primary} /></View>
    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
      <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={1}>{item.subject || t(language, 'Matière non précisée')}</AppText>
      <AppText variant="bodyMedium" darkMode={darkMode} numberOfLines={1}>{item.title}</AppText>
      <AppText variant="caption" tone="secondary" darkMode={darkMode} numberOfLines={1}>{item.due_on ? `${t(language, 'Date limite')} · ${formatHomeworkDueDate(item.due_on, language)}` : t(language, 'Aucune date limite')}</AppText>
    </View>
    <AppBadge tone={tone} compact darkMode={darkMode}>{t(language, homeworkStatusLabel[item.status])}</AppBadge>
    {onPress ? <CampusIcon name="chevron" size={16} color={theme.textSecondary} /> : null}
  </View>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`${item.title}, ${t(language, homeworkStatusLabel[item.status])}`} onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.78 }]}>{content}</Pressable> : content;
}
