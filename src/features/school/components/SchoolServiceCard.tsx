import React from 'react';
import { Pressable, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import type { CampusIconName } from '@/components/CampusIcon';
import { Text, t, useLanguage } from '@/i18n';
import { getSchoolPalette } from '@/theme';
import type { SchoolStyles } from './school.styles';
import { useResponsive } from '@/shared/hooks/useResponsive';

export type SchoolService = { key: string; icon: CampusIconName; title: string; description: string; onPress: () => void; badge?: number };

export function SchoolServicesGrid({ items, styles, darkMode }: { items: SchoolService[]; styles: SchoolStyles; darkMode: boolean }) {
  const responsive = useResponsive();
  const columns = responsive.tablet ? 3 : 2;
  const gap = 12;
  const availableWidth = (responsive.contentMaxWidth ?? responsive.width) - responsive.pageGutter * 2;
  const cardWidth = (availableWidth - gap * (columns - 1)) / columns;
  return <View style={[styles.servicesGrid, { gap }]}>{items.map(item => <SchoolServiceCard key={item.key} item={item} styles={styles} darkMode={darkMode} cardWidth={cardWidth} />)}</View>;
}

function SchoolServiceCard({ item, styles, darkMode, cardWidth }: { item: SchoolService; styles: SchoolStyles; darkMode: boolean; cardWidth: number }) {
  const language = useLanguage();
  const palette = getSchoolPalette(darkMode);
  const background = item.icon === 'attendance' ? palette.iconTealBg : item.icon === 'grades' ? palette.iconAmberBg : item.icon === 'message' ? palette.iconVioletBg : palette.iconBlueBg;
  const color = item.icon === 'attendance' ? palette.success : item.icon === 'grades' ? palette.warning : item.icon === 'message' ? palette.accent : palette.info;
  return <Pressable accessibilityRole="button" onPress={item.onPress} style={({ pressed }) => [styles.serviceCard, { width: cardWidth, minWidth: 0, flexGrow: 0, flexShrink: 0 }, pressed && { opacity: 0.86, transform: [{ scale: 0.985 }] }]}>
    <View style={styles.serviceTop}>
      <View style={[styles.serviceIcon, { backgroundColor: background }]}><CampusIcon name={item.icon} size={23} color={color} /></View>
      {item.badge && item.badge > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{item.badge > 99 ? '99+' : item.badge}</Text></View> : <CampusIcon name="chevron" size={18} color={darkMode ? '#8EA4C2' : '#8798AE'} />}
    </View>
    <View style={styles.serviceText}>
      <Text style={styles.serviceTitle} numberOfLines={2}>{t(language, item.title)}</Text>
      <Text style={styles.serviceDescription} numberOfLines={2}>{t(language, item.description)}</Text>
    </View>
  </Pressable>;
}
