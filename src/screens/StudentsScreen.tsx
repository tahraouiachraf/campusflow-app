import React from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { ApiStudent } from '../api';
import type { StudentFinance } from '../types';
import { C, styles } from '../theme';
import { initials } from '../utils';
import { money } from '../api';
import { Metric, Panel } from '../components/Shared';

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
};

export function StudentsScreen({ rows, query, setQuery, loading, moreLoading, canLoadMore, loadMore, total, selected, select, openFinance, finance }: StudentsScreenProps) {
  return <>
    <Text style={styles.muted}>Les résultats suivent les droits de votre compte.</Text>
    <TextInput accessibilityLabel="Rechercher un élève" placeholder="Nom, classe ou référence…" value={query} onChangeText={setQuery} style={styles.input} />
    <View style={styles.panel}>
      <View style={styles.panelHeading}><Text style={styles.sectionTitle}>Élèves</Text><Text style={styles.sectionHint}>{loading ? 'Mise à jour…' : `${rows.length} sur ${total}`}</Text></View>
      {rows.map((student, index) => <TouchableOpacity key={student.enrollment_id} onPress={() => select(student)} style={[styles.studentRow, selected === student.enrollment_id && styles.studentSelected, index === rows.length - 1 && styles.noBorder]}>
        <View style={styles.studentAvatar}><Text style={styles.studentInitial}>{initials(`${student.first_name} ${student.last_name}`)}</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.studentName}>{student.first_name} {student.last_name}</Text><Text style={styles.studentMeta}>{student.classroom ?? 'Classe non définie'} · {student.reference}</Text></View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>)}
      {!rows.length && !loading ? <Text style={styles.empty}>Aucun élève trouvé.</Text> : null}
      {canLoadMore ? <TouchableOpacity accessibilityRole="button" disabled={moreLoading} onPress={loadMore} style={styles.secondaryButton}><Text style={styles.secondaryText}>{moreLoading ? 'Chargement…' : 'Charger la suite'}</Text></TouchableOpacity> : null}
    </View>
    {selected ? <Panel title="Dossier financier sélectionné">
      {finance ? <>
        <View style={styles.detailGrid}>
          <Metric label="Facturé" value={money(finance.summary.invoiced_cents)} icon="▤" tone="blue" />
          <Metric label="Payé" value={money(finance.summary.paid_cents)} icon="✓" tone="green" />
          <Metric label="Solde" value={money(finance.summary.balance_cents)} icon="!" tone="amber" />
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={openFinance} style={styles.primaryButton}><Text style={styles.primaryText}>Ouvrir le dossier financier</Text></TouchableOpacity>
      </> : <ActivityIndicator color={C.green} />}
      <Text style={styles.help}>Le solde tient compte des règlements et remises actifs.</Text>
    </Panel> : null}
  </>;
}
