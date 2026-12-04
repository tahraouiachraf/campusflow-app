import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Switch, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CampusIcon } from '../components/CampusIcon';
import { BrandHeader, MenuToggleButton } from '../components/AppHeader';
import { Language, Text, t } from '../i18n';
import { C, getMenuAccountPalette, radii, resolveIconBackground, spacing } from '../theme';

type Destination = 'home' | 'students' | 'school' | 'messages' | 'profile';
const items: { key: Destination; label: string; icon: 'home' | 'children' | 'school' | 'message' | 'profile'; tint: string; background: string }[] = [
    { key: 'home', label: 'Accueil', icon: 'home', tint: '#1264D8', background: '#EAF2FF' },
    { key: 'students', label: 'Mes enfants', icon: 'children', tint: '#536F99', background: '#EDF3FA' },
    { key: 'school', label: 'Vie scolaire', icon: 'school', tint: '#087EA4', background: '#E7F8FC' },
    { key: 'messages', label: 'Messages', icon: 'message', tint: '#3C63D8', background: '#EDF2FF' },
    { key: 'profile', label: 'Mon profil', icon: 'profile', tint: '#375889', background: '#EDF3FA' },
];

function AccountCard({ name, schoolName, avatarUrl, darkMode, onPress }: { name: string; schoolName: string; avatarUrl?: string | null; darkMode: boolean; onPress: () => void }) {
    const palette = getMenuAccountPalette(darkMode);
    const entrance = useRef(new Animated.Value(0)).current;
    const pressScale = useRef(new Animated.Value(1)).current;
    const [reduceMotion, setReduceMotion] = useState(false);

    useEffect(() => {
        let mounted = true;
        void AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => undefined);
        const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
        return () => { mounted = false; subscription.remove(); };
    }, []);

    useEffect(() => {
        entrance.stopAnimation();
        if (reduceMotion) {
            entrance.setValue(1);
            return;
        }
        entrance.setValue(0);
        const animation = Animated.timing(entrance, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true });
        animation.start();
        return () => animation.stop();
    }, [entrance, reduceMotion]);

    const animatePress = (toValue: number, duration: number) => Animated.timing(pressScale, { toValue, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    return <Pressable accessibilityRole="button" accessibilityLabel={`${name}, ${schoolName}`} onPress={onPress} onPressIn={() => animatePress(0.98, 100)} onPressOut={() => animatePress(1, 180)}>
        <Animated.View style={[s.accountShadow, { shadowColor: palette.shadow, opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }, { scale: pressScale }] }]}>
            <View style={[s.accountCard, { borderColor: palette.border }]}>
                <LinearGradient colors={[...palette.gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
                <View pointerEvents="none" style={[s.accountDecorLarge, { backgroundColor: palette.decoration }]} />
                <View pointerEvents="none" style={[s.accountDecorSmall, { backgroundColor: palette.decorationStrong }]} />
                <View style={s.accountContent}>
                    <View style={[s.avatarRing, { borderColor: palette.avatarRing }]}>
                        <View style={[s.avatar, { backgroundColor: palette.avatarBackground }]}>
                            {avatarUrl ? <Image source={{ uri: avatarUrl }} style={s.avatarImage} resizeMode="cover" /> : <View style={s.avatarFallback}><CampusIcon name="profile" size={39} color={palette.avatarIcon} /></View>}
                        </View>
                    </View>
                    <View style={s.accountInfo}>
                        <Text style={[s.accountName, { color: palette.title }]} numberOfLines={2}>{name}</Text>
                        <View style={s.schoolRow}><CampusIcon name="school" size={15} color={palette.subtitle} /><Text style={[s.school, { color: palette.subtitle }]} numberOfLines={2}>{schoolName}</Text></View>
                    </View>
                    <View style={[s.chevronButton, { backgroundColor: palette.chevronBackground, borderColor: palette.chevronBorder }]}><CampusIcon name="chevron" size={20} color={palette.title} /></View>
                </View>
            </View>
        </Animated.View>
    </Pressable>;
}
export function MenuScreen({ name, schoolName, avatarUrl, activeDestination, unreadCount, darkMode, onToggleDarkMode, language, changeLanguage, close, navigate, logout }: {
    name: string; schoolName: string; avatarUrl?: string | null; activeDestination: Destination; unreadCount: number; darkMode: boolean; onToggleDarkMode: (enabled: boolean) => void; language: Language; changeLanguage: (language: Language) => void;
    close: () => void; navigate: (destination: Destination) => void; logout: () => void;
}) {
    const [languageExpanded, setLanguageExpanded] = useState(false);
    return <View style={[s.root, darkMode && s.darkRoot]}>
        <BrandHeader darkMode={darkMode} action={<MenuToggleButton open onPress={close} />} />
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
            <Text style={[s.pageTitle, darkMode && s.darkText]}>{t(language, 'Menu')}</Text>
            <Text style={[s.pageIntro, darkMode && s.darkMuted]}>{t(language, 'Accédez rapidement à votre espace CampusFlow.')}</Text>
            <AccountCard name={name} schoolName={schoolName} avatarUrl={avatarUrl} darkMode={darkMode} onPress={() => navigate('profile')} />
            <Text style={[s.sectionTitle, darkMode && s.darkText]}>{t(language, 'Navigation')}</Text>
            <View style={[s.linkList, darkMode && s.darkCard]}>{items.map(item => <TouchableOpacity key={item.key} accessibilityRole="button" accessibilityState={{ selected: activeDestination === item.key }} onPress={() => navigate(item.key)} style={[s.linkRow, darkMode && s.darkLinkRow]}>
                <View style={[s.linkIcon, { backgroundColor: resolveIconBackground(item.background) }]}><CampusIcon name={item.icon} size={21} color={item.tint}/></View><Text style={[s.linkLabel, darkMode && s.darkText]}>{t(language, item.label)}</Text>
                {item.key === 'messages' && unreadCount > 0 ? <View style={s.badge}><Text style={s.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text></View> : null}<CampusIcon name="chevron" size={20} color="#8A98AB"/>
            </TouchableOpacity>)}</View>
            <Text style={[s.appearanceTitle, darkMode && s.darkMuted]}>{t(language, 'Apparence')}</Text>
            <View style={[s.appearanceCard, darkMode && s.darkCard]}>
              <View style={[s.appearanceInner, darkMode && s.darkInner]}>
                <View style={[s.appearanceRow, s.appearanceDivider, darkMode && s.darkDivider]}>
                    <View style={[s.languageIcon, darkMode && s.darkIconTile]}><CampusIcon name={darkMode ? 'moon' : 'sun'} size={20} color={C.blue}/></View>
                    <Text style={[s.appearanceLabel, darkMode && s.darkText]}>{t(language, darkMode ? 'Mode sombre' : 'Mode clair')}</Text>
                    <Switch value={darkMode} onValueChange={onToggleDarkMode} accessibilityRole="switch" accessibilityLabel={t(language, 'Mode sombre')} trackColor={{ false: '#DCE4EF', true: '#8DBAFF' }} thumbColor={darkMode ? C.blue : '#FFFFFF'} />
                </View>
                <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: languageExpanded }} accessibilityLabel={t(language, 'Langue') + ': ' + (language === 'fr' ? t(language, 'Français') : 'English')} style={s.appearanceRow} onPress={() => setLanguageExpanded(value => !value)}>
                    <View style={[s.languageIcon, darkMode && s.darkIconTile]}><CampusIcon name="language" size={20} color={C.blue}/></View>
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
    scroll: { paddingHorizontal: spacing.page, paddingTop: 25, paddingBottom: 32, width: '100%' as const, maxWidth: 620, alignSelf: 'center' as const },
    pageTitle: { color: C.dark, fontSize: 27, fontWeight: '900' as const, letterSpacing: -0.5 }, pageIntro: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 20 },
    accountShadow: { width: '100%' as const, minHeight: 112, marginBottom: 25, borderRadius: 22, shadowOpacity: 0.13, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
    accountCard: { position: 'relative' as const, minHeight: 112, padding: 18, borderRadius: 22, borderWidth: 1, overflow: 'hidden' as const, justifyContent: 'center' as const },
    accountDecorLarge: { position: 'absolute' as const, width: 140, height: 140, borderRadius: 70, right: -42, top: -38 }, accountDecorSmall: { position: 'absolute' as const, width: 76, height: 76, borderRadius: 38, right: 27, bottom: -45 },
    accountContent: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 14 }, avatarRing: { width: 66, height: 66, borderRadius: 33, borderWidth: 1, padding: 1, alignItems: 'center' as const, justifyContent: 'center' as const }, avatar: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden' as const, alignItems: 'center' as const, justifyContent: 'center' as const }, avatarImage: { width: '100%' as const, height: '100%' as const, borderRadius: 32 }, avatarFallback: { width: '100%' as const, height: '100%' as const, alignItems: 'center' as const, justifyContent: 'center' as const },
    accountInfo: { flex: 1 as const, minWidth: 0, gap: 4 }, accountName: { fontSize: 16, lineHeight: 21, fontWeight: '700' as const }, schoolRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6, minWidth: 0 }, school: { flex: 1 as const, minWidth: 0, fontSize: 12, lineHeight: 17 }, chevronButton: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center' as const, justifyContent: 'center' as const },
    sectionTitle: { color: '#24364E', fontSize: 14, fontWeight: '800' as const, marginBottom: 10 }, linkList: { backgroundColor: C.white, borderRadius: radii.card, borderWidth: 1, borderColor: C.border, overflow: 'hidden' as const, marginBottom: 25 },
    linkRow: { minHeight: 62, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, paddingHorizontal: 13, borderBottomWidth: 1, borderBottomColor: '#EDF1F6' }, linkIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF2FF', alignItems: 'center' as const, justifyContent: 'center' as const }, linkLabel: { flex: 1 as const, color: '#253750', fontSize: 13, fontWeight: '700' as const }, badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, backgroundColor: C.blue, alignItems: 'center' as const, justifyContent: 'center' as const }, badgeText: { color: C.white, fontSize: 10, fontWeight: '800' as const },
    appearanceTitle: { color: '#50627B', fontSize: 11, fontWeight: '800' as const, letterSpacing: 0.5, textTransform: 'uppercase' as const, marginBottom: 9 }, appearanceCard: { padding: 10, borderRadius: radii.card, backgroundColor: '#F2F5FA', borderWidth: 1, borderColor: '#E9EEF5', marginBottom: spacing.section }, appearanceInner: { borderRadius: 15, backgroundColor: C.white, paddingHorizontal: 12, overflow: 'hidden' as const }, appearanceRow: { minHeight: 62, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12 }, appearanceDivider: { borderBottomWidth: 1, borderBottomColor: '#EDF1F6' }, appearanceLabel: { flex: 1 as const, color: C.dark, fontSize: 13, fontWeight: '700' as const }, languageValue: { color: '#687A92', fontSize: 12 }, languageIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF2FF', alignItems: 'center' as const, justifyContent: 'center' as const }, languageChoices: { flexDirection: 'row' as const, gap: 8, paddingTop: 9, paddingBottom: 11, borderTopWidth: 1, borderTopColor: '#EDF1F6' }, languageChoice: { minHeight: 38, flex: 1 as const, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 6, borderRadius: 11 }, languageChoiceActive: { backgroundColor: C.blue }, languageChoiceText: { color: '#687A92', fontSize: 12, fontWeight: '700' as const }, languageChoiceTextActive: { color: C.white },
    darkRoot: { backgroundColor: '#101827' }, darkCard: { backgroundColor: '#1B2638', borderColor: '#334155' }, darkInner: { backgroundColor: '#111C2B' }, darkText: { color: '#F1F5FB' }, darkMuted: { color: '#AAB8CB' }, darkLinkRow: { borderBottomColor: '#334155' }, darkDivider: { borderBottomColor: '#334155' }, darkRolePill: { backgroundColor: '#263449' }, darkIconTile: { backgroundColor: '#213754' },
    logout: { minHeight: 52, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 9, backgroundColor: C.white, borderWidth: 1, borderColor: '#F0DCDD', borderRadius: 15 }, logoutText: { color: '#B3414D', fontSize: 13, fontWeight: '800' as const }, footer: { color: '#9AA6B4', textAlign: 'center' as const, fontSize: 10, marginTop: 22 },
};
