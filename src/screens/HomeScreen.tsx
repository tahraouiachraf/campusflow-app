import React from 'react';
import { TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, useLanguage, t } from '../i18n';
import { brandGradient, C, styles } from '../theme';
import { CampusIcon } from '../components/CampusIcon';
import type { TimetableItem } from '../types';
import type { ApiStudent } from '../api';
import type { SchoolPage } from '../types';

type Shortcut = { label: string; icon: 'calendar' | 'grades' | 'attendance' | 'children' | 'payments' | 'transport' | 'message' | 'school' | 'profile'; tint: string; background: string; action: () => void; badge?: number };

export function HomeScreen({ timetable, unreadMessages, canViewTransport, selectedStudent, openStudents, openProfile, openPayments, openMessages, openSchoolPage }: {
    timetable: TimetableItem[]; unreadMessages: number; canViewTransport: boolean; selectedStudent: ApiStudent | null;
    openStudents: () => void; openProfile: () => void; openPayments: () => void; openMessages: () => void; openSchoolPage: (page: SchoolPage) => void;
}) {
    const language = useLanguage();
    const { width } = useWindowDimensions();
    const compactHero = width < 360;
    const shortcuts: Shortcut[] = [
        { label: 'Emploi du temps', icon: 'calendar', tint: '#1264D8', background: '#EAF2FF', action: () => openSchoolPage('timetable') },
        { label: 'Notes et résultats', icon: 'grades', tint: '#E23D52', background: '#FFF0F1', action: () => openSchoolPage('learning') },
        { label: 'Présences et retards', icon: 'attendance', tint: '#18A66A', background: '#E8F8EF', action: () => openSchoolPage('attendance') },
        { label: 'Mes enfants', icon: 'children', tint: '#536F99', background: '#EDF3FA', action: openStudents },
        { label: 'Paiements', icon: 'payments', tint: '#EE851B', background: '#FFF4E8', action: openPayments },
        ...(canViewTransport ? [{ label: 'Transport scolaire', icon: 'transport' as const, tint: '#1479C9', background: '#E9F6FF', action: () => openSchoolPage('transport') }] : []),
        { label: 'Messages', icon: 'message', tint: '#3C63D8', background: '#EDF2FF', action: openMessages, badge: unreadMessages },
        { label: 'Vie scolaire', icon: 'school', tint: '#087EA4', background: '#E7F8FC', action: () => openSchoolPage('home') },
        { label: 'Mon profil', icon: 'profile', tint: '#375889', background: '#EDF3FA', action: openProfile },
    ];
    const upcoming = timetable.slice(0, 2);

    return <>
        <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.homeWelcomeCard, compactHero && styles.homeWelcomeCardCompact]}>
            <View style={styles.homeWelcomeCopy}>
                <Text style={[styles.homeWelcomeTitle, compactHero && styles.homeWelcomeTitleCompact]}>{t(language, 'Bienvenue sur votre espace scolaire')}</Text>
                <Text style={[styles.homeWelcomeDescription, compactHero && styles.homeWelcomeDescriptionCompact]}>{t(language, 'Suivez votre scolarité, consultez vos résultats et restez informé.')}</Text>
            </View>
            <View style={[styles.homeWelcomeArt, compactHero && styles.homeWelcomeArtCompact]}>
                <View style={styles.homeArtHalo}/>
                <View style={styles.homeArtBooks}>
                    <View style={[styles.homeArtBookLayer, styles.homeArtBookLayerBlue]} />
                    <View style={[styles.homeArtBookLayer, styles.homeArtBookLayerGold]} />
                    <View style={[styles.homeArtBookLayer, styles.homeArtBookLayerSky]} />
                </View>
                <LinearGradient colors={['#FFFFFF', '#E8F4FF']} style={[styles.homeArtCap, compactHero && styles.homeArtCapCompact]}>
                    <CampusIcon name="school" size={compactHero ? 39 : 45} color="#0754C5" />
                </LinearGradient>
            </View>
        </LinearGradient>

        <View style={styles.homeSectionHeader}>
            <View style={styles.homeSectionHeading}><LinearGradient colors={brandGradient} style={styles.homeSectionIcon}><CampusIcon name="report" size={17} color={C.white}/></LinearGradient><View><Text style={styles.homeSectionTitle}>{t(language, 'Accès rapides')}</Text><Text style={styles.homeSectionSubtitle}>{t(language, 'Tout votre espace')}</Text></View></View>
        </View>
        <View style={styles.homeQuickGrid}>
            {shortcuts.map(item => <TouchableOpacity key={item.label} accessibilityRole="button" activeOpacity={0.82} onPress={item.action} style={styles.homeQuickCard}>
                <View style={[styles.homeQuickIcon, { backgroundColor: item.background }]}><CampusIcon name={item.icon} size={25} color={item.tint}/>{item.badge ? <View style={styles.homeQuickBadge}><Text style={styles.homeQuickBadgeText}>{item.badge > 9 ? '9+' : item.badge}</Text></View> : null}</View>
                <Text style={styles.homeQuickLabel} numberOfLines={2}>{t(language, item.label)}</Text>
            </TouchableOpacity>)}
        </View>

        <View style={styles.homeSectionHeader}>
            <View style={styles.homeSectionHeading}><LinearGradient colors={brandGradient} style={styles.homeSectionIcon}><CampusIcon name="calendar" size={17} color={C.white}/></LinearGradient><View><Text style={styles.homeSectionTitle}>{t(language, 'Prochains cours')}</Text><Text style={styles.homeSectionSubtitle}>{selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : t(language, 'Emploi du temps')}</Text></View></View>
            <TouchableOpacity accessibilityRole="button" onPress={() => openSchoolPage('timetable')} style={styles.homeSeeAll}><Text style={styles.homeSeeAllText}>{t(language, 'Voir tout')}</Text><CampusIcon name="chevron" size={17} color={C.blue}/></TouchableOpacity>
        </View>
        {upcoming.length ? <View style={styles.homeClassList}>{upcoming.map((item, index) => <View key={item.id} style={[styles.homeClassRow, index === upcoming.length - 1 && styles.homeClassRowLast]}>
            <View style={styles.homeClassTime}><Text style={styles.homeClassStart}>{item.starts_at.slice(0, 5)}</Text><Text style={styles.homeClassEnd}>{item.ends_at.slice(0, 5)}</Text></View>
            <View style={styles.homeClassIcon}><CampusIcon name="grades" size={21} color={C.blue}/></View>
            <View style={styles.homeClassDetails}><Text style={styles.homeClassTitle} numberOfLines={1}>{item.subject || t(language, 'Cours')}</Text><Text style={styles.homeClassMeta} numberOfLines={1}>{item.teacher || item.classroom.name}{item.room ? ` · ${item.room}` : ''}</Text></View>
            <CampusIcon name="chevron" size={18} color="#8796AA"/>
        </View>)}</View> : <View style={styles.homeEmptyClasses}><CampusIcon name="calendar" size={18} color="#6C7F97"/><Text style={styles.homeEmptyText}>{t(language, 'Aucun cours communiqué pour le moment.')}</Text></View>}
    </>;
}
