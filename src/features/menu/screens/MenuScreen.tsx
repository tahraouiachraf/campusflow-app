import React, { useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, TouchableOpacity, View } from 'react-native';
import { CampusIcon } from '@/components/CampusIcon';
import { MenuOverlayHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { Language, Text, t } from '@/i18n';
import { getThemeColors, radii, spacing } from '@/theme';
import { UserProfileCard } from '@/components/UserProfileCard';
import { useResponsive } from '@/shared/hooks/useResponsive';
import { AppBadge, MenuItem, MenuSection } from '@/shared/components';
import { formatBadgeCount } from '@/shared/utils/formatBadgeCount';
import { MENU_NAVIGATION_ITEMS } from '@/navigation/routes';
import type { MenuDestination } from '@/navigation/routes';
import { getConfiguredLegalUrl, getValidLegalUrl } from '@/config/legalLinks';

export function MenuScreen({ name, schoolName, avatarUrl, unreadCount, darkMode, appearanceMode, onSelectAppearance, language, changeLanguage, close, navigate, logout, isStudentAccount = false, showFamilyNavigation = !isStudentAccount, isSupportedProfile = true }: {
    name: string; schoolName: string; avatarUrl?: string | null; unreadCount: number; darkMode: boolean; appearanceMode: 'light' | 'dark' | 'system'; onSelectAppearance: (mode: 'light' | 'dark' | 'system') => void; language: Language; changeLanguage: (language: Language) => void; isStudentAccount?: boolean;
    showFamilyNavigation?: boolean; isSupportedProfile?: boolean;
    close: () => void; navigate: (destination: MenuDestination) => void; logout: () => void;
}) {
    const [languageSheetVisible, setLanguageSheetVisible] = useState(false);
    const [appearanceSheetVisible, setAppearanceSheetVisible] = useState(false);
    const [logoutConfirmationVisible, setLogoutConfirmationVisible] = useState(false);
    const [draftLanguage, setDraftLanguage] = useState<Language>(language);
    const [draftAppearance, setDraftAppearance] = useState<'light' | 'dark' | 'system'>(appearanceMode);
    const responsive = useResponsive();
    const themeColors = getThemeColors(darkMode);
    const privacyUrl = getValidLegalUrl(getConfiguredLegalUrl('privacyPolicy'));
    const visibleMenuItems = MENU_NAVIGATION_ITEMS.filter(item => (showFamilyNavigation || item.key !== 'students') && ((showFamilyNavigation || isStudentAccount) || item.key !== 'announcements') && (isSupportedProfile || item.key === 'home' || item.key === 'profile'));
    const featureMenuItems = visibleMenuItems.filter(item => item.key !== 'school');
    const schoolMenuItems = visibleMenuItems.filter(item => item.key === 'school');
    const confirmLogout = () => setLogoutConfirmationVisible(true);
    const openPrivacy = () => {
        if (!privacyUrl) {
            Alert.alert(t(language, 'Lien indisponible'), t(language, 'Veuillez contacter votre établissement.'));
            return;
        }
        void Linking.openURL(privacyUrl).catch(() => Alert.alert(t(language, 'Lien indisponible'), t(language, 'Veuillez contacter votre établissement.')));
    };
    return <View style={[s.root, { backgroundColor: themeColors.background }]}>
        <MenuOverlayHeader darkMode={darkMode} onClose={close} />
        <ScrollView contentContainerStyle={[s.scroll, { paddingHorizontal: responsive.pageGutter, paddingTop: responsive.compact ? 18 : 25 }]} showsVerticalScrollIndicator={false}>
            <UserProfileCard name={name} schoolName={schoolName} avatarUrl={avatarUrl} darkMode={darkMode} onPress={() => navigate('profile')} />
            <MenuSection title={t(language, 'Fonctionnalités')} darkMode={darkMode}>
                {featureMenuItems.map((item, index, items) => {
                    const unreadBadge = item.key === 'messages' && unreadCount > 0
                        ? <AppBadge tone="info" variant="solid" compact darkMode={darkMode} accessibilityLabel={t(language, 'Non lus') + ': ' + unreadCount}>{formatBadgeCount(unreadCount)}</AppBadge>
                        : undefined;
                    return <MenuItem key={item.key} title={t(language, item.label)} icon={item.icon} trailing={unreadBadge} showChevron darkMode={darkMode} onPress={() => navigate(item.key)} separator={index < items.length - 1} />;
                })}
            </MenuSection>
            {schoolMenuItems.length ? <MenuSection title={t(language, 'Vie scolaire')} darkMode={darkMode}>
                {schoolMenuItems.map((item, index, items) => <MenuItem key={item.key} title={t(language, item.label)} icon={item.icon} showChevron darkMode={darkMode} onPress={() => navigate(item.key)} separator={index < items.length - 1} />)}
            </MenuSection> : null}
            <MenuSection title={t(language, 'Préférences')} darkMode={darkMode}>
                <MenuItem title={t(language, 'Apparence')} subtitle={t(language, appearanceMode === 'system' ? 'Système' : appearanceMode === 'dark' ? 'Sombre' : 'Clair')} icon={appearanceMode === 'dark' ? 'moon' : 'sun'} darkMode={darkMode} showChevron accessibilityLabel={t(language, 'Apparence') + ': ' + t(language, appearanceMode === 'system' ? 'Système' : appearanceMode === 'dark' ? 'Sombre' : 'Clair')} onPress={() => { setDraftAppearance(appearanceMode); setAppearanceSheetVisible(true); }} />
                <MenuItem title={t(language, 'Langue')} subtitle={language === 'fr' ? t(language, 'Français') : language === 'ar' ? 'العربية' : 'English'} icon="language" darkMode={darkMode} showChevron accessibilityLabel={t(language, 'Langue') + ': ' + (language === 'fr' ? t(language, 'Français') : language === 'ar' ? 'العربية' : 'English')} accessibilityState={{ expanded: languageSheetVisible }} onPress={() => { setDraftLanguage(language); setLanguageSheetVisible(true); }} separator={false} />
            </MenuSection>
            <MenuSection title={t(language, 'Compte')} darkMode={darkMode}>
                <MenuItem title={t(language, 'Politique de confidentialité')} icon="shield" showChevron darkMode={darkMode} onPress={openPrivacy} />
                <MenuItem title={t(language, 'Sign out')} icon="logout" destructive darkMode={darkMode} onPress={confirmLogout} separator={false} />
            </MenuSection>
            <AppFooter variant="application" darkMode={darkMode} />
        </ScrollView>
        <LogoutConfirmation visible={logoutConfirmationVisible} colors={themeColors} language={language} onClose={() => setLogoutConfirmationVisible(false)} onConfirm={() => { setLogoutConfirmationVisible(false); logout(); }} />
        <PreferenceSheet visible={languageSheetVisible} title={t(language, 'Choisir une langue')} options={[{ value: 'fr', label: t(language, 'Français') }, { value: 'en', label: 'English' }, { value: 'ar', label: 'العربية' }]} selected={draftLanguage} colors={themeColors} onSelect={setDraftLanguage} onClose={() => setLanguageSheetVisible(false)} onConfirm={() => { changeLanguage(draftLanguage); setLanguageSheetVisible(false); }} language={language} />
        <PreferenceSheet visible={appearanceSheetVisible} title={t(language, 'Choisir l’apparence')} options={[{ value: 'light', label: t(language, 'Clair') }, { value: 'dark', label: t(language, 'Sombre') }, { value: 'system', label: t(language, 'Système') }]} selected={draftAppearance} colors={themeColors} onSelect={setDraftAppearance} onClose={() => setAppearanceSheetVisible(false)} onConfirm={() => { onSelectAppearance(draftAppearance); setAppearanceSheetVisible(false); }} language={language} />
    </View>;
}

function LogoutConfirmation({ visible, colors: palette, language, onClose, onConfirm }: { visible: boolean; colors: ReturnType<typeof getThemeColors>; language: Language; onClose: () => void; onConfirm: () => void }) {
    return <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
        <View style={[logoutDialog.backdrop, { backgroundColor: palette.overlay }]}>
            <View accessibilityRole="alert" accessibilityViewIsModal style={[logoutDialog.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <View style={[logoutDialog.icon, { backgroundColor: palette.dangerSoft }]}><CampusIcon name="logout" size={25} color={palette.danger} /></View>
                <Text accessibilityRole="header" style={[logoutDialog.title, { color: palette.textPrimary }]}>{t(language, 'Déconnexion')}</Text>
                <Text style={[logoutDialog.message, { color: palette.textSecondary }]}>{t(language, 'Voulez-vous vraiment vous déconnecter ?')}</Text>
                <View style={logoutDialog.actions}>
                    <TouchableOpacity accessibilityRole="button" onPress={onClose} style={[logoutDialog.cancel, { borderColor: palette.border, backgroundColor: palette.surface }]}><Text style={[logoutDialog.cancelText, { color: palette.textPrimary }]}>{t(language, 'Annuler')}</Text></TouchableOpacity>
                    <TouchableOpacity accessibilityRole="button" onPress={onConfirm} style={[logoutDialog.confirm, { backgroundColor: palette.danger }]}><Text style={[logoutDialog.confirmText, { color: palette.onDanger }]}>{t(language, 'Se déconnecter')}</Text></TouchableOpacity>
                </View>
            </View>
        </View>
    </Modal>;
}

const logoutDialog = { backdrop: { flex: 1 as const, alignItems: 'center' as const, justifyContent: 'center' as const, padding: spacing.page }, card: { width: '100%' as const, maxWidth: 420, alignItems: 'center' as const, borderWidth: 1, borderRadius: 24, padding: spacing.lg }, icon: { width: 60, height: 60, borderRadius: 20, alignItems: 'center' as const, justifyContent: 'center' as const, marginBottom: spacing.md }, title: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const, textAlign: 'center' as const }, message: { fontSize: 15, lineHeight: 22, textAlign: 'center' as const, marginTop: spacing.xs }, actions: { flexDirection: 'row' as const, width: '100%' as const, gap: spacing.sm, marginTop: spacing.lg }, cancel: { flex: 1, minHeight: 48, alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 1, borderRadius: radii.control, paddingHorizontal: spacing.sm }, cancelText: { fontSize: 14, fontWeight: '600' as const }, confirm: { flex: 1, minHeight: 48, alignItems: 'center' as const, justifyContent: 'center' as const, borderRadius: radii.control, paddingHorizontal: spacing.sm }, confirmText: { fontSize: 14, fontWeight: '600' as const, textAlign: 'center' as const } };

type PreferenceOption<T extends string> = { value: T; label: string };
type PreferenceSheetProps<T extends string> = { visible: boolean; title: string; options: PreferenceOption<T>[]; selected: T; colors: ReturnType<typeof getThemeColors>; onSelect: (value: T) => void; onClose: () => void; onConfirm: () => void; language: Language };
function PreferenceSheet<T extends string>({ visible, title, options, selected, colors: palette, onSelect, onClose, onConfirm, language }: PreferenceSheetProps<T>) {
    return <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
        <Pressable accessibilityRole="button" accessibilityLabel={t(language, 'Annuler')} onPress={onClose} style={[sheet.backdrop, { backgroundColor: palette.overlay }]}>
            <Pressable onPress={event => event.stopPropagation()} style={[sheet.panel, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <View style={[sheet.handle, { backgroundColor: palette.border }]} />
                <Text accessibilityRole="header" style={[sheet.title, { color: palette.textPrimary }]}>{title}</Text>
                <View style={sheet.options}>{options.map(option => { const active = selected === option.value; return <TouchableOpacity key={option.value} accessibilityRole="radio" accessibilityState={{ selected: active }} onPress={() => onSelect(option.value)} style={[sheet.option, { borderColor: active ? palette.primary : palette.border, backgroundColor: active ? palette.primarySoft : palette.surface }]}><Text style={[sheet.optionText, { color: palette.textPrimary }]}>{option.label}</Text><View style={[sheet.radio, { borderColor: active ? palette.primary : palette.controlBorder }]}>{active ? <View style={[sheet.radioDot, { backgroundColor: palette.primary }]} /> : null}</View></TouchableOpacity>; })}</View>
                <TouchableOpacity accessibilityRole="button" onPress={onConfirm} style={[sheet.confirm, { backgroundColor: palette.primary }]}><Text style={[sheet.confirmText, { color: palette.onPrimary }]}>{t(language, 'Appliquer')}</Text></TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" onPress={onClose} style={sheet.cancel}><Text style={[sheet.cancelText, { color: palette.textSecondary }]}>{t(language, 'Annuler')}</Text></TouchableOpacity>
            </Pressable>
        </Pressable>
    </Modal>;
}
const sheet = { backdrop: { flex: 1 as const, justifyContent: 'flex-end' as const }, panel: { width: '100%' as const, maxWidth: 620, alignSelf: 'center' as const, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, paddingHorizontal: spacing.page, paddingTop: spacing.sm, paddingBottom: spacing.section }, handle: { alignSelf: 'center' as const, width: 38, height: 4, borderRadius: 2, marginBottom: spacing.md }, title: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const, marginBottom: spacing.md }, options: { gap: spacing.sm }, option: { minHeight: 52, borderWidth: 1, borderRadius: radii.control, paddingHorizontal: spacing.md, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const }, optionText: { fontSize: 15, lineHeight: 22, fontWeight: '500' as const }, radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center' as const, justifyContent: 'center' as const }, radioDot: { width: 10, height: 10, borderRadius: 5 }, confirm: { minHeight: 48, borderRadius: radii.control, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: spacing.lg }, confirmText: { fontSize: 15, fontWeight: '600' as const }, cancel: { minHeight: 42, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: spacing.xs }, cancelText: { fontSize: 14, fontWeight: '500' as const } };

const s = {
    root: { flex: 1 as const, width: '100%' as const },
    scroll: { paddingHorizontal: spacing.page, paddingTop: 25, paddingBottom: 32, width: '100%' as const, maxWidth: 620, alignSelf: 'center' as const },
};

