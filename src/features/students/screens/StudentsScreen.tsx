import React, { useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Text, t, useLanguage } from '@/i18n';
import { CampusIcon } from '@/components/CampusIcon';
import type { ApiStudent } from '@/api';
import { EmptyState } from '@/components/EmptyState';
import { getStudentsPalette } from '@/theme';
import { SkeletonBlock, SkeletonFadeIn } from '@/components/Shared';
import { StudentCard } from '../components/StudentCard';
import { StudentSearchBar } from '../components/StudentSearchBar';
import { StudentsSummaryCard } from '../components/StudentsSummaryCard';
import { createStudentsStyles } from '../components/students.styles';

type StudentsScreenProps = {
  rows: ApiStudent[];
  query: string;
  setQuery: (value: string) => void;
  loading: boolean;
  moreLoading: boolean;
  canLoadMore: boolean;
  loadMore: () => void;
  total: number;
  select: (student: ApiStudent) => void;
  hasError?: boolean;
  errorText?: string;
  darkMode?: boolean;
  retry?: () => void;
};

export function StudentsScreen({ rows, query, setQuery, loading, moreLoading, canLoadMore, loadMore, total, select, hasError = false, errorText, darkMode = false, retry }: StudentsScreenProps) {
  const language = useLanguage();
  const styles = useMemo(() => createStudentsStyles(getStudentsPalette(darkMode)), [darkMode]);
  const trimmedQuery = query.trim();

  return <View style={styles.screen}>
    <StudentsSummaryCard count={total} loading={loading && !rows.length && !hasError} darkMode={darkMode} styles={styles} />
    <StudentSearchBar value={query} onChange={setQuery} styles={styles} darkMode={darkMode} />

    <View style={styles.section}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.sectionTitle}>{t(language, 'Élèves associés')}</Text>
        <Text style={styles.sectionSubtitle}>{t(language, 'Consultez les dossiers scolaires de vos enfants')}</Text>
      </View>
      <View style={styles.countBadge} accessibilityLabel={`${total} ${t(language, total === 1 ? 'enfant' : 'enfants')}`}>
        <Text style={styles.countText}>{total}</Text>
      </View>
    </View>

    {hasError && !rows.length ? <View style={styles.errorCard}>
      <CampusIcon name="shield" size={25} color={darkMode ? '#FF9B9B' : '#B42332'} />
      <Text style={styles.errorText}>{errorText || t(language, 'Impossible de charger les élèves.')}</Text>
      {!errorText ? <Text style={styles.errorText}>{t(language, 'Vérifiez votre connexion et réessayez.')}</Text> : null}
      {retry ? <TouchableOpacity accessibilityRole="button" onPress={retry} style={styles.loadMore}>
        <Text style={styles.loadMoreText}>{t(language, 'Réessayer')}</Text>
      </TouchableOpacity> : null}
    </View> : null}

    <View style={styles.list}>
      {rows.length ? <SkeletonFadeIn>{rows.map(student => <StudentCard key={student.enrollment_id} student={student} styles={styles} darkMode={darkMode} onPress={() => select(student)} />)}</SkeletonFadeIn> : null}
      {loading && !rows.length && !hasError ? Array.from({ length: 3 }, (_, index) => <View key={`student-skeleton-${index}`} style={[styles.studentCard, { height: 96 }]}>
        <View style={styles.studentTop}><SkeletonBlock width={52} height={52} radius={26} /><View style={[styles.studentInfo, { gap: 8 }]}><SkeletonBlock width="64%" height={13} radius={7} /><SkeletonBlock width="43%" height={10} radius={6} /></View></View>
      </View>) : null}
      {!rows.length && !loading && !hasError ? <EmptyState
        icon="children"
        title={trimmedQuery ? 'Aucun élève ne correspond à votre recherche.' : 'Aucun enfant associé'}
        description={trimmedQuery ? 'Essayez avec un autre nom, une classe ou une référence.' : 'Les élèves associés à votre compte apparaîtront ici.'}
        large
        illustration={<View style={styles.emptyArt}><View style={[styles.emptyDot, { top: 11, right: 9 }]} /><View style={[styles.emptyDot, { bottom: 8, left: 10, width: 7, height: 7 }]} /><View style={styles.emptyCircle}><CampusIcon name="children" size={32} color={darkMode ? '#8FC2FF' : '#0753C8'} /></View></View>}
      /> : null}
      {moreLoading ? <View style={[styles.studentCard, { height: 82 }]}><View style={styles.studentTop}><SkeletonBlock width={52} height={52} radius={26} /><View style={styles.studentInfo}><SkeletonBlock width="58%" height={13} radius={7} /><SkeletonBlock width="38%" height={10} radius={6} /></View></View></View> : null}
    </View>

    {canLoadMore && !moreLoading ? <TouchableOpacity accessibilityRole="button" disabled={loading} onPress={loadMore} style={styles.loadMore}>
      <Text style={styles.loadMoreText}>{t(language, 'Charger la suite')}</Text>
    </TouchableOpacity> : null}
  </View>;
}
