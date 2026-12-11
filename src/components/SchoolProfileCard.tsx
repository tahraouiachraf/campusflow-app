import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '@/components/CampusIcon';
import type { ApiStudent } from '@/api';
import { Text, t, useLanguage } from '@/i18n';
import { getMenuAccountPalette } from '@/theme';
import { SkeletonBlock } from '@/components/Shared';
import { AppAvatar } from '@/shared/components';

export function SchoolProfileCard({ student, students, total, yearName, darkMode, loading, error = false, onSelect, onViewAll, variant = 'family', schoolName = '', avatarUrl }: {
  student: ApiStudent | null;
  students: ApiStudent[];
  total: number;
  yearName: string;
  darkMode: boolean;
  loading: boolean;
  error?: boolean;
  variant?: 'family' | 'student';
  schoolName?: string;
  avatarUrl?: string | null;
  onSelect: (student: ApiStudent) => void;
  onViewAll: () => void;
}) {
  const language = useLanguage();
  const studentVariant = variant === 'student';
  const palette = getMenuAccountPalette(darkMode);
  const selectionMotion = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      selectionMotion.setValue(1);
      return;
    }
    selectionMotion.setValue(0.72);
    const animation = Animated.timing(selectionMotion, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, selectionMotion, student?.enrollment_id]);

  const childMeta = student
    ? `${student.classroom ?? t(language, 'Classe non définie')} · ${yearName || t(language, 'Année non définie')}`
    : t(language, loading ? 'Chargement des profils scolaires' : error ? 'Profils scolaires indisponibles' : total === 0 ? 'Aucun dossier élève n’est associé à ce compte.' : 'Choisir un profil scolaire');
  const studentMeta = student ? [
    student.classroom ?? t(language, 'Classe non définie'),
    student.reference ? `${t(language, 'Matricule')} ${student.reference}` : '',
  ].filter(Boolean).join(' · ') : '';
  const schoolYearMeta = [schoolName, yearName].filter(Boolean).join(' · ');

  return <View style={[cardStyles.shadow, { shadowColor: palette.shadow }]}>
    <View style={[cardStyles.card, { borderColor: palette.border }]}>
      <LinearGradient colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[cardStyles.decorLarge, { backgroundColor: palette.decoration }]} />
      <View pointerEvents="none" style={[cardStyles.decorSmall, { backgroundColor: palette.decorationStrong }]} />
      <View style={cardStyles.top}>
        <View style={[cardStyles.avatarRing, { borderColor: palette.avatarRing, backgroundColor: palette.avatarBackground }]}>{loading && !error && !student ? <SkeletonBlock width={48} height={48} radius={24} style={{ opacity: 0.48 }} /> : <View style={[cardStyles.avatarCore, { backgroundColor: palette.avatarBackground }]}><AppAvatar uri={studentVariant ? avatarUrl : undefined} size={48} icon="profile" backgroundColor={palette.avatarBackground} iconColor={palette.avatarIcon} darkMode={darkMode} /></View>}</View>
        <Animated.View style={[cardStyles.copy, { opacity: selectionMotion, transform: [{ translateY: selectionMotion.interpolate({ inputRange: [0.72, 1], outputRange: [3, 0] }) }] }]}>
          <Text style={[cardStyles.eyebrow, { color: palette.eyebrow }]}>{t(language, studentVariant ? 'Mon profil scolaire' : 'PROFIL SCOLAIRE')}</Text>
          {loading && !error && !student ? <SkeletonBlock width="72%" height={15} radius={7} style={{ opacity: 0.5 }} /> : <Text style={[cardStyles.name, { color: palette.title }]} numberOfLines={2}>{student ? `${student.first_name} ${student.last_name}` : t(language, error ? 'Profils scolaires indisponibles' : total === 0 ? (studentVariant ? 'Profil scolaire indisponible' : 'Aucun enfant associé') : 'Choisir un profil scolaire')}</Text>}
          {loading && !error && !student ? <SkeletonBlock width="54%" height={10} radius={5} style={{ opacity: 0.5 }} /> : <Text style={[cardStyles.meta, { color: palette.meta }]} numberOfLines={2}>{studentVariant ? studentMeta : childMeta}</Text>}
          {studentVariant && schoolYearMeta ? <Text style={[cardStyles.meta, { color: palette.meta }]} numberOfLines={2}>{schoolYearMeta}</Text> : null}
        </Animated.View>
        {!studentVariant ? <View style={cardStyles.count}>{loading && !error && !total ? <SkeletonBlock width={22} height={22} radius={7} style={{ opacity: 0.48 }} /> : <Text style={[cardStyles.countValue, { color: palette.title }]}>{total}</Text>}<Text style={[cardStyles.countLabel, { color: palette.meta }]}>{t(language, total === 1 ? 'élève' : 'élèves')}</Text></View> : null}
        </View>
      {!studentVariant && !loading && !error && total > 1 && students.length > 0 ? <View style={cardStyles.selector}>
        <Text style={[cardStyles.selectorLabel, { color: palette.meta }]}>{t(language, 'Changer de profil scolaire')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={cardStyles.chips}>
        {students.map(item => {
            const active = item.enrollment_id === student?.enrollment_id;
            return <TouchableOpacity key={item.enrollment_id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onSelect(item)} activeOpacity={0.78} style={[cardStyles.chip, { borderColor: active ? palette.chipActiveBorder : palette.chipBorder, backgroundColor: active ? palette.chipActiveBackground : palette.chipBackground }]}>
              <CampusIcon name="profile" size={15} color={palette.avatarIcon} />
              <Text numberOfLines={1} style={[cardStyles.chipText, { color: palette.meta }]}>{item.first_name} {item.last_name}</Text>
            </TouchableOpacity>;
          })}
        </ScrollView>
        {students.length < total ? <TouchableOpacity accessibilityRole="button" onPress={onViewAll} style={cardStyles.viewAll}><Text style={[cardStyles.viewAllText, { color: palette.title }]}>{t(language, 'Afficher tous les enfants')} ›</Text></TouchableOpacity> : null}
      </View> : null}
    </View>
  </View>;
}

const cardStyles = StyleSheet.create({
  shadow: { borderRadius: 22, shadowOpacity: 0.13, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  card: { minHeight: 122, borderRadius: 22, borderWidth: 1, padding: 16, overflow: 'hidden', gap: 12 },
  decorLarge: { position: 'absolute', width: 150, height: 150, borderRadius: 75, right: -48, top: -65 },
  decorSmall: { position: 'absolute', width: 86, height: 86, borderRadius: 43, right: 58, bottom: -58 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarRing: { width: 58, height: 58, borderRadius: 29, padding: 3, borderWidth: 1 },
  avatarCore: { flex: 1, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  eyebrow: { fontSize: 9, lineHeight: 13, fontWeight: '800', letterSpacing: 0.8, textTransform: 'uppercase' },
  name: { fontSize: 15, lineHeight: 20, fontWeight: '800' },
  meta: { fontSize: 11, lineHeight: 16 },
  count: { alignItems: 'center', justifyContent: 'center', minWidth: 38 },
  countValue: { fontSize: 20, lineHeight: 25, fontWeight: '800' },
  countLabel: { fontSize: 9, fontWeight: '700' },
  selector: { gap: 8, paddingTop: 2 },
  selectorLabel: { fontSize: 10, fontWeight: '700' },
  chips: { gap: 8, paddingRight: 8 },
  chip: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, borderRadius: 13, borderWidth: 1 },
  chipText: { maxWidth: 150, fontSize: 10, fontWeight: '700' },
  viewAll: { alignSelf: 'flex-start', paddingVertical: 3 },
  viewAllText: { fontSize: 10, fontWeight: '800' },
});
