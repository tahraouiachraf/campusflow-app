import React, { useState } from 'react';
import { ScrollView, Switch, TouchableOpacity, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { MenuOverlayHeader } from '@/components/AppHeader';
import { Language, Text, t } from '@/i18n';
import { C, colors, getFeatureColors, getThemeColors, radii, spacing } from '@/theme';
import { UserProfileCard } from '@/components/UserProfileCard';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { AppBadge, AppListItem } from '@/shared/components';
import { formatBadgeCount } from '@/shared/utils/formatBadgeCount';
import { MENU_NAVIGATION_ITEMS } from '@/navigation/routes';
import type { MenuDestination } from '@/navigation/routes';

export function MenuScreen({ name, schoolName, avatarUrl, unreadCount, darkMode, onToggleDarkMode, language, changeLanguage, close, navigate, logout, isStudentAccount = false, showFamilyNavigation = !isStudentAccount, isSupportedProfile = true }: {
    name: string; schoolName: string; avatarUrl?: string | null; unreadCount: number; darkMode: boolean; onToggleDarkMode: (enabled: boolean) => void; language: Language; changeLanguage: (language: Language) => void; isStudentAccount?: boolean;
    showFamilyNavigation?: boolean; isSupportedProfile?: boolean;
    close: () => void; navigate: (destination: MenuDestination) => void; logout: () => void;
}) {
    const [languageExpanded, setLanguageExpanded] = useState(false);
    const responsive = useResponsive();
    const themeColors = getThemeColors(darkMode);
    return <View style={[s.root, darkMode && s.darkRoot]}>
        <MenuOverlayHeader darkMode={darkMode} onClose={close} />
        <ScrollView contentContainerStyle={[s.scroll, { paddingHorizontal: responsive.pageGutter, paddingTop: responsive.compact ? 18 : 25 }]} showsVerticalScrollIndicator={false}>
            <UserProfileCard name={name} schoolName={schoolName} avatarUrl={avatarUrl} darkMode={darkMode} onPress={() => navigate('profile')} />
            <Text style={[s.sectionTitle, { color: themeColors.textPrimary }]}>{t(language, 'Navigation')}</Text>
            <View style={[s.linkList, darkMode && s.darkCard]}>{MENU_NAVIGATION_ITEMS.filter(item => (showFamilyNavigation || item.key !== 'students') && (isSupportedProfile || item.key === 'home' || item.key === 'profile')).map(item => {
                const featureColor = getFeatureColors(item.colorKey, darkMode);
                const unreadBadge = item.key === 'messages' && unreadCount > 0
                    ? <AppBadge tone="info" variant="solid" compact darkMode={darkMode} accessibilityLabel={`${t(language, 'Non lus')}: ${unreadCount}`}>{formatBadgeCount(unreadCount)}</AppBadge>
                    : undefined;
                return <AppListItem
                    key={item.key}
                    title={t(language, item.label)}
                    icon={item.icon}
                    iconColor={featureColor.foreground}
                    iconBackgroundColor={featureColor.background}
                    iconSize={38}
                    minHeight={62}
                    trailing={unreadBadge}
                    showChevron
                    darkMode={darkMode}
                    onPress={() => navigate(item.key)}
                    contentStyle={[s.linkRow, darkMode && s.darkLinkRow]}
                />;
            })}</View>
            <Text style={[s.appearanceTitle, { color: themeColors.textSecondary }]}>{t(language, 'Apparence')}</Text>
            <View style={[s.appearanceCard, darkMode && s.darkCard]}>
              <View style={[s.appearanceInner, darkMode && s.darkInner]}>
                <View style={[s.appearanceRow, s.appearanceDivider, darkMode && s.darkDivider]}>
                    <View style={[s.languageIcon, darkMode && s.darkIconTile]}><CampusIcon name={darkMode ? 'moon' : 'sun'} size={20} color={themeColors.primary}/></View>
                    <Text style={[s.appearanceLabel, darkMode && s.darkText]}>{t(language, darkMode ? 'Mode sombre' : 'Mode clair')}</Text>
                    <Switch value={darkMode} onValueChange={onToggleDarkMode} accessibilityRole="switch" accessibilityLabel={t(language, 'Mode sombre')} trackColor={{ false: themeColors.border, true: themeColors.primarySoft }} thumbColor={themeColors.surface} />
                </View>
                <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: languageExpanded }} accessibilityLabel={t(language, 'Langue') + ': ' + (language === 'fr' ? t(language, 'Français') : 'English')} style={s.appearanceRow} onPress={() => setLanguageExpanded(value => !value)}>
                    <View style={[s.languageIcon, darkMode && s.darkIconTile]}><CampusIcon name="language" size={20} color={themeColors.primary}/></View>
                    <Text style={[s.appearanceLabel, darkMode && s.darkText]}>{t(language, 'Langue')}</Text>
                    <Text style={[s.languageValue, { color: themeColors.textSecondary }]}>{language === 'fr' ? t(language, 'Français') : 'English'}</Text>
                    <CampusIcon name="chevron" size={18} color={themeColors.textSecondary}/>
                </TouchableOpacity>
                {languageExpanded ? <View style={[s.languageChoices, darkMode && s.darkDivider]}>{(['fr', 'en'] as Language[]).map(option => <TouchableOpacity key={option} accessibilityRole="radio" accessibilityState={{ selected: language === option }} onPress={() => { changeLanguage(option); setLanguageExpanded(false); }} style={[s.languageChoice, language === option && [s.languageChoiceActive, { backgroundColor: darkMode ? themeColors.primarySoft : themeColors.primary }]]}><Text style={[s.languageChoiceText, { color: themeColors.textSecondary }, language === option && s.languageChoiceTextActive, language === option && { color: darkMode ? themeColors.primary : themeColors.onPrimary } ]}>{option === 'fr' ? t(language, 'Français') : 'English'}</Text>{language === option ? <CampusIcon name="check" size={16} color={C.white}/> : null}</TouchableOpacity>)}</View> : null}
              </View>
            </View>
            <TouchableOpacity accessibilityRole="button" onPress={logout} style={[s.logout, darkMode && s.darkCard]}><CampusIcon name="logout" size={20} color={themeColors.danger}/><Text style={[s.logoutText, { color: themeColors.danger }]}>{t(language, 'Se déconnecter')}</Text></TouchableOpacity>
            <Text style={[s.footer, { color: themeColors.textSecondary } ]}>CampusFlow · {t(language, !isSupportedProfile ? 'Compte' : isStudentAccount ? 'Espace élève' : 'Espace famille')}</Text>
        </ScrollView>
    </View>;
}

const s = {
    root: { flex: 1 as const, backgroundColor: C.canvas, width: '100%' as const },
    scroll: { paddingHorizontal: spacing.page, paddingTop: 25, paddingBottom: 32, width: '100%' as const, maxWidth: 620, alignSelf: 'center' as const },
    pageTitle: { color: C.dark, fontSize: 27, fontWeight: '900' as const, letterSpacing: -0.5 }, pageIntro: { color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 20 },
    sectionTitle: { color: C.dark, fontSize: 14, fontWeight: '800' as const, marginBottom: 10 }, linkList: { backgroundColor: C.white, borderRadius: radii.card, borderWidth: 1, borderColor: C.border, overflow: 'hidden' as const, marginBottom: 25 },
    linkRow: { minHeight: 62, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, paddingHorizontal: 13, borderBottomWidth: 1, borderBottomColor: colors.light.borderSubtle }, linkIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.navActive, alignItems: 'center' as const, justifyContent: 'center' as const }, linkLabel: { flex: 1 as const, color: C.dark, fontSize: 13, fontWeight: '700' as const }, badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, alignItems: 'center' as const, justifyContent: 'center' as const }, badgeText: { color: C.white, fontSize: 10, fontWeight: '800' as const },
    appearanceTitle: { color: C.muted, fontSize: 11, fontWeight: '800' as const, letterSpacing: 0.5, textTransform: 'uppercase' as const, marginBottom: 9 }, appearanceCard: { padding: 10, borderRadius: radii.card, backgroundColor: colors.light.surfaceMuted, borderWidth: 1, borderColor: colors.light.borderSubtle, marginBottom: spacing.section }, appearanceInner: { borderRadius: 15, backgroundColor: C.white, paddingHorizontal: 12, overflow: 'hidden' as const }, appearanceRow: { minHeight: 62, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12 }, appearanceDivider: { borderBottomWidth: 1, borderBottomColor: colors.light.borderSubtle }, appearanceLabel: { flex: 1 as const, color: C.dark, fontSize: 13, fontWeight: '700' as const }, languageValue: { color: C.muted, fontSize: 12 }, languageIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.navActive, alignItems: 'center' as const, justifyContent: 'center' as const }, languageChoices: { flexDirection: 'row' as const, gap: 8, paddingTop: 9, paddingBottom: 11, borderTopWidth: 1, borderTopColor: colors.light.borderSubtle }, languageChoice: { minHeight: 38, flex: 1 as const, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 6, borderRadius: 11 }, languageChoiceActive: { backgroundColor: C.blue }, languageChoiceText: { color: C.muted, fontSize: 12, fontWeight: '700' as const }, languageChoiceTextActive: { color: C.white },
    darkRoot: { backgroundColor: colors.dark.background }, darkCard: { backgroundColor: colors.dark.surface, borderColor: colors.dark.border }, darkInner: { backgroundColor: colors.dark.surfaceElevated }, darkText: { color: colors.dark.textPrimary }, darkMuted: { color: colors.dark.textSecondary }, darkLinkRow: { borderBottomColor: colors.dark.border }, darkDivider: { borderBottomColor: colors.dark.border }, darkRolePill: { backgroundColor: colors.dark.primarySoft }, darkIconTile: { backgroundColor: colors.dark.primarySoft },
    logout: { minHeight: 52, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 9, backgroundColor: C.white, borderWidth: 1, borderColor: colors.light.dangerSoft, borderRadius: 15 }, logoutText: { color: colors.light.danger, fontSize: 13, fontWeight: '800' as const }, footer: { color: colors.light.textMuted, textAlign: 'center' as const, fontSize: 10, marginTop: 22 },
};


