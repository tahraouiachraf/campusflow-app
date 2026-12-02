import React from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity, View } from 'react-native';
import { Text, useLanguage, t } from '../i18n';
import type { UserProfile } from '../types';
import { C, styles } from '../theme';
import { initials } from '../utils';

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
  return <>
    <View style={styles.panel}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>{initials(user.name)}</Text></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.sectionTitle}>{user.name}</Text>
          <Text style={styles.listMeta}>@{user.username}</Text>
        </View>
      </View>
      <View style={styles.profileDetails}>
        <Text style={styles.profileLabel}>Établissement</Text>
        <Text style={styles.profileValue}>{schoolName || 'Aucun établissement sélectionné'}</Text>
        {user.email ? <><Text style={styles.profileLabel}>Adresse e-mail</Text><Text style={styles.profileValue}>{user.email}</Text></> : null}
      </View>
    </View>

    <View style={styles.panel}>
      <Text style={styles.sectionTitle}>Sécurité du compte</Text>
      <Text style={styles.muted}>Choisissez un mot de passe d’au moins 8 caractères, avec des lettres et des chiffres.</Text>
      <Text style={styles.label}>Mot de passe actuel</Text>
      <TextInput accessibilityLabel={t(language,'Mot de passe actuel')} autoComplete="current-password" textContentType="password" secureTextEntry value={currentPassword} onChangeText={setCurrentPassword} style={styles.input} placeholder={t(language,'Saisissez votre mot de passe actuel')} placeholderTextColor="#8A9993" />
      <Text style={styles.label}>Nouveau mot de passe</Text>
      <TextInput accessibilityLabel={t(language,'Nouveau mot de passe')} autoComplete="new-password" textContentType="newPassword" secureTextEntry value={newPassword} onChangeText={setNewPassword} style={styles.input} placeholder={t(language,'8 caractères minimum')} placeholderTextColor="#8A9993" />
      <Text style={styles.label}>Confirmer le nouveau mot de passe</Text>
      <TextInput accessibilityLabel={t(language,'Confirmer le nouveau mot de passe')} autoComplete="new-password" textContentType="newPassword" secureTextEntry value={confirmation} onChangeText={setConfirmation} style={styles.input} placeholder={t(language,'Répétez le nouveau mot de passe')} placeholderTextColor="#8A9993" returnKeyType="done" onSubmitEditing={savePassword} />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      {success ? <Text accessibilityRole="alert" style={styles.successMessage}>{success}</Text> : null}
      <TouchableOpacity accessibilityRole="button" disabled={busy || !currentPassword || !newPassword || !confirmation} onPress={savePassword} style={[styles.primaryButton, (busy || !currentPassword || !newPassword || !confirmation) && styles.disabledButton]}>
        {busy ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryText}>Modifier le mot de passe</Text>}
      </TouchableOpacity>
    </View>

    <TouchableOpacity accessibilityRole="button" onPress={logout} style={styles.secondaryButton}><Text style={styles.dangerText}>Se déconnecter</Text></TouchableOpacity>
  </>;
}
