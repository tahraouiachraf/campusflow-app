import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, styles } from '../theme';

function AuthLayout({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: React.ReactNode }) {
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.authRoot} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <View style={styles.authCard}>
        <View style={styles.authBrandRow}>
          <View style={styles.authAccent}><Text style={styles.authAccentText}>M</Text></View>
          <View><Text style={styles.authBrandText}>Manahij</Text><Text style={styles.authBrandSub}>ESPACE ÉDUCATION</Text></View>
        </View>
        <View style={styles.connectionHero}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.authHeading}>{title}</Text>
          <Text style={styles.authDescription}>{description}</Text>
        </View>
        {children}
      </View>
      <Text style={styles.authFooter}>Un espace simple et sécurisé pour votre établissement.</Text>
    </ScrollView>
  </KeyboardAvoidingView>;
}

export function SettingsScreen({ draft, setDraft, error, save, forget, back }: { draft: string; setDraft: (value: string) => void; error: string; save: () => void; forget?: () => void; back?: () => void }) {
  return <AuthLayout eyebrow="CONFIGURATION DE L’ÉTABLISSEMENT" title="Connectez votre école" description="Saisissez l’adresse de votre établissement pour accéder à votre espace Manahij.">
    <Text style={styles.label}>Adresse de l’application</Text>
    <TextInput accessibilityLabel="Adresse de l’application" autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://votre-ecole.example" placeholderTextColor="#8A9993" value={draft} onChangeText={setDraft} style={styles.input} returnKeyType="go" onSubmitEditing={save} />
    <Text style={styles.help}>Utilisez l’adresse HTTPS publique de votre école. Sur un téléphone, « localhost » ne désigne pas votre ordinateur.</Text>
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    <TouchableOpacity accessibilityRole="button" onPress={save} style={styles.primaryButton}><Text style={styles.primaryText}>Continuer</Text></TouchableOpacity>
    <View style={styles.privacyNote}><Text style={styles.privacyIcon}>✓</Text><Text style={styles.privacyText}>Votre mot de passe n’est pas enregistré. Le jeton de session est conservé dans le stockage sécurisé de l’appareil.</Text></View>
    {back ? <TouchableOpacity accessibilityRole="button" onPress={back} style={styles.secondaryButton}><Text style={styles.secondaryText}>Retour</Text></TouchableOpacity> : null}
    {forget ? <TouchableOpacity accessibilityRole="button" onPress={forget} style={styles.secondaryButton}><Text style={styles.dangerText}>Dissocier cette école</Text></TouchableOpacity> : null}
  </AuthLayout>;
}

export function LoginScreen({ url, username, setUsername, password, setPassword, error, busy, login }: { url: string; username: string; setUsername: (value: string) => void; password: string; setPassword: (value: string) => void; error: string; busy: boolean; login: () => void }) {
  return <AuthLayout eyebrow="VOTRE ESPACE ÉCOLE" title="Bienvenue" description="Connectez-vous avec les identifiants transmis par votre établissement.">
    <View style={styles.serverCard}><Text style={styles.serverLabel}>ÉTABLISSEMENT</Text><Text style={styles.serverHint} numberOfLines={2}>{url}</Text></View>
    <Text style={styles.label}>Identifiant</Text>
    <TextInput accessibilityLabel="Identifiant" autoCapitalize="none" autoCorrect={false} autoComplete="username" textContentType="username" value={username} onChangeText={setUsername} style={styles.input} placeholder="prenom.nom" placeholderTextColor="#8A9993" returnKeyType="next" />
    <Text style={styles.label}>Mot de passe</Text>
    <TextInput accessibilityLabel="Mot de passe" secureTextEntry autoComplete="password" textContentType="password" value={password} onChangeText={setPassword} style={styles.input} placeholder="Votre mot de passe" placeholderTextColor="#8A9993" returnKeyType="go" onSubmitEditing={login} />
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    <TouchableOpacity accessibilityRole="button" disabled={busy || !username || !password} onPress={login} style={[styles.primaryButton, (busy || !username || !password) && styles.disabledButton]}>{busy ? <ActivityIndicator color={C.white} /> : <Text style={styles.primaryText}>Se connecter</Text>}</TouchableOpacity>
    <Text style={styles.help}>Connexion sécurisée à l’API de votre établissement. Aucune opération financière n’est créée depuis cet écran.</Text>
  </AuthLayout>;
}
