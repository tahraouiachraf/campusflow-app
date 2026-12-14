
import React from 'react';
import {
    Alert,
    Linking,
    StyleSheet,
    View,
} from 'react-native';

import { Text, useLanguage, t } from '@/i18n';
import type { UserProfile } from '@/types';
import { brandGradient, C, colors, getProfilePalette, makeThemeStyleSheet, spacing } from '@/theme';
import type { MobileAccountProfile } from '@/shared/utils/accountRoles';
import { CampusIcon } from '@/components/CampusIcon';
import { UserProfileCard } from '@/components/UserProfileCard';
import { AppFooter } from '@/components/AppFooter';
import { AppButton, AppCard, AppDivider, AppListItem, AppPasswordInput, AppSectionTitle } from '@/shared/components';
import { getConfiguredLegalUrl, getValidLegalUrl } from '@/config/legalLinks';

type Props = {
    user: UserProfile;
    schoolName: string;
    profileType: MobileAccountProfile;
    darkMode: boolean;
    currentPassword: string;
    setCurrentPassword: (value: string) => void;
    newPassword: string;
    setNewPassword: (value: string) => void;
    confirmation: string;
    setConfirmation: (value: string) => void;
    busy: boolean;
    error: string;
    success: string;
    savePassword: () => void;
    logout: () => void;
};

export function ProfileScreen(props: Props) {
    const language = useLanguage();

    const {
        user,
        schoolName,
        profileType,
        darkMode,
        currentPassword,
        setCurrentPassword,
        newPassword,
        setNewPassword,
        confirmation,
        setConfirmation,
        busy,
        error,
        success,
        savePassword,
        logout,
    } = props;
    const profilePalette = getProfilePalette(darkMode);
    const accountRole = profileType === 'parent' ? 'Compte parent' : profileType === 'student' ? 'Compte élève' : 'Compte non pris en charge';
    const email = user.email?.trim() || '';

    const passwordValid =
        /^(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])(?=.*\d).{8,}$/.test(newPassword);

    const formValid = Boolean(
        currentPassword &&
        passwordValid &&
        confirmation === newPassword
    );

    const canSubmit = formValid && !busy;
    const privacyUrl = getValidLegalUrl(getConfiguredLegalUrl('privacyPolicy'));
    const confirmLogout = () => Alert.alert(t(language, 'Déconnexion'), t(language, 'Voulez-vous vraiment vous déconnecter ?'), [
        { text: t(language, 'Annuler'), style: 'cancel' },
        { text: t(language, 'Se déconnecter'), style: 'destructive', onPress: logout },
    ]);
    const openPrivacy = () => { if (privacyUrl) void Linking.openURL(privacyUrl).catch(() => Alert.alert(t(language, 'Lien indisponible'), t(language, 'Veuillez contacter votre établissement.'))); };

    const handleSavePassword = () => {
        if (canSubmit) {
            savePassword();
        }
    };

    return (
        <View style={s.root}>

            <UserProfileCard name={user.name || ''} schoolName={schoolName || t(language, 'Aucun établissement sélectionné')} avatarUrl={user.avatar_url} darkMode={darkMode} />
            <AppSectionTitle darkMode={darkMode}>{t(language, 'Informations personnelles')}</AppSectionTitle>
            <AppCard darkMode={darkMode} style={s.personalCard}>
                <AppListItem title={t(language, 'Type de compte')} subtitle={t(language, accountRole)} icon="profile" darkMode={darkMode} minHeight={email ? 64 : 58} showChevron={false} accessibilityLabel={t(language, accountRole)} />
                {email ? <><AppDivider darkMode={darkMode} /><AppListItem title={t(language, 'Adresse e-mail')} subtitle={email} icon="mail" darkMode={darkMode} minHeight={64} showChevron={false} accessibilityLabel={t(language, 'Adresse e-mail') + ': ' + email} /></> : null}
            </AppCard>
            {/* ==========================================
                SÉCURITÉ DU COMPTE
            ========================================== */}

            <Text style={s.sectionTitle}>
                {t(language, 'Sécurité du compte')}
            </Text>

            <View style={s.securityCard}>

                <View style={s.securityHeading}>
                    <View style={s.securityIcon}>
                        <CampusIcon
                            name="shield"
                            size={22}
                            color={profilePalette.primary}
                        />
                    </View>

                    <View style={s.securityCopy}>
                        <Text style={s.securityTitle}>
                            {t(language, 'Modifier le mot de passe')}
                        </Text>

                        <Text style={s.securityDescription}>
                            {t(
                                language,
                                'Choisissez un mot de passe d’au moins 8 caractères, avec des lettres et des chiffres.'
                            )}
                        </Text>
                    </View>
                </View>

                <View style={s.securityDivider} />

                {/* Mot de passe actuel */}

                <PasswordField
                    label="Mot de passe actuel"
                    placeholder="Saisissez votre mot de passe actuel"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    autoComplete="current-password"
                    textContentType="password"
                    editable={!busy}
                    darkMode={darkMode}
                />

                {/* Nouveau mot de passe */}

                <PasswordField
                    label="Nouveau mot de passe"
                    placeholder="8 caractères minimum"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    editable={!busy}
                    darkMode={darkMode}
                />

                {newPassword && !passwordValid ? (
                    <Text style={s.validationText}>
                        {t(
                            language,
                            'Utilisez au moins 8 caractères, avec des lettres et des chiffres.'
                        )}
                    </Text>
                ) : null}

                {/* Confirmation */}

                <PasswordField
                    label="Confirmer le nouveau mot de passe"
                    placeholder="Répétez le nouveau mot de passe"
                    value={confirmation}
                    onChangeText={setConfirmation}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    editable={!busy}
                    darkMode={darkMode}
                    onSubmitEditing={handleSavePassword}
                />

                {confirmation && confirmation !== newPassword ? (
                    <Text style={s.validationText}>
                        {t(
                            language,
                            'Les mots de passe ne correspondent pas.'
                        )}
                    </Text>
                ) : null}

                {/* Messages d'erreur */}

                {error ? (
                    <View style={[s.errorBox, { backgroundColor: profilePalette.dangerSoft, borderColor: profilePalette.dangerBorder }]}>
                        <Text
                            accessibilityRole="alert"
                            style={[s.errorText, { color: profilePalette.danger }]}
                        >
                            {error}
                        </Text>
                    </View>
                ) : null}

                {/* Message de confirmation */}

                {success ? (
                    <View style={[s.successBox, { backgroundColor: profilePalette.successSoft, borderColor: profilePalette.successBorder }]}>
                        <CampusIcon
                            name="check"
                            size={19}
                            color={profilePalette.success}
                        />

                        <Text
                            accessibilityRole="alert"
                            style={[s.successText, { color: profilePalette.success }]}
                        >
                            {success}
                        </Text>
                    </View>
                ) : null}

                {/* Bouton de modification */}

                <AppButton
                    label={t(language, 'Modifier le mot de passe')}
                    accessibilityLabel={t(language, 'Modifier le mot de passe')}
                    onPress={handleSavePassword}
                    variant="primary"
                    size="medium"
                    disabled={!canSubmit}
                    loading={busy}
                    leftIcon="lock"
                    darkMode={darkMode}
                    gradientColors={formValid ? brandGradient : profilePalette.disabledGradient}
                    style={s.passwordButton}
                    labelStyle={s.passwordButtonText}
                />

            </View>

            <AppSectionTitle darkMode={darkMode}>{t(language, 'Compte')}</AppSectionTitle>
            <AppCard darkMode={darkMode} style={{ marginBottom: 0 }}>
                <AppListItem title={t(language, 'Politique de confidentialité')} icon="shield" darkMode={darkMode} onPress={privacyUrl ? openPrivacy : undefined} />
                <AppDivider darkMode={darkMode} />
                <AppListItem title={t(language, 'Se déconnecter')} icon="logout" darkMode={darkMode} destructive onPress={confirmLogout} />
            </AppCard>

            <AppFooter variant="application" darkMode={darkMode} />

        </View>
    );
}

/* ======================================================
   COMPOSANT CHAMP MOT DE PASSE
====================================================== */

type PasswordFieldProps = {
    label: string;
    placeholder: string;
    value: string;
    onChangeText: (value: string) => void;
    autoComplete: 'current-password' | 'new-password';
    textContentType: 'password' | 'newPassword';
    editable?: boolean;
    onSubmitEditing?: () => void;
    darkMode: boolean;
};

function PasswordField({
    label,
    placeholder,
    value,
    onChangeText,
    autoComplete,
    textContentType,
    editable = true,
    onSubmitEditing,
    darkMode,
}: PasswordFieldProps) {
    const language = useLanguage();
    return (
        <AppPasswordInput
            label={t(language, label)}
            labelIcon="lock"
            value={value}
            onChangeText={onChangeText}
            placeholder={t(language, placeholder)}
            autoComplete={autoComplete}
            textContentType={textContentType}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            editable={editable}
            selectionColor={getProfilePalette(darkMode).primary}
            returnKeyType={onSubmitEditing ? 'done' : 'next'}
            onSubmitEditing={onSubmitEditing}
            accessibilityLabel={t(language, label)}
            visibleLabel={t(language, 'Masquer le mot de passe')}
            hiddenLabel={t(language, 'Afficher le mot de passe')}
            darkMode={darkMode}
            style={s.fieldGroup}
        />
    );
}

/* ======================================================
   DESIGN SYSTEM — IDENTIQUE AU MENU CAMPUSFLOW
====================================================== */

const s = makeThemeStyleSheet(StyleSheet.create({

    root: {
        width: '100%',
        maxWidth: 620,
        alignSelf: 'center',
        paddingBottom: 12,
    },

    personalCard: { marginBottom: spacing.sectionCompact },

    /* INFORMATION ROWS */

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 42,
    },

    infoIcon: {
        width: 38,
        height: 38,
        borderRadius: 13,
        backgroundColor: colors.light.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },

    infoCopy: {
        flex: 1,
        minWidth: 0,
    },

    infoLabel: {
        color: C.muted,
        fontSize: 11,
        lineHeight: 16,
    },

    infoValue: {
        color: C.dark,
        fontSize: 13,
        lineHeight: 19,
        fontWeight: '700',
        marginTop: 2,
    },

    infoDivider: {
        height: 1,
        backgroundColor: colors.light.borderSubtle,
        marginVertical: 12,
    },

    /* SECTION TITLE */

    sectionTitle: {
        color: C.dark,
        fontSize: 14,
        fontWeight: '800',
        marginBottom: 10,
    },

    /* SECURITY CARD */

    securityCard: {
        padding: 14,
        borderRadius: 18,
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: colors.light.border,
        marginBottom: 25,
    },

    securityHeading: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
    },

    securityIcon: {
        width: 38,
        height: 38,
        borderRadius: 13,
        backgroundColor: colors.light.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },

    securityCopy: {
        flex: 1,
        minWidth: 0,
    },

    securityTitle: {
        color: C.dark,
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '800',
    },

    securityDescription: {
        color: C.muted,
        fontSize: 12,
        lineHeight: 18,
        marginTop: 4,
    },

    securityDivider: {
        height: 1,
        backgroundColor: colors.light.borderSubtle,
        marginTop: 16,
        marginBottom: 18,
    },

    /* PASSWORD FIELDS */

    fieldGroup: {
        marginBottom: 17,
    },

    /* VALIDATION */

    validationText: {
        color: colors.light.warning,
        fontSize: 11,
        lineHeight: 17,
        marginTop: -10,
        marginBottom: 14,
    },

    errorBox: {
        backgroundColor: colors.light.dangerSoft,
        borderColor: colors.light.dangerBorder,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },

    errorText: {
        color: colors.light.danger,
        fontSize: 12,
        lineHeight: 18,
        fontWeight: '600',
    },

    successBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        backgroundColor: colors.light.successSoft,
        borderColor: colors.light.successBorder,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },

    successText: {
        flex: 1,
        color: colors.light.success,
        fontSize: 12,
        lineHeight: 18,
        fontWeight: '600',
    },

    /* PRIMARY BUTTON */

    passwordButton: {
        minHeight: 50,
        borderRadius: 13,
        overflow: 'hidden',
        marginTop: 2,
    },

    passwordButtonText: {
        flexShrink: 1,
        color: C.white,
        fontSize: 13,
        lineHeight: 19,
        fontWeight: '800',
        textAlign: 'center',
    },

}));





