import React, { useState } from 'react';
import { ActivityIndicator, Image, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, useLanguage, t } from '../i18n';
import type { UserProfile } from '../types';
import { brandGradient, C, styles } from '../theme';
import { initials } from '../utils';
import { CampusIcon } from '../components/CampusIcon';

type Props = {
  user: UserProfile;
  schoolName: string;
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
  const { user, schoolName, currentPassword, setCurrentPassword, newPassword, setNewPassword, confirmation, setConfirmation, busy, error, success, savePassword, logout } = props;
  const passwordValid = /^(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])(?=.*\d).{8,}$/.test(newPassword);
  const formValid = Boolean(currentPassword && passwordValid && confirmation === newPassword);
  return <>
    <View style={styles.profileCard}>
      <View style={styles.profileIdentity}>
        <View style={styles.profileAvatarFrame}>{user.avatar_url ? <Image source={{ uri: user.avatar_url }} style={styles.profileAvatarImage} resizeMode="cover" /> : <LinearGradient colors={brandGradient} style={styles.profileAvatarGradient}><Text style={styles.profileAvatarText}>{initials(user.name)}</Text></LinearGradient>}</View>
        <View style={styles.profileIdentityCopy}>
          <Text style={styles.profileEyebrow}>{t(language,'COMPTE CAMPUSFLOW')}</Text>
          <Text style={styles.profileName}>{user.name}</Text>
          <Text style={styles.profileUsername}>@{user.username}</Text>
        </View>
      </View>
      <View style={styles.profileDivider} />
      <View style={styles.profileSchoolRow}>
        <View style={styles.profileInfoIcon}><CampusIcon name="school" size={21} color={C.blue}/></View>
        <View style={styles.profileInfoCopy}><Text style={styles.profileInfoLabel}>{t(language,'Établissement')}</Text><Text style={styles.profileInfoValue}>{schoolName || t(language,'Aucun établissement sélectionné')}</Text></View>
      </View>
      {user.email ? <View style={styles.profileSchoolRow}><View style={styles.profileInfoIcon}><CampusIcon name="message" size={20} color={C.blue}/></View><View style={styles.profileInfoCopy}><Text style={styles.profileInfoLabel}>{t(language,'Adresse e-mail')}</Text><Text style={styles.profileInfoValue}>{user.email}</Text></View></View> : null}
    </View>

    <View style={styles.profileCard}>
      <View style={styles.profileCardHeading}><View style={styles.profileInfoIcon}><CampusIcon name="shield" size={21} color={C.blue}/></View><View style={styles.profileInfoCopy}><Text style={styles.profileCardTitle}>{t(language,'Sécurité du compte')}</Text><Text style={styles.profileSecurityHint}>{t(language,'Choisissez un mot de passe d’au moins 8 caractères, avec des lettres et des chiffres.')}</Text></View></View>
      <PasswordField label="Mot de passe actuel" placeholder="Saisissez votre mot de passe actuel" value={currentPassword} onChangeText={setCurrentPassword} autoComplete="current-password" textContentType="password" />
      <PasswordField label="Nouveau mot de passe" placeholder="8 caractères minimum" value={newPassword} onChangeText={setNewPassword} autoComplete="new-password" textContentType="newPassword" />
      <PasswordField label="Confirmer le nouveau mot de passe" placeholder="Répétez le nouveau mot de passe" value={confirmation} onChangeText={setConfirmation} autoComplete="new-password" textContentType="newPassword" onSubmitEditing={savePassword} />
      {newPassword && !passwordValid ? <Text style={styles.profileValidation}>{t(language,'Utilisez au moins 8 caractères, avec des lettres et des chiffres.')}</Text> : null}
      {confirmation && confirmation !== newPassword ? <Text style={styles.profileValidation}>{t(language,'Les mots de passe ne correspondent pas.')}</Text> : null}
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      {success ? <Text accessibilityRole="alert" style={styles.successMessage}>{success}</Text> : null}
      <TouchableOpacity accessibilityRole="button" disabled={busy || !formValid} onPress={savePassword} style={[styles.profilePasswordButton, (!formValid || busy) && styles.profilePasswordButtonDisabled]}>
        <LinearGradient colors={formValid ? brandGradient : ['#A8BDD5','#91A9C4']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.profilePasswordButtonGradient}>{busy ? <ActivityIndicator color={C.white} /> : <><CampusIcon name="lock" size={18} color={C.white}/><Text style={styles.profilePasswordButtonText}>{t(language,'Modifier le mot de passe')}</Text></>}</LinearGradient>
      </TouchableOpacity>
    </View>

    <TouchableOpacity accessibilityRole="button" onPress={logout} style={styles.profileLogoutButton}><View style={styles.profileLogoutIcon}><CampusIcon name="logout" size={19} color="#DC2626"/></View><Text style={styles.profileLogoutText}>{t(language,'Se déconnecter')}</Text><CampusIcon name="chevron" size={18} color="#DC2626"/></TouchableOpacity>
  </>;
}

function PasswordField({ label, placeholder, value, onChangeText, autoComplete, textContentType, onSubmitEditing }: { label: string; placeholder: string; value: string; onChangeText: (value: string) => void; autoComplete: 'current-password' | 'new-password'; textContentType: 'password' | 'newPassword'; onSubmitEditing?: () => void }) {
  const language = useLanguage();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return <View style={styles.profileFieldGroup}>
    <View style={styles.profileFieldLabelRow}><CampusIcon name="lock" size={15} color={C.blue}/><Text style={styles.profileFieldLabel}>{t(language,label)}</Text></View>
    <View style={[styles.profileInputWrap, focused && styles.profileInputWrapFocused]}>
      <TextInput accessibilityLabel={t(language,label)} autoComplete={autoComplete} textContentType={textContentType} secureTextEntry={!visible} value={value} onChangeText={onChangeText} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={styles.profileInput} placeholder={t(language,placeholder)} placeholderTextColor="#91A0B4" returnKeyType={onSubmitEditing ? 'done' : 'next'} onSubmitEditing={onSubmitEditing} />
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language,visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe')} onPress={() => setVisible(current => !current)} style={styles.profilePasswordVisibility}><CampusIcon name={visible ? 'eyeOff' : 'eye'} size={19} color="#71839B"/></TouchableOpacity>
    </View>
  </View>;
}
