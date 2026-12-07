
import React, { useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Text, useLanguage, t } from '@/i18n';
import type { UserProfile } from '@/types';
import { brandGradient, C, makeThemeStyleSheet, radii, spacing } from '@/theme';
import { CampusIcon } from '@/components/CampusIcon';
import { UserProfileCard } from '@/components/UserProfileCard';

type Props = {
    user: UserProfile;
    schoolName: string;
    darkMode?: boolean;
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
        darkMode = false,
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

    const passwordValid =
        /^(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])(?=.*\d).{8,}$/.test(newPassword);

    const formValid = Boolean(
        currentPassword &&
        passwordValid &&
        confirmation === newPassword
    );

    const canSubmit = formValid && !busy;

    const handleSavePassword = () => {
        if (canSubmit) {
            savePassword();
        }
    };

    return (
        <View style={s.root}>

            <UserProfileCard name={user.name || ''} schoolName={schoolName || t(language, 'Aucun établissement sélectionné')} avatarUrl={user.avatar_url} darkMode={darkMode} />

            <Text style={s.sectionTitle}>{t(language, 'Informations personnelles')}</Text>
            <View style={s.personalCard}>
                <View style={s.infoRow}>
                    <View style={[s.infoIcon, { backgroundColor: '#E7F8FC' }]}><CampusIcon name="school" size={21} color="#087EA4" /></View>
                    <View style={s.infoCopy}>
                        <Text style={s.infoLabel}>{t(language, 'Établissement')}</Text>
                        <Text style={s.infoValue} numberOfLines={2}>{schoolName || t(language, 'Aucun établissement sélectionné')}</Text>
                    </View>
                </View>
                {user.email ? <>
                    <View style={s.infoDivider} />
                    <View style={s.infoRow}>
                        <View style={s.infoIcon}><CampusIcon name="message" size={20} color={C.blue} /></View>
                        <View style={s.infoCopy}>
                            <Text style={s.infoLabel}>{t(language, 'Adresse e-mail')}</Text>
                            <Text style={s.infoValue} numberOfLines={2}>{user.email}</Text>
                        </View>
                    </View>
                </> : null}
            </View>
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
                            color={C.blue}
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
                    <View style={s.errorBox}>
                        <Text
                            accessibilityRole="alert"
                            style={s.errorText}
                        >
                            {error}
                        </Text>
                    </View>
                ) : null}

                {/* Message de confirmation */}

                {success ? (
                    <View style={s.successBox}>
                        <CampusIcon
                            name="check"
                            size={19}
                            color="#16845B"
                        />

                        <Text
                            accessibilityRole="alert"
                            style={s.successText}
                        >
                            {success}
                        </Text>
                    </View>
                ) : null}

                {/* Bouton de modification */}

                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityState={{
                        disabled: !canSubmit,
                        busy,
                    }}
                    disabled={!canSubmit}
                    activeOpacity={0.85}
                    onPress={handleSavePassword}
                    style={s.passwordButton}
                >
                    <LinearGradient
                        colors={
                            formValid
                                ? brandGradient
                                : ['#A8C4E8', '#8EADD5']
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={s.passwordButtonGradient}
                    >
                        {busy ? (
                            <ActivityIndicator color={C.white} />
                        ) : (
                            <>
                                <CampusIcon
                                    name="lock"
                                    size={18}
                                    color={C.white}
                                />

                                <Text style={s.passwordButtonText}>
                                    {t(
                                        language,
                                        'Modifier le mot de passe'
                                    )}
                                </Text>
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>

            </View>

            {/* ==========================================
                DÉCONNEXION
            ========================================== */}

            <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.8}
                onPress={logout}
                style={s.logout}
            >
                <CampusIcon
                    name="logout"
                    size={20}
                    color="#C44955"
                />

                <Text style={s.logoutText}>
                    {t(language, 'Se déconnecter')}
                </Text>
            </TouchableOpacity>

            <Text style={s.footer}>
                CampusFlow · {t(language, 'ESPACE FAMILLE')}
            </Text>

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
}: PasswordFieldProps) {

    const language = useLanguage();

    const [visible, setVisible] = useState(false);
    const [focused, setFocused] = useState(false);

    return (
        <View style={s.fieldGroup}>

            <View style={s.fieldLabelRow}>
                <CampusIcon
                    name="lock"
                    size={15}
                    color={C.blue}
                />

                <Text style={s.fieldLabel}>
                    {t(language, label)}
                </Text>
            </View>

            <View
                style={[
                    s.inputWrap,
                    focused && s.inputWrapFocused,
                    !editable && s.inputDisabled,
                ]}
            >
                <TextInput
                    accessibilityLabel={t(language, label)}
                    autoComplete={autoComplete}
                    textContentType={textContentType}
                    autoCapitalize="none"
                    autoCorrect={false}
                    spellCheck={false}
                    editable={editable}
                    secureTextEntry={!visible}
                    value={value}
                    onChangeText={onChangeText}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    style={s.input}
                    placeholder={t(language, placeholder)}
                    placeholderTextColor="#91A0B4"
                    selectionColor={C.blue}
                    returnKeyType={
                        onSubmitEditing ? 'done' : 'next'
                    }
                    onSubmitEditing={onSubmitEditing}
                />

                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={t(
                        language,
                        visible
                            ? 'Masquer le mot de passe'
                            : 'Afficher le mot de passe'
                    )}
                    onPress={() =>
                        setVisible(current => !current)
                    }
                    activeOpacity={0.7}
                    style={s.passwordVisibility}
                >
                    <CampusIcon
                        name={visible ? 'eyeOff' : 'eye'}
                        size={20}
                        color={focused ? C.blue : '#71839B'}
                    />
                </TouchableOpacity>

            </View>
        </View>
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

    personalCard: { padding: 14, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: '#E2EAF4', marginBottom: 25 },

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
        backgroundColor: '#EAF2FF',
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
        backgroundColor: '#EDF1F6',
        marginVertical: 12,
    },

    /* SECTION TITLE */

    sectionTitle: {
        color: '#24364E',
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
        borderColor: '#E2EAF4',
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
        backgroundColor: '#EAF2FF',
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
        color: '#748399',
        fontSize: 12,
        lineHeight: 18,
        marginTop: 4,
    },

    securityDivider: {
        height: 1,
        backgroundColor: '#EDF1F6',
        marginTop: 16,
        marginBottom: 18,
    },

    /* PASSWORD FIELDS */

    fieldGroup: {
        marginBottom: 17,
    },

    fieldLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        marginBottom: 8,
    },

    fieldLabel: {
        flex: 1,
        color: '#253750',
        fontSize: 13,
        lineHeight: 19,
        fontWeight: '700',
    },

    inputWrap: {
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFD',
        borderWidth: 1,
        borderColor: '#DCE6F3',
        borderRadius: 13,
        paddingLeft: 13,
        paddingRight: 4,
    },

    inputWrapFocused: {
        borderColor: C.blue,
        backgroundColor: C.white,
    },

    inputDisabled: {
        opacity: 0.7,
    },

    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 50,
        paddingVertical: 10,
        paddingHorizontal: 0,
        color: C.dark,
        fontSize: 13,
    },

    passwordVisibility: {
        width: 44,
        height: 44,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* VALIDATION */

    validationText: {
        color: '#B45309',
        fontSize: 11,
        lineHeight: 17,
        marginTop: -10,
        marginBottom: 14,
    },

    errorBox: {
        backgroundColor: '#FFF3F3',
        borderColor: '#F4D7D7',
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },

    errorText: {
        color: '#B3414D',
        fontSize: 12,
        lineHeight: 18,
        fontWeight: '600',
    },

    successBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        backgroundColor: '#EAF8F1',
        borderColor: '#CDEBDD',
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },

    successText: {
        flex: 1,
        color: '#16845B',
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

    passwordButtonGradient: {
        minHeight: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        paddingHorizontal: 12,
        paddingVertical: 12,
    },

    passwordButtonText: {
        flexShrink: 1,
        color: C.white,
        fontSize: 13,
        lineHeight: 19,
        fontWeight: '800',
        textAlign: 'center',
    },

    /* LOGOUT — IDENTIQUE AU MENU */

    logout: {
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: '#F0DCDD',
        borderRadius: 15,
    },

    logoutText: {
        color: '#B3414D',
        fontSize: 13,
        fontWeight: '800',
    },

    /* FOOTER */

    footer: {
        color: '#9AA6B4',
        textAlign: 'center',
        fontSize: 10,
        marginTop: 22,
    },

}));


