import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '@/components/CampusIcon';
import type { ApiStudent } from '@/api';
import { Text, t, useLanguage } from '@/i18n';
import { getMenuAccountPalette } from '@/theme';
import type { SchoolStyles } from './school.styles';

export function SchoolProfileCard({ student, students, total, yearName, darkMode, loading, onSelect, onViewAll, styles }: {
  student: ApiStudent | null; students: ApiStudent[]; total: number; yearName: string; darkMode: boolean; loading: boolean;
  onSelect: (student: ApiStudent) => void; onViewAll: () => void; styles: SchoolStyles;
}) {
  const language = useLanguage();
  const palette = getMenuAccountPalette(darkMode);
  const childMeta = student ? `${student.classroom ?? t(language, 'Classe non définie')} · ${yearName || t(language, 'Année non définie')}` : t(language, loading ? 'Chargement des profils scolaires' : 'Choisissez un enfant pour consulter son suivi');
  return <View style={styles.profileShadow}>
    <View style={[styles.profileCard, { borderColor: palette.border }]}>
      <LinearGradient colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
      <View pointerEvents="none" style={styles.profileDecorLarge} />
      <View pointerEvents="none" style={styles.profileDecorSmall} />
      <View style={styles.profileTop}>
        <View style={styles.avatarRing}><View style={styles.avatarCore}><CampusIcon name="profile" size={29} color={palette.avatarIcon} /></View></View>
        <View style={styles.profileCopy}>
          <Text style={styles.profileEyebrow}>{t(language, 'PROFIL SCOLAIRE')}</Text>
          <Text style={styles.profileName} numberOfLines={2}>{student ? `${student.first_name} ${student.last_name}` : t(language, loading ? 'Chargement des profils scolaires' : total === 0 ? 'Aucun enfant associé' : 'Choisissez un enfant')}</Text>
          <Text style={styles.profileMeta} numberOfLines={2}>{childMeta}</Text>
        </View>
        <View style={styles.childCount}><Text style={styles.childCountText}>{loading && !total ? '—' : total}</Text><Text style={styles.childCountLabel}>{t(language, total === 1 ? 'élève' : 'élèves')}</Text></View>
      </View>
      {total > 1 && students.length ? <View style={styles.selectorWrap}>
        <Text style={styles.selectorLabel}>{t(language, 'Changer de profil scolaire')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
          {students.map(item => {
            const active = item.enrollment_id === student?.enrollment_id;
            return <TouchableOpacity key={item.enrollment_id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onSelect(item)} style={[styles.studentChip, active && styles.studentChipActive]}>
              <CampusIcon name="profile" size={15} color={palette.avatarIcon} />
              <Text numberOfLines={1} style={[styles.studentChipText, active && styles.studentChipTextActive]}>{item.first_name} {item.last_name}</Text>
            </TouchableOpacity>;
          })}
        </ScrollView>
        {students.length < total ? <TouchableOpacity accessibilityRole="button" onPress={onViewAll} style={styles.viewAll}><Text style={styles.viewAllText}>{t(language, 'Afficher tous les enfants')} ›</Text></TouchableOpacity> : null}
      </View> : null}
    </View>
  </View>;
}
