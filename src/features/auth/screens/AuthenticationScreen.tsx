
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Alert, Linking, Text as NativeText, Animated, Easing, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import { Text, useLanguage, t } from '@/i18n';
import { C, getLoginPalette, styles } from '@/theme';
import { CampusIcon } from '@/components/CampusIcon';
import { AnimatedLoginWaveBackground } from '@/components/AnimatedLoginWaveBackground';
import { getConfiguredLegalUrl, getValidLegalUrl } from '@/config/legalLinks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/* =========================================================
   TYPES
========================================================= */

type AuthLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

type SettingsScreenProps = {
  draft: string;
  setDraft: (value: string) => void;
  error: string;
  save: () => void;
  forget?: () => void;
  back?: () => void;
};

type LoginScreenProps = {
  username: string;
  setUsername: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  error: string;
  busy: boolean;
  login: () => void;
  darkMode?: boolean;
  privacyPolicyUrl?: string;
  termsOfUseUrl?: string;
  supportUrl?: string;
};

/* =========================================================
   AUTHENTICATION LAYOUT
========================================================= */

function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.authRoot}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.authCard}>
          <View style={styles.authBrandRow}>
            <Image
              source={require('../../../../assets/campusflow-icon.png')}
              style={styles.authAccentImage}
              resizeMode="contain"
              accessibilityLabel="CampusFlow"
            />

            <View>
              <Text style={styles.authBrandText}>
                CampusFlow
              </Text>

              <Text style={styles.authBrandSub}>
                ESPACE FAMILLE
              </Text>
            </View>
          </View>

          <View style={styles.connectionHero}>
            <View style={styles.authHeroIcon}>
              <CampusIcon
                name="school"
                size={31}
                color={C.blue}
              />
            </View>

            <Text style={styles.eyebrow}>{eyebrow}</Text>
            <Text style={styles.authHeading}>{title}</Text>

            <Text style={styles.authDescription}>
              {description}
            </Text>
          </View>

          {children}
        </View>

        <Text style={styles.authFooter}>
          Un espace simple et sécurisé pour votre établissement.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* =========================================================
   SETTINGS SCREEN
========================================================= */

export function SettingsScreen({
  draft,
  setDraft,
  error,
  save,
  forget,
  back,
}: SettingsScreenProps) {
  const language = useLanguage();

  return (
    <AuthLayout
      eyebrow="CONFIGURATION DE L’ÉTABLISSEMENT"
      title="Connectez votre école"
      description="Saisissez l’adresse de votre établissement pour accéder à votre espace CampusFlow."
    >
      <Text style={styles.label}>
        Adresse de l’application
      </Text>

      <TextInput
        accessibilityLabel={t(language, 'Adresse de l’application')}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        placeholder="https://votre-ecole.example"
        placeholderTextColor="#94A3B8"
        value={draft}
        onChangeText={setDraft}
        style={styles.input}
        returnKeyType="go"
        onSubmitEditing={save}
      />

      <Text style={styles.help}>
        Utilisez l’adresse HTTPS publique de votre école.
        Sur un téléphone, « localhost » ne désigne pas
        votre ordinateur.
      </Text>

      {!!error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}

      <TouchableOpacity
        accessibilityRole="button"
        onPress={save}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryText}>
          Continuer
        </Text>
      </TouchableOpacity>

      <View style={styles.privacyNote}>
        <CampusIcon name="shield" size={19} color="#16A34A" />

        <Text style={styles.privacyText}>
          Votre mot de passe n’est pas enregistré.
          Le jeton de session est conservé dans le
          stockage sécurisé de l’appareil.
        </Text>
      </View>

      {back && (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={back}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryText}>Retour</Text>
        </TouchableOpacity>
      )}

      {forget && (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={forget}
          style={styles.secondaryButton}
        >
          <Text style={styles.dangerText}>
            Dissocier cette école
          </Text>
        </TouchableOpacity>
      )}
    </AuthLayout>
  );
}

/* =========================================================
   LOGIN SCREEN
========================================================= */

export function LoginScreen({
  username,
  setUsername,
  password,
  setPassword,
  error,
  busy,
  login,
  darkMode = false,
  privacyPolicyUrl,
  termsOfUseUrl,
  supportUrl,
}: LoginScreenProps) {
  const language = useLanguage();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = width < 375;
  const short = height < 820;
  const inputScale = Math.max(0.9, Math.min(1.08, width / 390));
  const palette = getLoginPalette(darkMode);
  const fr = language === 'fr';
  const privacyUrl = getValidLegalUrl(privacyPolicyUrl) ?? getConfiguredLegalUrl('privacyPolicy');
  const termsUrl = getValidLegalUrl(termsOfUseUrl) ?? getConfiguredLegalUrl('termsOfUse');
  const validSupportUrl = getValidLegalUrl(supportUrl) ?? getConfiguredLegalUrl('support');
  const legalLinks = [
    { label: fr ? 'Politique de confidentialité' : 'Privacy Policy', url: privacyUrl },
    { label: fr ? 'Conditions d’utilisation' : 'Terms of Use', url: termsUrl },
  ];
  const openLegal = async (url?: string) => {
    try {
      const validUrl = getValidLegalUrl(url);
      if (!validUrl) throw new Error('Missing HTTPS URL');
      await Linking.openURL(validUrl);
    } catch {
      Alert.alert(t(language, 'Lien indisponible'), t(language, 'Veuillez contacter votre établissement.'));
    }
  };
  const passwordRef = useRef<TextInput>(null);
  const brandProgress = useRef(new Animated.Value(0)).current;
  const formProgress = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const usernameFocus = useRef(new Animated.Value(0)).current;
  const passwordFocus = useRef(new Animated.Value(0)).current;
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<'username' | 'password' | null>(null);
  const [reduceMotion, setReduceMotion] = useState(true);
  const disabled = busy || !username.trim() || !password;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(enabled => { if (mounted) setReduceMotion(enabled); }).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      brandProgress.setValue(1);
      formProgress.setValue(1);
      return;
    }
    brandProgress.setValue(0);
    formProgress.setValue(0);
    const entrance = Animated.parallel([
      Animated.timing(brandProgress, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(formProgress, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [brandProgress, formProgress, reduceMotion]);

  useEffect(() => {
    Animated.timing(usernameFocus, { toValue: focusedField === 'username' ? 1 : 0, duration: reduceMotion ? 0 : 190, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    Animated.timing(passwordFocus, { toValue: focusedField === 'password' ? 1 : 0, duration: reduceMotion ? 0 : 190, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [focusedField, passwordFocus, usernameFocus, reduceMotion]);

  const handleLogin = () => { if (!disabled) login(); };
  const animateButton = (value: number, duration: number) => Animated.timing(buttonScale, { toValue: value, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  const usernameFieldStyle = {
    borderColor: usernameFocus.interpolate({ inputRange: [0, 1], outputRange: [palette.border, palette.primary] }),
    backgroundColor: usernameFocus.interpolate({ inputRange: [0, 1], outputRange: [palette.field, palette.focusField] }),
  };
  const passwordFieldStyle = {
    borderColor: passwordFocus.interpolate({ inputRange: [0, 1], outputRange: [palette.border, palette.primary] }),
    backgroundColor: passwordFocus.interpolate({ inputRange: [0, 1], outputRange: [palette.field, palette.focusField] }),
  };

  return <View style={[loginStyles.viewport, { backgroundColor: palette.background[0] }]}>
    <AnimatedLoginWaveBackground darkMode={darkMode} />
    <KeyboardAvoidingView style={loginStyles.viewport} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[loginStyles.scroll, { paddingHorizontal: compact ? 16 : 22, paddingTop: Math.max(insets.top + (short ? 4 : 10), short ? 10 : 24), paddingBottom: Math.max(insets.bottom, 10) }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never">
        <View style={loginStyles.body}>
          <Animated.View style={[loginStyles.brand, { marginBottom: short ? 18 : 24 }, { opacity: brandProgress, transform: [{ translateY: brandProgress.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }, { scale: brandProgress.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}>
            <Image source={require('../../../../assets/campusflow-icon.png')} style={[loginStyles.brandIcon, { width: compact ? 64 : 72, height: compact ? 64 : 72, borderRadius: compact ? 19 : 21 }]} resizeMode="contain" accessibilityLabel="CampusFlow" />
            <NativeText style={[loginStyles.brandName, { color: palette.title, fontSize: compact ? 29 : 32 }]}>Campus<NativeText style={{ color: palette.flow }}>Flow</NativeText></NativeText>
            <Text style={[loginStyles.brandSub, { color: palette.secondary }]}>{language === 'fr' ? 'ESPACE SCOLAIRE' : 'SCHOOL SPACE'}</Text>
          </Animated.View>

          <Animated.View style={{ opacity: formProgress, transform: [{ translateY: formProgress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
            <View style={loginStyles.welcome}>
              <NativeText accessibilityRole="header" style={[loginStyles.welcomeTitle, { color: palette.title }]}>{t(language, 'Bienvenue 👋')}</NativeText>
              <Text style={[loginStyles.welcomeText, { color: palette.secondary }]}>{t(language, 'Connectez-vous à votre espace scolaire')}</Text>
            </View>

            <View style={[loginStyles.form, { backgroundColor: palette.card, borderColor: palette.cardBorder, shadowColor: palette.shadow, padding: compact ? 18 : short ? 20 : 22 }]}>
              {!!error && <View style={[loginStyles.errorBox, { borderColor: darkMode ? '#70404B' : '#F1CED2', backgroundColor: darkMode ? '#30232D' : '#FFF5F5' }]}>
                <View style={[loginStyles.errorIcon, { backgroundColor: darkMode ? '#57313D' : '#FCE4E6' }]}><Text style={[loginStyles.errorIconText, { color: darkMode ? '#FFADB9' : '#B83B4B' }]}>!</Text></View>
                <Text accessibilityRole="alert" style={[loginStyles.errorText, { color: darkMode ? '#FFD0D6' : '#9D2F3D' }]}>{t(language, error)}</Text>
              </View>}
              <View style={loginStyles.fieldGroup}>
                <Text style={[loginStyles.fieldLabel, { color: palette.fieldLabel }]}>{t(language, 'Identifiant')}</Text>
                <Animated.View style={[loginStyles.field, usernameFieldStyle]}>
                  <CampusIcon name="profile" size={20} color={palette.primary} />
                  <TextInput accessibilityLabel={t(language, 'Identifiant')} autoCapitalize="none" autoCorrect={false} autoComplete="username" textContentType="username" value={username} onChangeText={setUsername} style={[loginStyles.input, { color: palette.inputText, fontSize: 15 * inputScale }]} placeholder={t(language, 'Identifiant (e-mail ou CIN)')} placeholderTextColor={palette.placeholder} returnKeyType="next" onFocus={() => setFocusedField('username')} onBlur={() => setFocusedField(null)} onSubmitEditing={() => passwordRef.current?.focus()} />
                </Animated.View>
              </View>

              <View style={loginStyles.fieldGroup}>
                <Text style={[loginStyles.fieldLabel, { color: palette.fieldLabel }]}>{t(language, 'Mot de passe')}</Text>
                <Animated.View style={[loginStyles.field, passwordFieldStyle]}>
                  <CampusIcon name="lock" size={20} color={palette.primary} />
                  <TextInput ref={passwordRef} accessibilityLabel={t(language, 'Mot de passe')} autoCapitalize="none" autoCorrect={false} secureTextEntry={!passwordVisible} autoComplete="current-password" textContentType="password" value={password} onChangeText={setPassword} style={[loginStyles.input, { color: palette.inputText, fontSize: 15 * inputScale }]} placeholder={t(language, 'Votre mot de passe')} placeholderTextColor={palette.placeholder} returnKeyType="go" onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField(null)} onSubmitEditing={handleLogin} />
                  <TouchableOpacity accessibilityRole="button" accessibilityLabel={t(language, passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe')} onPress={() => setPasswordVisible(value => !value)} activeOpacity={0.7} style={loginStyles.passwordToggle}>
                    <CampusIcon name={passwordVisible ? 'eyeOff' : 'eye'} size={21} color={palette.secondary} />
                  </TouchableOpacity>
                </Animated.View>
              </View>

              <Pressable accessibilityRole="button" accessibilityState={{ disabled, busy }} disabled={disabled} onPress={handleLogin} onPressIn={() => !reduceMotion && animateButton(0.98, 110)} onPressOut={() => !reduceMotion && animateButton(1, 190)}>
                <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                  <LinearGradient colors={disabled && !busy ? palette.buttonDisabled : palette.button} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={loginStyles.button}>
                    {busy ? <><ActivityIndicator size="small" color="#FFFFFF" /><Text style={loginStyles.buttonText}>{t(language, 'Se connecter')}</Text></> : <><Text style={loginStyles.buttonText}>{t(language, 'Se connecter')}</Text><View style={loginStyles.buttonArrow}><CampusIcon name="next" size={20} color="#FFFFFF" /></View></>}
                  </LinearGradient>
                </Animated.View>
              </Pressable>

              <View style={loginStyles.secureNote}>
                <CampusIcon name="shield" size={19} color={palette.secure} />
                <Text style={[loginStyles.secureText, { color: palette.secondary }]}>{t(language, 'Vos accès sont transmis de façon sécurisée.')}</Text>
              </View>
            </View>

            {!!validSupportUrl && <Pressable accessibilityRole="link" style={loginStyles.helpLink} onPress={() => void openLegal(validSupportUrl)}><NativeText style={[loginStyles.linkText, { color: palette.primary }]}>{t(language, 'Besoin d’aide ?')}</NativeText></Pressable>}


          </Animated.View>
        </View>
        <View style={loginStyles.footer}>
          <View style={loginStyles.links}>
            {legalLinks.map((link, index) => <React.Fragment key={link.label}>
              {index > 0 ? <NativeText accessibilityElementsHidden style={[loginStyles.linkSeparator, { color: palette.secondary }]}>|</NativeText> : null}
              {link.url
                ? <Pressable accessibilityRole="link" style={loginStyles.legalLink} onPress={() => void openLegal(link.url)}><NativeText style={[loginStyles.linkText, { color: palette.legalLink }]}>{link.label}</NativeText></Pressable>
                : <NativeText style={[loginStyles.linkText, loginStyles.legalText, { color: palette.legalLink }]}>{link.label}</NativeText>}
            </React.Fragment>)}
          </View>
          <NativeText style={[loginStyles.legalFooter, { color: palette.secondary }]}>{t(language, '© CampusFlow — Tous droits réservés.')}</NativeText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </View>;
}

const loginStyles = StyleSheet.create({
  viewport: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 10 },
  body: { width: '100%', maxWidth: 440, alignSelf: 'center', flexGrow: 0, paddingBottom: 4 },
  brand: { alignItems: 'center', gap: 4 },
  brandIcon: { width: 72, height: 72, borderRadius: 21, marginBottom: 4 },
  brandName: { fontSize: 32, lineHeight: 39, fontWeight: '700', letterSpacing: -1 },
  brandSub: { marginTop: 4, fontSize: 11, lineHeight: 16, fontWeight: '600', letterSpacing: 3 },
  welcome: { marginBottom: 18 },
  welcomeTitle: { fontSize: 29, lineHeight: 36, fontWeight: '700', letterSpacing: -0.6 },
  welcomeText: { fontSize: 15, lineHeight: 22, marginTop: 4 },
  form: { width: '100%', maxWidth: 500, alignSelf: 'center', padding: 22, borderRadius: 24, borderWidth: 1, shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 2 },
  fieldGroup: { marginBottom: 14, gap: 8 },
  fieldLabel: { fontSize: 14, fontWeight: '600' },
  field: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderRadius: 13, borderWidth: 1 },
  input: { flex: 1, minWidth: 0, minHeight: 52, paddingVertical: 10, paddingHorizontal: 0 },
  passwordToggle: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 12, borderWidth: 1, borderRadius: 12, marginBottom: 16 },
  errorIcon: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  errorIconText: { fontSize: 16, fontWeight: '700' },
  errorText: { flex: 1, fontSize: 13, fontWeight: '500' },
  button: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 42, borderRadius: 16, marginTop: 2 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  buttonArrow: { position: 'absolute', right: 14 },
  secureNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 16 },
  secureText: { flexShrink: 1, textAlign: 'center', fontSize: 12 },
  helpLink: { minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  footer: { width: '100%', maxWidth: 440, alignSelf: 'center', marginTop: 'auto', paddingTop: 8 },
  links: { minHeight: 42, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 10 },
  legalLink: { minHeight: 42, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
  legalText: { paddingHorizontal: 3 },
  linkSeparator: { fontSize: 12 },
  linkText: { fontSize: 13, fontWeight: '500', textAlign: 'center' },
  legalFooter: { textAlign: 'center', fontSize: 11, lineHeight: 16, marginTop: 12 },
});
