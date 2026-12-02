import React from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Text } from '../i18n';
import { C, styles } from '../theme';
import { useLanguage, t } from '../i18n';
import { CampusIcon } from '../components/CampusIcon';

function AuthLayout({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: React.ReactNode }) {
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.authRoot} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <View style={styles.authCard}>
        <View style={styles.authBrandRow}>
          <Image source={require('../../assets/campusflow-icon.png')} style={styles.authAccentImage} resizeMode='contain' accessibilityLabel='CampusFlow' />
          <View><Text style={styles.authBrandText}>CampusFlow</Text><Text style={styles.authBrandSub}>ESPACE FAMILLE</Text></View>
        </View>
        <View style={styles.connectionHero}>
          <View style={styles.authHeroIcon}><CampusIcon name="school" size={31} color={C.blue}/></View>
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
  const language = useLanguage();
  return <AuthLayout eyebrow="CONFIGURATION DE L’ÉTABLISSEMENT" title="Connectez votre école" description="Saisissez l’adresse de votre établissement pour accéder à votre espace CampusFlow.">
    <Text style={styles.label}>Adresse de l’application</Text>
    <TextInput accessibilityLabel={t(language,'Adresse de l’application')} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://votre-ecole.example" placeholderTextColor="#8A9993" value={draft} onChangeText={setDraft} style={styles.input} returnKeyType="go" onSubmitEditing={save} />
    <Text style={styles.help}>Utilisez l’adresse HTTPS publique de votre école. Sur un téléphone, « localhost » ne désigne pas votre ordinateur.</Text>
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    <TouchableOpacity accessibilityRole="button" onPress={save} style={styles.primaryButton}><Text style={styles.primaryText}>Continuer</Text></TouchableOpacity>
    <View style={styles.privacyNote}><CampusIcon name="shield" size={19} color={C.green}/><Text style={styles.privacyText}>Votre mot de passe n’est pas enregistré. Le jeton de session est conservé dans le stockage sécurisé de l’appareil.</Text></View>
    {back ? <TouchableOpacity accessibilityRole="button" onPress={back} style={styles.secondaryButton}><Text style={styles.secondaryText}>Retour</Text></TouchableOpacity> : null}
    {forget ? <TouchableOpacity accessibilityRole="button" onPress={forget} style={styles.secondaryButton}><Text style={styles.dangerText}>Dissocier cette école</Text></TouchableOpacity> : null}
  </AuthLayout>;
}

export function LoginScreen({ username, setUsername, password, setPassword, error, busy, login }: { username: string; setUsername: (value: string) => void; password: string; setPassword: (value: string) => void; error: string; busy: boolean; login: () => void }) {
  const language = useLanguage();
  const [passwordVisible, setPasswordVisible] = React.useState(false);
  return <KeyboardAvoidingView style={styles.loginViewport} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.loginRoot} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <View style={styles.loginBody}>
        <View style={styles.loginBrand}>
          <Image source={require('../../assets/campusflow-wordmark.png')} style={styles.loginBrandImage} resizeMode='contain' accessibilityLabel='CampusFlow' />
          <Text style={styles.loginBrandSub}>{t(language, 'ESPACE PARENTS & ÉLÈVES')}</Text>
        </View>
        <View style={styles.loginWelcome}>
          <Text style={styles.loginWelcomeTitle}>{t(language, 'Bienvenue 👋')}</Text>
          <Text style={styles.loginWelcomeText}>{t(language, 'Accédez à votre espace scolaire')}</Text>
        </View>
        <View style={styles.loginForm}>
          <Text style={styles.label}>{t(language, 'Identifiant')}</Text>
          <View style={styles.loginField}>
            <CampusIcon name="profile" size={19} color={C.muted}/>
            <TextInput accessibilityLabel={t(language,'Identifiant')} autoCapitalize="none" autoCorrect={false} autoComplete="username" textContentType="username" value={username} onChangeText={setUsername} style={styles.authFieldInput} placeholder={t(language,'Identifiant (e-mail ou CIN)')} placeholderTextColor="#8A97A8" returnKeyType="next" />
          </View>
          <Text style={styles.label}>{t(language, 'Mot de passe')}</Text>
          <View style={styles.loginField}>
            <CampusIcon name="lock" size={19} color={C.muted}/>
            <TextInput accessibilityLabel={t(language,'Mot de passe')} autoCapitalize="none" autoCorrect={false} secureTextEntry={!passwordVisible} autoComplete="current-password" textContentType="password" value={password} onChangeText={setPassword} style={styles.authFieldInput} placeholder={t(language,'Votre mot de passe')} placeholderTextColor="#8A97A8" returnKeyType="go" onSubmitEditing={login} />
            <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language,passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe')} onPress={() => setPasswordVisible(value => !value)} style={styles.loginPasswordToggle}><CampusIcon name={passwordVisible ? 'eyeOff' : 'eye'} size={20} color={C.muted}/></TouchableOpacity>
          </View>
          {error ? <View style={styles.authErrorBox}><Text accessibilityRole="alert" style={styles.error}>{error}</Text></View> : null}
          <TouchableOpacity accessibilityRole="button" disabled={busy || !username.trim() || !password} onPress={login} style={[styles.loginButton, (busy || !username.trim() || !password) && styles.disabledButton]}>{busy ? <ActivityIndicator color={C.white} /> : <Text style={styles.loginButtonText}>{t(language, 'Se connecter')}</Text>}</TouchableOpacity>
          <View style={styles.loginSecureNote}><CampusIcon name="shield" size={17} color="#258A6F"/><Text style={styles.loginSecureText}>{t(language, 'Vos accès sont transmis de façon sécurisée.')}</Text></View>
        </View>
        <SchoolIllustration />
      </View>
    </ScrollView>
  </KeyboardAvoidingView>;
}

function SchoolIllustration() {
  const language = useLanguage();
  return <View accessible={false} style={styles.loginIllustration}>
    <View style={styles.loginSky}><View style={[styles.loginCloud, styles.loginCloudLeft]}/><View style={[styles.loginCloud, styles.loginCloudRight]}/><View style={styles.loginSun}/></View>
    <View style={styles.loginSchoolFront}>
      <View style={styles.loginSchoolRoof}/>
      <View style={styles.loginSchoolSign}><Text style={styles.loginSchoolSignText}>{t(language, 'ÉCOLE')}</Text></View>
      <View style={styles.loginSchoolDoor}/>
      <View style={[styles.loginSchoolWindow, styles.loginSchoolWindowLeft]}/><View style={[styles.loginSchoolWindow, styles.loginSchoolWindowRight]}/>
      <View style={styles.loginSchoolBase}/>
    </View>
    <View style={[styles.loginTree, styles.loginTreeLeft]}><View style={styles.loginTreeTop}/><View style={styles.loginTreeTrunk}/></View>
    <View style={[styles.loginTree, styles.loginTreeRight]}><View style={styles.loginTreeTop}/><View style={styles.loginTreeTrunk}/></View>
    <View style={styles.loginGround}/>
  </View>;
}
