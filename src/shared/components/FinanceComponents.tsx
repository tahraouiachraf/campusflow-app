import React from 'react';
import { View } from 'react-native';
import { CampusIcon } from '../../components/CampusIcon';
import type { CampusIconName } from '../../components/CampusIcon';
import { getThemeColors, isDarkModeActive, styles } from '../../theme';
export { AppCard, AppDivider, AppSectionTitle, AppListItem, AppBadge, AppAvatar, AppButton, AppIconButton, AppInput, AppText } from './AppPrimitives';
import { AppCard, AppSectionTitle, AppText } from './AppPrimitives';

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <AppCard style={styles.panel}><AppSectionTitle style={styles.sectionTitle}>{title}</AppSectionTitle>{children}</AppCard>;
}

export function Metric({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: string }) {
  const palette = getThemeColors(isDarkModeActive());
  const toneColors = tone === 'green' ? { bg: palette.successSoft, fg: palette.success }
    : tone === 'blue' ? { bg: palette.infoSoft, fg: palette.info }
      : tone === 'amber' ? { bg: palette.warningSoft, fg: palette.warning }
        : { bg: palette.surfaceMuted, fg: palette.textSecondary };
  const iconName = ({ 'É':'children', '↗':'payments', '↘':'payments', '=':'report', '▤':'receipt', '✓':'shield', '!':'report', 'children':'children', 'school':'school' } as Record<string, CampusIconName>)[icon] ?? 'report';
  return <View style={styles.metric}><View style={[styles.metricIcon, { backgroundColor: toneColors.bg }]}><CampusIcon name={iconName} size={19} color={toneColors.fg}/></View><AppText variant="label" tone="secondary" style={styles.metricLabel}>{label}</AppText><AppText variant="cardTitle" style={styles.metricValue}>{value}</AppText></View>;
}

export function ActivityRow({ title, detail, amount }: { title: string; detail: string; amount: string }) { const palette = getThemeColors(isDarkModeActive()); return <View style={styles.activityRow}><View style={styles.activityMark}><CampusIcon name="receipt" size={18} color={palette.success}/></View><View style={{ flex: 1 }}><AppText variant="bodyMedium" style={styles.activityTitle}>{title}</AppText><AppText variant="caption" tone="secondary" style={styles.activityDetail}>{detail}</AppText></View><AppText variant="bodyMedium" tone="success" style={styles.activityAmount}>{amount}</AppText></View>; }


