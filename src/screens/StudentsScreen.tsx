import React from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Text, useLanguage, t } from '../i18n';
import { CampusIcon } from '../components/CampusIcon';
import type { ApiStudent } from '../api';
import type { StudentFinance } from '../types';
import { C, styles } from '../theme';
import { initials } from '../utils';
import { SkeletonRows } from '../components/Shared';
import { EmptyState } from '../components/EmptyState';

type StudentsScreenProps = {
  rows: ApiStudent[];
  query: string;
  setQuery: (value: string) => void;
  loading: boolean;
  moreLoading: boolean;
  canLoadMore: boolean;
  loadMore: () => void;
  total: number;
  selected: string;
  select: (student: ApiStudent) => void;
  openFinance: () => void;
  finance: StudentFinance | null;
  hasError?: boolean;
};

export function StudentsScreen({ rows, query, setQuery, loading, moreLoading, canLoadMore, loadMore, total, select, openFinance, hasError = false }: StudentsScreenProps) {
  const language = useLanguage();
  return <>
    <Text style={styles.studentsIntro}>{t(language, 'Retrouvez les informations de vos enfants et accédez à leur dossier.')}</Text>
    <View style={styles.studentSearchWrap}>
      <CampusIcon name="search" size={21} color={C.muted} />
      <TextInput accessibilityLabel={t(language, 'Rechercher un élève')} placeholder={t(language, 'Nom, classe ou référence…')} placeholderTextColor={C.muted} value={query} onChangeText={setQuery} style={styles.studentSearchInput} returnKeyType="search" />
    </View>
    <View style={styles.studentsHeading}>
      <View><Text style={styles.studentsTitle}>{t(language, 'Mes enfants')}</Text><Text style={styles.studentsSubtitle}>{t(language, 'Choisissez un profil pour consulter son suivi.')}</Text></View>
      <View style={styles.studentsCount}><Text style={styles.studentsCountText}>{total}</Text></View>
    </View>
    <View style={styles.studentsList}>
      {rows.map((student, index) => <TouchableOpacity key={student.enrollment_id} accessibilityRole="button" accessibilityHint={t(language, 'Ouvre le dossier financier')} onPress={() => { select(student); openFinance(); }} style={[styles.studentListRow, index === rows.length - 1 && styles.noBorder]}>
        <View style={[styles.studentAvatar, index % 4 === 0 ? styles.studentAvatarBlue : index % 4 === 1 ? styles.studentAvatarTeal : index % 4 === 2 ? styles.studentAvatarPink : styles.studentAvatarYellow]}><Text style={styles.studentInitial}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View>
        <View style={{ flex: 1, minWidth: 0 }}><Text style={styles.studentName} numberOfLines={1}>{student.first_name} {student.last_name}</Text><Text style={styles.studentMeta} numberOfLines={1}>{student.classroom ?? t(language, 'Classe non définie')} · {student.reference}</Text></View>
        <View style={styles.studentArrow}><CampusIcon name="chevron" size={20} color={C.blue} /></View>
      </TouchableOpacity>)}
      {loading && !rows.length ? <SkeletonRows count={4} variant="student" /> : null}
      {!rows.length && !loading && !hasError ? <EmptyState icon="children" title="Aucun élève trouvé." description="Les élèves associés à votre compte apparaîtront ici." /> : null}
      {moreLoading ? <SkeletonRows count={2} variant="student" /> : null}
    </View>
    {canLoadMore && !moreLoading ? <TouchableOpacity accessibilityRole="button" disabled={loading} onPress={loadMore} style={styles.loadMoreButton}><Text style={styles.loadMoreText}>{t(language, 'Charger la suite')}</Text></TouchableOpacity> : null}
  </>;
}
