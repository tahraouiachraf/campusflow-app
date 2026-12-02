import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Text, useLanguage, t } from '../i18n';
import type { Tab } from '../types';
import { C, styles } from '../theme';
import { CampusIcon } from '../components/CampusIcon';

export function HomeScreen({ academicYear, openTab, openMessages }: { academicYear?: string; openTab: (tab: Tab) => void; openMessages: () => void }) {
  const language = useLanguage();
  const shortcuts = [
    { label: 'Mes enfants', icon: 'children' as const, tone: 'homeTileBlue', action: () => openTab('students') },
    { label: 'Vie scolaire', icon: 'school' as const, tone: 'homeTileTeal', action: () => openTab('school') },
    { label: 'Messages', icon: 'message' as const, tone: 'homeTilePink', action: openMessages },
    { label: 'Mon profil', icon: 'profile' as const, tone: 'homeTileYellow', action: () => openTab('profile') },
  ];
  return <>

    <View style={styles.homeHero}>
      <View style={styles.homeHeroCopy}>
        <Text style={styles.homeHeroKicker}>{t(language, 'ESPACE FAMILLE')}</Text>
        <Text style={styles.homeHeroTitle}>{language === 'fr' ? 'Tout le suivi scolaire, au même endroit' : 'Your family’s school life, in one place'}</Text>
        <Text style={styles.homeHeroMeta}>{academicYear ?? t(language, 'Année scolaire')}</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => openTab('students')} style={styles.homeHeroButton}>
          <Text style={styles.homeHeroButtonText}>{t(language, 'Voir mes enfants')}</Text>
          <CampusIcon name="chevron" size={17} color={C.white} />
        </TouchableOpacity>
      </View>
      <View style={styles.homeHeroArt}>
        <View style={styles.homeArtCircle} />
        <View style={styles.homeArtBook}><CampusIcon name="school" size={43} color={C.blue} /></View>
        <View style={styles.homeArtDot} />
      </View>
    </View>
    <View style={styles.homeSectionHeader}>
      <Text style={styles.homeSectionTitle}>{t(language, 'Accès rapides')}</Text>
      <Text style={styles.homeSectionMeta}>{t(language, 'Tout votre espace')}</Text>
    </View>
    <View style={styles.homeTileGrid}>
      {shortcuts.map(item => <TouchableOpacity key={item.label} accessibilityRole="button" onPress={item.action} style={styles.homeTile}>
        <View style={[styles.homeTileIcon, styles[item.tone as keyof typeof styles] as object]}><CampusIcon name={item.icon} size={25} color={C.blue} /></View>
        <Text style={styles.homeTileLabel}>{t(language, item.label)}</Text>
      </TouchableOpacity>)}
    </View>
    <TouchableOpacity accessibilityRole="button" onPress={() => openTab('school')} style={styles.homeScheduleCard}>
      <View style={styles.homeScheduleIcon}><CampusIcon name="calendar" size={22} color={C.blue} /></View>
      <View style={{ flex: 1 }}><Text style={styles.homeScheduleTitle}>{t(language, 'Suivi scolaire')}</Text><Text style={styles.homeScheduleText}>{t(language, 'Emploi du temps et résultats')}</Text></View>
      <CampusIcon name="chevron" size={20} color={C.muted} />
    </TouchableOpacity>
  </>;
}
