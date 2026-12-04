
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Text, useLanguage, t } from '../i18n';
import type { UserProfile } from '../types';
import { brandGradient, C, makeThemeStyleSheet, radii, spacing } from '../theme';
import { initials } from '../utils';
import { CampusIcon } from '../components/CampusIcon';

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

            {/* ==========================================
                COMPTE UTILISATEUR
            ========================================== */}

            <View style={s.accountCard}>

                <View style={s.accountHeader}>

                    <View style={s.avatar}>
                        {user.avatar_url ? (
                            <Image
                                source={{ uri: user.avatar_url }}
                                style={s.avatarImage}
                                resizeMode="cover"
                            />
                        ) : (
                            <LinearGradient
                                colors={brandGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={s.avatarGradient}
                            >
                                <Text style={s.avatarText}>
                                    {initials(user.name) || 'CF'}
                                </Text>

                                <View style={s.avatarAccent}>
                                    <CampusIcon
                                        name="profile"
                                        size={11}
                                        color={C.blue}
                                    />
                                </View>
                            </LinearGradient>
                        )}
                    </View>

                    <View style={s.accountInfo}>
                        <Text style={s.accountName}>
                            {user.name}
                        </Text>

                        <Text style={s.accountUsername}>
                            @{user.username}
                        </Text>

                        <View style={s.rolePill}>
                            <View style={s.roleDot} />

                            <Text style={s.roleText}>
                                {t(language, 'Compte CampusFlow')}
                            </Text>
                        </View>
                    </View>

                </View>

                <View style={s.divider} />

                {/* Établissement */}

                <View style={s.infoRow}>
                    <View
                        style={[
                            s.infoIcon,
                            { backgroundColor: '#E7F8FC' },
                        ]}
                    >
                        <CampusIcon
                            name="school"
                            size={21}
                            color="#087EA4"
                        />
                    </View>

                    <View style={s.infoCopy}>
                        <Text style={s.infoLabel}>
                            {t(language, 'Établissement')}
                        </Text>

                        <Text style={s.infoValue}>
                            {schoolName ||
                                t(
                                    language,
                                    'Aucun établissement sélectionné'
                                )}
                        </Text>
                    </View>
                </View>

                {/* Adresse e-mail */}

                {user.email ? (
                    <>
                        <View style={s.infoDivider} />

                        <View style={s.infoRow}>
                            <View style={s.infoIcon}>
                                <CampusIcon
                                    name="message"
                                    size={20}
                                    color={C.blue}
                                />
                            </View>

                            <View style={s.infoCopy}>
                                <Text style={s.infoLabel}>
                                    {t(language, 'Adresse e-mail')}
                                </Text>

                                <Text style={s.infoValue}>
                                    {user.email}
                                </Text>
                            </View>
                        </View>
                    </>
                ) : null}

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

    /* ACCOUNT CARD */

    accountCard: {
        backgroundColor: C.white,
        borderRadius: radii.card,
        borderWidth: 1,
        borderColor: C.border,
        padding: spacing.card - 3,
        marginBottom: spacing.section + 11,
    },

    accountHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
    },

    /* AVATAR */

    avatar: {
        width: 56,
        height: 56,
        borderRadius: 19,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#D5E9FF',
        backgroundColor: C.white,
        padding: 2,
    },

    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 15,
    },

    avatarGradient: {
        flex: 1,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },

    avatarText: {
        fontSize: 16,
        color: C.white,
        fontWeight: '900',
        letterSpacing: 0.4,
    },

    avatarAccent: {
        position: 'absolute',
        right: 2,
        bottom: 2,
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: C.white,
        backgroundColor: '#DDF6FF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* ACCOUNT INFORMATION */

    accountInfo: {
        flex: 1,
        minWidth: 0,
    },

    accountName: {
        color: C.dark,
        fontSize: 15,
        lineHeight: 21,
        fontWeight: '800',
    },

    accountUsername: {
        color: C.muted,
        fontSize: 12,
        lineHeight: 17,
        marginTop: 3,
    },

    rolePill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
        backgroundColor: '#F0F5FC',
        marginTop: 7,
    },

    roleDot: {
        width: 6,
        height: 6,
        borderRadius: 4,
        backgroundColor: C.blue,
    },

    roleText: {
        color: '#4E6480',
        fontSize: 10,
        fontWeight: '700',
    },

    divider: {
        height: 1,
        backgroundColor: '#EDF1F6',
        marginVertical: 15,
    },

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
