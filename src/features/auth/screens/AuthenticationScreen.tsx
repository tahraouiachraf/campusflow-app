
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Animated, Easing, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import { Text, useLanguage, t } from '@/i18n';
import { C, controlHeights, fontFamilyForWeight, getLoginPalette, getThemeColors, isDarkModeActive, radii, spacing, styles, typography } from '@/theme';
import { CampusIcon } from '@/components/CampusIcon';
import { AnimatedLoginWaveBackground } from '@/components/AnimatedLoginWaveBackground';
import { getConfiguredLegalUrl, getValidLegalUrl } from '@/config/legalLinks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppFooter } from '@/components/AppFooter';
import { AppButton, AppIconButton, AppInput } from '@/shared/components';
import { useReducedMotion } from '@/shared/hooks/useMotionPreferences';
import { validateCredentials } from '../authenticationRules';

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
  darkMode: boolean;
  privacyPolicyUrl?: string;
  termsOfUseUrl?: string;
  supportUrl?: string;
  secureTransport?: boolean;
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
                color={getThemeColors(isDarkModeActive()).primary}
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
  const themeColors = getThemeColors(isDarkModeActive());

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
        placeholderTextColor={themeColors.placeholder}
        value={draft}
        onChangeText={setDraft}
        style={[styles.input, { fontFamily: fontFamilyForWeight(typography.weight.regular, language) }]}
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
        <CampusIcon name="shield" size={19} color={themeColors.success} />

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
  darkMode,
  privacyPolicyUrl,
  supportUrl,
  secureTransport = false,
}: LoginScreenProps) {
  const language = useLanguage();
  const { width, height } = useWindowDimensions();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSubscription = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);
  const brandBottomMargin = keyboardVisible
    ? 16
    : height < 640
      ? 20
      : Math.min(36, 24 + (height - 720) * 0.045);
  const insets = useSafeAreaInsets();
  const compact = width < 375;
  const short = height < 820;
  const inputScale = Math.max(0.9, Math.min(1.08, width / 390));
  const palette = getLoginPalette(darkMode);
  const privacyUrl = getValidLegalUrl(privacyPolicyUrl) ?? getConfiguredLegalUrl('privacyPolicy');
  const validSupportUrl = getValidLegalUrl(supportUrl) ?? getConfiguredLegalUrl('support');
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
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<'username' | 'password' | null>(null);
  const [touchedFields, setTouchedFields] = useState({ username: false, password: false });
  const reduceMotion = useReducedMotion();
  const credentialErrors = validateCredentials(username, password);
  const disabled = busy || Boolean(credentialErrors.username || credentialErrors.password);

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

  const handleLogin = () => {
    setTouchedFields({ username: true, password: true });
    if (!disabled) login();
  };

  return <View style={[loginStyles.viewport, { backgroundColor: palette.background[0] }]}>
    <AnimatedLoginWaveBackground darkMode={darkMode} />
    <KeyboardAvoidingView style={loginStyles.viewport} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[loginStyles.scroll, { paddingHorizontal: compact ? 16 : 22, paddingTop: Math.max(insets.top + (short ? 4 : 10), short ? 10 : 24), paddingBottom: Math.max(insets.bottom, 10) }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never">
        <View style={[loginStyles.body, keyboardVisible && loginStyles.bodyKeyboard]}>
          <Animated.View style={[loginStyles.brand, { marginBottom: brandBottomMargin }, { opacity: brandProgress, transform: [{ translateY: brandProgress.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }, { scale: brandProgress.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}>
            <Image source={require('../../../../assets/campusflow-icon.png')} style={[loginStyles.brandIcon, { width: compact ? 64 : 72, height: compact ? 64 : 72, borderRadius: compact ? 19 : 21 }]} resizeMode="contain" accessibilityLabel="CampusFlow" />
            <Text style={[loginStyles.brandName, { color: palette.title, fontSize: compact ? 29 : 32 }]}>Campus<Text style={{ color: palette.flow, fontWeight: '700' }}>Flow</Text></Text>
            <View style={loginStyles.brandSubRow}>
              <View style={[loginStyles.brandRule, { backgroundColor: palette.primary }]} />
              <Text style={[loginStyles.brandSub, { color: palette.secondary }]}>{language === 'fr' ? 'ESPACE SCOLAIRE' : language === 'ar' ? 'المساحة المدرسية' : 'SCHOOL SPACE'}</Text>
              <View style={[loginStyles.brandRule, { backgroundColor: palette.primary }]} />
            </View>
          </Animated.View>

          <Animated.View style={{ opacity: formProgress, transform: [{ translateY: formProgress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
            <View style={loginStyles.welcome}>
              <Text accessibilityRole="header" style={[loginStyles.welcomeTitle, { color: palette.title }]}>{t(language, 'Bon retour !')}</Text>
              <Text style={[loginStyles.welcomeText, { color: palette.secondary }]}>{t(language, 'Connectez-vous à votre espace scolaire')}</Text>
            </View>

            <View style={[loginStyles.form, { backgroundColor: palette.card, borderColor: palette.cardBorder, shadowColor: palette.shadow, padding: compact ? 18 : 20 }]}>
              {!!error && <View style={[loginStyles.errorBox, { borderColor: palette.errorBorder, backgroundColor: palette.errorBackground }]}>
                <View style={[loginStyles.errorIcon, { backgroundColor: palette.errorIconBackground }]}><Text style={[loginStyles.errorIconText, { color: palette.errorIconText }]}>!</Text></View>
                <Text accessibilityRole="alert" style={[loginStyles.errorText, { color: palette.error }]}>{t(language, error)}</Text>
              </View>}
              <AppInput
                label={t(language, 'Identifiant')}
                value={username}
                onChangeText={value => { setUsername(value); if (value.trim()) setTouchedFields(current => ({ ...current, username: false })); }}
                placeholder={t(language, 'Identifiant (e-mail ou CIN)')}
                leftAccessory={<CampusIcon name="profile" size={20} color={focusedField === 'username' ? palette.primary : palette.secondary} />}
                darkMode={darkMode}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                keyboardType="default"
                returnKeyType="next"
                onFocus={() => setFocusedField('username')}
                onBlur={() => { setFocusedField(null); setTouchedFields(current => ({ ...current, username: true })); }}
                onSubmitEditing={() => passwordRef.current?.focus()}
                focused={focusedField === 'username'}
                error={touchedFields.username ? t(language, credentialErrors.username ?? '') || undefined : undefined}
                style={loginStyles.sharedInput}
                fieldStyle={[loginStyles.sharedField, { backgroundColor: focusedField === 'username' ? palette.focusField : palette.field }]}
                labelStyle={[loginStyles.sharedLabel, { color: focusedField === 'username' ? palette.primary : palette.title }]}
                inputStyle={{ fontSize: 15 * inputScale }}
              />

              <AppInput
                inputRef={passwordRef}
                label={t(language, 'Mot de passe')}
                value={password}
                onChangeText={value => { setPassword(value); if (value) setTouchedFields(current => ({ ...current, password: false })); }}
                placeholder={t(language, 'Votre mot de passe')}
                leftAccessory={<CampusIcon name="lock" size={20} color={focusedField === 'password' ? palette.primary : palette.secondary} />}
                darkMode={darkMode}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry={!passwordVisible}
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onFocus={() => setFocusedField('password')}
                onBlur={() => { setFocusedField(null); setTouchedFields(current => ({ ...current, password: true })); }}
                onSubmitEditing={handleLogin}
                focused={focusedField === 'password'}
                error={touchedFields.password ? t(language, credentialErrors.password ?? '') || undefined : undefined}
                style={loginStyles.sharedInput}
                fieldStyle={[loginStyles.sharedField, { backgroundColor: focusedField === 'password' ? palette.focusField : palette.field }]}
                labelStyle={[loginStyles.sharedLabel, { color: focusedField === 'password' ? palette.primary : palette.title }]}
                inputStyle={{ fontSize: 15 * inputScale }}
                rightAccessory={<AppIconButton
                  icon={passwordVisible ? 'eyeOff' : 'eye'}
                  label={t(language, passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe')}
                  onPress={() => {
                    setPasswordVisible(value => !value);
                    requestAnimationFrame(() => passwordRef.current?.focus());
                  }}
                  variant="ghost"
                  darkMode={darkMode}
                  color={palette.secondary}
                  reduceMotion={reduceMotion}
                />}
              />

              <AppButton
                label={t(language, 'Se connecter')}
                onPress={handleLogin}
                variant="primary"
                fullWidth
                disabled={disabled}
                loading={busy}
                reduceMotion={reduceMotion}
                darkMode={darkMode}
                rightIcon="next"
                gradientColors={disabled && !busy ? palette.buttonDisabled : palette.button}
                accessibilityLabel={t(language, 'Se connecter')}
                accessibilityHint={t(language, 'Connectez-vous à votre espace scolaire')}
                style={loginStyles.sharedButton}
              />

              {secureTransport && <View style={loginStyles.secureNote}>
                <CampusIcon name="shield" size={18} color={palette.secure} />
                <Text style={[loginStyles.secureText, { color: palette.secondary }]}>{t(language, 'Vos accès sont transmis de façon sécurisée.')}</Text>
              </View>}
            </View>

            <AppFooter variant="authentication" darkMode={darkMode} privacyPolicyUrl={privacyUrl} onOpenPrivacy={url => { void openLegal(url); }} />
            {!!validSupportUrl && <Pressable accessibilityRole="link" style={loginStyles.helpLink} onPress={() => void openLegal(validSupportUrl)}><Text style={[loginStyles.linkText, { color: palette.primary }]}>{t(language, 'Besoin d’aide ?')}</Text></Pressable>}
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </View>;
}

const loginStyles = StyleSheet.create({
  viewport: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 10 },
  body: { width: '100%', maxWidth: 440, alignSelf: 'center', flexGrow: 1, justifyContent: 'center', paddingBottom: 4 },
  bodyKeyboard: { justifyContent: 'flex-start' },
  brand: { alignItems: 'center', gap: 4 },
  brandIcon: { width: 72, height: 72, borderRadius: 21, marginBottom: 4 },
  brandName: { fontSize: 32, lineHeight: 39, fontWeight: '700', letterSpacing: -1 },
  brandSubRow: { marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  brandRule: { width: 18, height: 1, opacity: 0.55 },
  brandSub: { fontSize: 10, lineHeight: 16, fontWeight: '600', letterSpacing: 2.2 },
  welcome: { alignItems: 'center', marginBottom: 18, paddingHorizontal: 4 },
  welcomeTitle: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.5, textAlign: 'center' },
  welcomeText: { fontSize: 15, lineHeight: 22, marginTop: 6, textAlign: 'center' },
  form: { width: '100%', maxWidth: 500, alignSelf: 'center', padding: 20, borderRadius: 20, borderWidth: 1, shadowOpacity: 0.04, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  fieldGroup: { marginBottom: 14, gap: 8 },
  sharedInput: { marginBottom: spacing.md },
  sharedField: { minHeight: controlHeights.inputComfortable, borderRadius: radii.md, paddingHorizontal: spacing.md },
  sharedLabel: { fontSize: typography.size.body, lineHeight: typography.lineHeight.body, fontWeight: typography.weight.semibold },
  sharedButton: { minHeight: controlHeights.button, borderRadius: radii.button, marginTop: 2 },
  fieldLabel: { fontSize: 14, fontWeight: '600' },
  field: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1 },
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
  linkText: { fontSize: 13, fontWeight: '500', textAlign: 'center' },
});




