import React, { useState } from 'react';
import { Image, ScrollView, Switch, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '../components/CampusIcon';
import { Language, Text, t } from '../i18n';
import { brandGradient, C, radii, spacing } from '../theme';

type Destination = 'home' | 'students' | 'school' | 'messages' | 'profile';
const items: { key: Destination; label: string; icon: 'home' | 'children' | 'school' | 'message' | 'profile'; tint: string; background: string }[] = [
    { key: 'home', label: 'Accueil', icon: 'home', tint: '#1264D8', background: '#EAF2FF' },
    { key: 'students', label: 'Mes enfants', icon: 'children', tint: '#536F99', background: '#EDF3FA' },
    { key: 'school', label: 'Vie scolaire', icon: 'school', tint: '#087EA4', background: '#E7F8FC' },
    { key: 'messages', label: 'Messages', icon: 'message', tint: '#3C63D8', background: '#EDF2FF' },
    { key: 'profile', label: 'Mon profil', icon: 'profile', tint: '#375889', background: '#EDF3FA' },
];

export function MenuScreen({ name, schoolName, avatarUrl, activeDestination, unreadCount, darkMode, onToggleDarkMode, language, changeLanguage, close, navigate, logout }: {
    name: string; schoolName: string; avatarUrl?: string | null; activeDestination: Destination; unreadCount: number; darkMode: boolean; onToggleDarkMode: (enabled: boolean) => void; language: Language; changeLanguage: (language: Language) => void;
    close: () => void; navigate: (destination: Destination) => void; logout: () => void;
}) {
    const [languageExpanded, setLanguageExpanded] = useState(false);
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'CF';
    return <View style={[s.root, darkMode && s.darkRoot]}>
        <LinearGradient colors={brandGradient} start={{x:0,y:0}} end={{x:1,y:0.8}} style={s.top}>
            <View style={s.waveBack}/><View style={[s.waveFront, darkMode && s.darkWaveFront]}/>
            <View style={s.brand}><View style={s.logoBadge}><Image source={require('../../assets/campusflow-icon.png')} style={s.logo} resizeMode="contain" /></View><View><Text style={s.brandName}>CampusFlow</Text><Text style={s.brandCaption}>{t(language, 'ESPACE FAMILLE')}</Text></View></View>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, 'Fermer le menu')} onPress={close} style={s.close}><CampusIcon name="close" size={21} color={C.white}/></TouchableOpacity>
        </LinearGradient>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
            <Text style={[s.pageTitle, darkMode && s.darkText]}>{t(language, 'Menu')}</Text>
            <Text style={[s.pageIntro, darkMode && s.darkMuted]}>{t(language, 'Accédez rapidement à votre espace CampusFlow.')}</Text>
            <View style={[s.accountCard, darkMode && s.darkCard]}>
                <View style={s.avatar}>{avatarUrl ? <Image source={{ uri: avatarUrl }} style={s.avatarImage} resizeMode="cover" /> : <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.avatarGradient}><Text style={s.avatarText}>{initials}</Text><View style={s.avatarAccent}><CampusIcon name="profile" size={11} color={C.blue} /></View></LinearGradient>}</View>
                <View style={s.accountInfo}><Text style={[s.accountName, darkMode && s.darkText]} numberOfLines={1}>{name}</Text><Text style={[s.school, darkMode && s.darkMuted]} numberOfLines={1}>{schoolName}</Text><View style={[s.rolePill, darkMode && s.darkRolePill]}><View style={s.roleDot}/><Text style={[s.roleText, darkMode && s.darkMuted]}>{t(language, 'Compte CampusFlow')}</Text></View></View>
            </View>
            <Text style={[s.sectionTitle, darkMode && s.darkText]}>{t(language, 'Navigation')}</Text>
            <View style={[s.linkList, darkMode && s.darkCard]}>{items.map(item => <TouchableOpacity key={item.key} accessibilityRole="button" accessibilityState={{ selected: activeDestination === item.key }} onPress={() => navigate(item.key)} style={[s.linkRow, darkMode && s.darkLinkRow, activeDestination === item.key && s.linkRowActive]}>
                <View style={[s.linkIcon, { backgroundColor: item.background }]}><CampusIcon name={item.icon} size={21} color={item.tint}/></View><Text style={[s.linkLabel, darkMode && s.darkText, activeDestination === item.key && s.linkLabelActive]}>{t(language, item.label)}</Text>
                {item.key === 'messages' && unreadCount > 0 ? <View style={s.badge}><Text style={s.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text></View> : null}<CampusIcon name="chevron" size={20} color="#8A98AB"/>
            </TouchableOpacity>)}</View>
            <Text style={[s.appearanceTitle, darkMode && s.darkMuted]}>{t(language, 'Apparence')}</Text>
            <View style={[s.appearanceCard, darkMode && s.darkCard]}>
              <View style={[s.appearanceInner, darkMode && s.darkInner]}>
                <View style={[s.appearanceRow, s.appearanceDivider, darkMode && s.darkDivider]}>
                    <View style={s.languageIcon}><CampusIcon name={darkMode ? 'moon' : 'sun'} size={20} color={C.blue}/></View>
                    <Text style={[s.appearanceLabel, darkMode && s.darkText]}>{t(language, darkMode ? 'Mode sombre' : 'Mode clair')}</Text>
                    <Switch value={darkMode} onValueChange={onToggleDarkMode} accessibilityRole="switch" accessibilityLabel={t(language, 'Mode sombre')} trackColor={{ false: '#DCE4EF', true: '#8DBAFF' }} thumbColor={darkMode ? C.blue : '#FFFFFF'} />
                </View>
                <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: languageExpanded }} accessibilityLabel={t(language, 'Langue') + ': ' + (language === 'fr' ? t(language, 'Français') : 'English')} style={s.appearanceRow} onPress={() => setLanguageExpanded(value => !value)}>
                    <View style={s.languageIcon}><CampusIcon name="language" size={20} color={C.blue}/></View>
                    <Text style={[s.appearanceLabel, darkMode && s.darkText]}>{t(language, 'Langue')}</Text>
                    <Text style={s.languageValue}>{language === 'fr' ? t(language, 'Français') : 'English'}</Text>
                    <CampusIcon name="chevron" size={18} color={darkMode ? '#AAB8CB' : '#718096'}/>
                </TouchableOpacity>
                {languageExpanded ? <View style={[s.languageChoices, darkMode && s.darkDivider]}>{(['fr', 'en'] as Language[]).map(option => <TouchableOpacity key={option} accessibilityRole="radio" accessibilityState={{ selected: language === option }} onPress={() => { changeLanguage(option); setLanguageExpanded(false); }} style={[s.languageChoice, language === option && s.languageChoiceActive]}><Text style={[s.languageChoiceText, language === option && s.languageChoiceTextActive]}>{option === 'fr' ? t(language, 'Français') : 'English'}</Text>{language === option ? <CampusIcon name="check" size={16} color={C.white}/> : null}</TouchableOpacity>)}</View> : null}
              </View>
            </View>
            <TouchableOpacity accessibilityRole="button" onPress={logout} style={[s.logout, darkMode && s.darkCard]}><CampusIcon name="logout" size={20} color="#C44955"/><Text style={s.logoutText}>{t(language, 'Se déconnecter')}</Text></TouchableOpacity>
            <Text style={s.footer}>CampusFlow · Espace famille</Text>
        </ScrollView>
    </View>;
}

const s = {
    root: { flex: 1 as const, backgroundColor: C.canvas, width: '100%' as const },
    top: { height: 92, paddingHorizontal: 19, paddingTop: 5, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, overflow: 'hidden' as const },
    waveBack: { position: 'absolute' as const, bottom: -33, left: -16, width: '108%' as const, height: 48, borderTopLeftRadius: 70, borderTopRightRadius: 90, backgroundColor: 'rgba(255,255,255,0.18)', transform: [{ rotate: '-2deg' }] },
    waveFront: { position: 'absolute' as const, bottom: -39, left: -20, width: '112%' as const, height: 48, borderTopLeftRadius: 90, borderTopRightRadius: 65, backgroundColor: C.canvas, transform: [{ rotate: '1.4deg' }] },
    brand: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 11, zIndex: 1 }, logoBadge: { width: 46, height: 46, borderRadius: 15, backgroundColor: C.white, alignItems: 'center' as const, justifyContent: 'center' as const }, logo: { width: 37, height: 37, borderRadius: 11 },
    brandName: { color: C.white, fontSize: 18, fontWeight: '900' as const }, brandCaption: { color: '#DCEBFF', fontSize: 9, fontWeight: '800' as const, letterSpacing: 1.2, marginTop: 3 },
    close: { width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', alignItems: 'center' as const, justifyContent: 'center' as const, zIndex: 1 },
    scroll: { paddingHorizontal: spacing.page, paddingTop: 25, paddingBottom: 32, width: '100%' as const, maxWidth: 620, alignSelf: 'center' as const },
    pageTitle: { color: C.dark, fontSize: 27, fontWeight: '900' as const, letterSpacing: -0.5 }, pageIntro: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 20 },
    accountCard: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 13, padding: 15, borderRadius: radii.card, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, marginBottom: 25 },
    avatar: { width: 56, height: 56, borderRadius: 19, overflow: 'hidden' as const, borderWidth: 2, borderColor: '#D5E9FF', backgroundColor: C.white, padding: 2 }, avatarImage: { width: '100%' as const, height: '100%' as const, borderRadius: 15 }, avatarGradient: { flex: 1, borderRadius: 15, alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const }, avatarText: { fontSize: 16, color: C.white, fontWeight: '900' as const, letterSpacing: 0.4 }, avatarAccent: { position: 'absolute' as const, right: 2, bottom: 2, width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: C.white, backgroundColor: '#DDF6FF', alignItems: 'center' as const, justifyContent: 'center' as const },
    accountInfo: { flex: 1 as const, minWidth: 0 }, accountName: { color: C.dark, fontSize: 15, fontWeight: '800' as const }, school: { color: C.muted, fontSize: 11, marginTop: 3 },
    rolePill: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5, alignSelf: 'flex-start' as const, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: '#F0F5FC', marginTop: 7 }, roleDot: { width: 6, height: 6, borderRadius: 4, backgroundColor: C.blue }, roleText: { color: '#4E6480', fontSize: 10, fontWeight: '700' as const },
    sectionTitle: { color: '#24364E', fontSize: 14, fontWeight: '800' as const, marginBottom: 10 }, linkList: { backgroundColor: C.white, borderRadius: radii.card, borderWidth: 1, borderColor: C.border, overflow: 'hidden' as const, marginBottom: 25 },
    linkRow: { minHeight: 62, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, paddingHorizontal: 13, borderBottomWidth: 1, borderBottomColor: '#EDF1F6' }, linkRowActive: { backgroundColor: '#F5F9FF' }, linkIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF2FF', alignItems: 'center' as const, justifyContent: 'center' as const }, linkLabel: { flex: 1 as const, color: '#253750', fontSize: 13, fontWeight: '700' as const }, linkLabelActive: { color: C.blue, fontWeight: '900' as const }, badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, backgroundColor: C.blue, alignItems: 'center' as const, justifyContent: 'center' as const }, badgeText: { color: C.white, fontSize: 10, fontWeight: '800' as const },
    appearanceTitle: { color: '#50627B', fontSize: 11, fontWeight: '800' as const, letterSpacing: 0.5, textTransform: 'uppercase' as const, marginBottom: 9 }, appearanceCard: { padding: 10, borderRadius: radii.card, backgroundColor: '#F2F5FA', borderWidth: 1, borderColor: '#E9EEF5', marginBottom: spacing.section }, appearanceInner: { borderRadius: 15, backgroundColor: C.white, paddingHorizontal: 12, overflow: 'hidden' as const }, appearanceRow: { minHeight: 62, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12 }, appearanceDivider: { borderBottomWidth: 1, borderBottomColor: '#EDF1F6' }, appearanceLabel: { flex: 1 as const, color: C.dark, fontSize: 13, fontWeight: '700' as const }, languageValue: { color: '#687A92', fontSize: 12 }, languageIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF2FF', alignItems: 'center' as const, justifyContent: 'center' as const }, languageChoices: { flexDirection: 'row' as const, gap: 8, paddingTop: 9, paddingBottom: 11, borderTopWidth: 1, borderTopColor: '#EDF1F6' }, languageChoice: { minHeight: 38, flex: 1 as const, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 6, borderRadius: 11 }, languageChoiceActive: { backgroundColor: C.blue }, languageChoiceText: { color: '#687A92', fontSize: 12, fontWeight: '700' as const }, languageChoiceTextActive: { color: C.white },
    darkRoot: { backgroundColor: '#101827' }, darkWaveFront: { backgroundColor: '#101827' }, darkCard: { backgroundColor: '#1B2638', borderColor: '#334155' }, darkInner: { backgroundColor: '#111C2B' }, darkText: { color: '#F1F5FB' }, darkMuted: { color: '#AAB8CB' }, darkLinkRow: { borderBottomColor: '#334155' }, darkDivider: { borderBottomColor: '#334155' }, darkRolePill: { backgroundColor: '#263449' },
    logout: { minHeight: 52, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 9, backgroundColor: C.white, borderWidth: 1, borderColor: '#F0DCDD', borderRadius: 15 }, logoutText: { color: '#B3414D', fontSize: 13, fontWeight: '800' as const }, footer: { color: '#9AA6B4', textAlign: 'center' as const, fontSize: 10, marginTop: 22 },
};
