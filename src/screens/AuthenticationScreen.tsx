
import React, { useRef, useState } from 'react';

import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import Svg, {
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  Path,
  Rect,
  Circle,
  G,
  Text as SvgText,
} from 'react-native-svg';

import { Text, useLanguage, t } from '../i18n';
import { brandGradient, C, styles } from '../theme';
import { CampusIcon } from '../components/CampusIcon';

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
              source={require('../../assets/campusflow-icon.png')}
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
}: LoginScreenProps) {
  const language = useLanguage();
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const inputScale = Math.max(0.9, Math.min(1.08, width / 390));

  const passwordRef = useRef<TextInput>(null);

  const [passwordVisible, setPasswordVisible] = useState(false);

  const [focusedField, setFocusedField] = useState<
    'username' | 'password' | null
  >(null);

  const disabled =
    busy || !username.trim() || !password;

  const handleLogin = () => {
    if (!disabled) {
      login();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.loginViewport}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={darkMode ? ['#0B1422', '#111C2B', '#14233A'] : ['#EAF3FF', '#F5F9FE', '#EDF5FF']}
        locations={[0, 0.5, 1]}
        style={styles.loginViewport}
      >
        <ScrollView
          contentContainerStyle={styles.loginRoot}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
        >
          {/* TOP DECORATIVE WAVES */}

          <LoginTopWaves darkMode={darkMode} />

          <View style={styles.loginBody}>

            {/* CAMPUSFLOW BRAND */}

            <View style={styles.loginBrand}>
              {darkMode ? <View style={styles.loginDarkBrand}>
                <Image source={require('../../assets/campusflow-icon.png')} style={styles.loginDarkBrandIcon} resizeMode="contain" accessibilityLabel="CampusFlow" />
                <Text style={styles.loginDarkBrandText}><Text style={[styles.loginDarkBrandCampus, { color: '#FFFFFF' }]}>Campus</Text><Text style={[styles.loginDarkBrandFlow, { color: '#1688EB' }]}>Flow</Text></Text>
              </View> : <Image
                source={require('../../assets/campusflow-wordmark.png')}
                style={styles.loginBrandImage}
                resizeMode="contain"
                accessibilityLabel="CampusFlow"
              />}

              {/* <Text style={styles.loginBrandSub}>
                {t(language, 'ESPACE FAMILLE')}
              </Text> */}
            </View>

            {/* WELCOME */}

            <View style={styles.loginWelcome}>
              <Text style={styles.loginWelcomeTitle}>
                {t(language, 'Bienvenue 👋')}
              </Text>

              <Text style={styles.loginWelcomeText}>
                {t(language, 'Accédez à votre espace scolaire')}
              </Text>
            </View>

            {/* LOGIN FORM */}

            <View style={styles.loginForm}>

              {/* USERNAME */}

              <View style={styles.loginFieldGroup}>
                <View style={styles.loginLabelRow}>
                  <CampusIcon
                    name="profile"
                    size={22}
                    color={C.blue}
                  />

                  <Text style={styles.loginFieldLabel}>
                    {t(language, 'Identifiant')}
                  </Text>
                </View>

                <View
                  style={[
                    styles.loginField,
                    focusedField === 'username' &&
                      styles.loginFieldFocused,
                  ]}
                >
                  <TextInput
                    accessibilityLabel={t(language, 'Identifiant')}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username"
                    textContentType="username"
                    value={username}
                    onChangeText={setUsername}
                    style={[styles.loginInput, { fontSize: 15 * inputScale, minHeight: compact ? 46 : 50 }]}
                    placeholder={t(
                      language,
                      'Identifiant (e-mail ou CIN)',
                    )}
                    placeholderTextColor="#8493A8"
                    returnKeyType="next"
                    onFocus={() => setFocusedField('username')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={() =>
                      passwordRef.current?.focus()
                    }
                  />
                </View>
              </View>

              {/* PASSWORD */}

              <View style={styles.loginFieldGroup}>
                <View style={styles.loginLabelRow}>
                  <CampusIcon
                    name="lock"
                    size={22}
                    color={C.blue}
                  />

                  <Text style={styles.loginFieldLabel}>
                    {t(language, 'Mot de passe')}
                  </Text>
                </View>

                <View
                  style={[
                    styles.loginField,
                    focusedField === 'password' &&
                      styles.loginFieldFocused,
                  ]}
                >
                  <TextInput
                    ref={passwordRef}
                    accessibilityLabel={t(language, 'Mot de passe')}
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={!passwordVisible}
                    autoComplete="current-password"
                    textContentType="password"
                    value={password}
                    onChangeText={setPassword}
                    style={[styles.loginInput, { fontSize: 15 * inputScale, minHeight: compact ? 46 : 50 }]}
                    placeholder={t(language, 'Votre mot de passe')}
                    placeholderTextColor="#8493A8"
                    returnKeyType="go"
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={handleLogin}
                  />

                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={t(
                      language,
                      passwordVisible
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe',
                    )}
                    onPress={() =>
                      setPasswordVisible(value => !value)
                    }
                    activeOpacity={0.7}
                    style={styles.loginPasswordToggle}
                  >
                    <CampusIcon
                      name={passwordVisible ? 'eyeOff' : 'eye'}
                      size={22}
                      color="#526783"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* ERROR MESSAGE */}

              {!!error && (
                <View style={styles.authErrorBox}>
                  <Text
                    accessibilityRole="alert"
                    style={styles.error}
                  >
                    {error}
                  </Text>
                </View>
              )}

              {/* LOGIN BUTTON */}

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ disabled, busy }}
                disabled={disabled}
                onPress={handleLogin}
                activeOpacity={0.85}
                style={[styles.loginButton, { minHeight: compact ? 58 : 64 }]}
              >
                <LinearGradient
                  colors={
                    disabled && !busy
                      ? ['#91B9EA', '#7DA5DC']
                    : brandGradient
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={[styles.loginButtonGradient, { minHeight: compact ? 58 : 64 }]}
                >
                  {busy ? (
                    <ActivityIndicator
                      size="small"
                      color={C.white}
                    />
                  ) : (
                    <>
                      <LoginArrowIcon />

                      <Text style={styles.loginButtonText}>
                        {t(language, 'Se connecter')}
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* SECURITY MESSAGE */}

              <View style={styles.loginSecureNote}>
                <CampusIcon
                  name="shield"
                  size={19}
                  color="#16A34A"
                />

                <Text style={styles.loginSecureText}>
                  {t(
                    language,
                    'Vos accès sont transmis de façon sécurisée.',
                  )}
                </Text>
              </View>
            </View>

            {/* SCHOOL ILLUSTRATION */}

            <View style={darkMode ? styles.loginIllustrationDark : undefined}><SchoolIllustration /></View>
          </View>

          {/* BOTTOM DECORATIVE WAVES */}

          <LoginBottomWaves darkMode={darkMode} />
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

/* =========================================================
   LOGIN ICON
========================================================= */

function LoginArrowIcon() {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      accessible={false}
    >
      <Path
        d="M10 4H18C19.1 4 20 4.9 20 6V18C20 19.1 19.1 20 18 20H10"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M3 12H15M10 7L15 12L10 17"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/* =========================================================
   TOP WAVES
========================================================= */

function LoginTopWaves({ darkMode = false }: { darkMode?: boolean }) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={styles.loginTopWaves}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
      >
        <Defs>
          <SvgGradient
            id="topBlue"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <Stop offset="0%" stopColor="#0098F5" />
            <Stop offset="55%" stopColor="#0875DD" />
            <Stop offset="100%" stopColor="#0043C8" />
          </SvgGradient>

          <SvgGradient
            id="topLight"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <Stop offset="0%" stopColor={darkMode ? '#172B48' : '#DCEEFF'} />
            <Stop offset="100%" stopColor={darkMode ? '#24446C' : '#86BDF4'} />
          </SvgGradient>
        </Defs>

        <Path
          d="M0 0H400V55C320 115 255 64 185 53C100 35 45 72 0 120Z"
          fill="url(#topLight)"
        />

        <Path
          d="M0 0H400V30C305 18 290 65 205 49C120 34 85 5 0 79Z"
          fill="url(#topBlue)"
        />
      </Svg>
    </View>
  );
}

/* =========================================================
   BOTTOM WAVES
========================================================= */

function LoginBottomWaves({ darkMode = false }: { darkMode?: boolean }) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={styles.loginBottomWaves}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <SvgGradient
            id="bottomBlue"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <Stop offset="0%" stopColor={darkMode ? '#172B48' : '#DCEEFF'} />
            <Stop offset="50%" stopColor={darkMode ? '#24446C' : '#80B9F3'} />
            <Stop offset="100%" stopColor="#0878E7" />
          </SvgGradient>
        </Defs>

        <Path
          d="M0 100C75 20 120 40 185 60C265 84 320 -12 400 18V100Z"
          fill={darkMode ? '#14233A' : '#C4DFFB'}
        />

        <Path
          d="M0 100C95 42 145 50 215 65C285 80 340 12 400 34V100Z"
          fill="url(#bottomBlue)"
        />
      </Svg>
    </View>
  );
}

/* =========================================================
   PROFESSIONAL SCHOOL ILLUSTRATION
========================================================= */

function SchoolIllustration() {
  const language = useLanguage();

  return (
    <View
      accessible={false}
      style={styles.loginIllustration}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 190"
        preserveAspectRatio="xMidYMid meet"
      >
        <Defs>
          <SvgGradient
            id="schoolSky"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor="#E7F3FF" />
            <Stop offset="100%" stopColor="#D5E8FC" />
          </SvgGradient>

          <SvgGradient
            id="schoolRoof"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor="#65A7F5" />
            <Stop offset="100%" stopColor="#2468CD" />
          </SvgGradient>

          <SvgGradient
            id="schoolDoor"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor="#A5D0FF" />
            <Stop offset="100%" stopColor="#69A9F4" />
          </SvgGradient>

          <SvgGradient
            id="schoolTree"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <Stop offset="0%" stopColor="#A0D991" />
            <Stop offset="100%" stopColor="#6EBB65" />
          </SvgGradient>
        </Defs>

        {/* SOFT SKY BACKGROUND */}

        <Path
          d="M15 155C-10 103 28 42 78 25C130 5 150 54 191 40C230 28 265 -5 308 28C350 60 370 116 340 163Z"
          fill="url(#schoolSky)"
        />

        {/* CLOUDS */}

        <G fill="#FFFFFF" opacity={0.85}>
          <Rect x={65} y={47} width={56} height={10} rx={5} />
          <Circle cx={88} cy={45} r={10} />
          <Circle cx={102} cy={48} r={7} />

          <Rect x={258} y={51} width={57} height={11} rx={6} />
          <Circle cx={278} cy={48} r={12} />
          <Circle cx={295} cy={51} r={8} />
        </G>

        {/* SCHOOL FLAG */}

        <Path
          d="M180 23V54"
          stroke="#285EA6"
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        <Path
          d="M181 24C190 20 194 30 204 26L198 34L204 39C193 42 189 33 181 38Z"
          fill="#438CE7"
        />

        {/* SCHOOL SIDE BUILDINGS */}

        <Rect
          x={76}
          y={98}
          width={208}
          height={72}
          rx={2}
          fill="#F8FCFF"
          stroke="#C7DDF6"
          strokeWidth={1.5}
        />

        <Rect
          x={71}
          y={94}
          width={218}
          height={7}
          rx={2}
          fill="#4D91E9"
        />

        {/* MAIN SCHOOL BUILDING */}

        <Rect
          x={118}
          y={77}
          width={124}
          height={94}
          rx={2}
          fill="#FFFFFF"
        />

        {/* ROOF */}

        <Path
          d="M106 80L180 43L254 80Z"
          fill="url(#schoolRoof)"
        />

        <Path
          d="M180 43L254 80H180Z"
          fill="#286ED0"
          opacity={0.3}
        />

        <Rect
          x={105}
          y={78}
          width={150}
          height={4}
          rx={2}
          fill="#3B82DE"
        />

        {/* SCHOOL SIGN */}

        <Rect
          x={137}
          y={87}
          width={86}
          height={22}
          rx={5}
          fill="#FFF0C4"
        />

        <SvgText
          x={180}
          y={102}
          fontSize={12}
          fontWeight="bold"
          fill="#123761"
          textAnchor="middle"
        >
          {t(language, 'ÉCOLE')}
        </SvgText>

        {/* WINDOWS */}

        {[88, 132, 211, 255].map((x, index) => (
          <G key={index}>
            <Rect
              x={x}
              y={119}
              width={19}
              height={30}
              rx={1}
              fill="#8EC2FA"
            />

            <Path
              d={`M${x} 134H${x + 19}`}
              stroke="#FFFFFF"
              strokeWidth={3}
            />

            <Path
              d={`M${x + 2} 121L${x + 16} 121L${x + 2} 135Z`}
              fill="#FFFFFF"
              opacity={0.17}
            />
          </G>
        ))}

        {/* MAIN DOOR */}

        <Path
          d="M163 170V143C163 119 197 119 197 143V170Z"
          fill="url(#schoolDoor)"
        />

        <Path
          d="M180 143V170"
          stroke="#69A4E8"
          strokeWidth={1.5}
        />

        <Circle
          cx={185}
          cy={154}
          r={1.5}
          fill="#FFFFFF"
        />

        {/* FOUNDATION */}

        <Rect
          x={71}
          y={168}
          width={218}
          height={5}
          rx={2}
          fill="#7FADE1"
        />

        {/* LEFT TREE */}

        <G>
          <Rect
            x={44}
            y={130}
            width={6}
            height={43}
            rx={2}
            fill="#AC8256"
          />

          <Circle cx={47} cy={111} r={21} fill="url(#schoolTree)" />
          <Circle cx={33} cy={123} r={15} fill="#91D084" />
          <Circle cx={59} cy={125} r={17} fill="#7BC66F" />

          <Path
            d="M47 151V117M47 138L36 126M47 138L58 126"
            stroke="#64A957"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </G>

        {/* RIGHT TREE */}

        <G>
          <Rect
            x={310}
            y={130}
            width={6}
            height={43}
            rx={2}
            fill="#AC8256"
          />

          <Circle cx={313} cy={108} r={22} fill="url(#schoolTree)" />
          <Circle cx={299} cy={121} r={16} fill="#91D084" />
          <Circle cx={325} cy={123} r={18} fill="#7BC66F" />

          <Path
            d="M313 151V116M313 137L302 125M313 137L324 125"
            stroke="#64A957"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </G>

        {/* GROUND */}

        <Rect
          x={12}
          y={170}
          width={336}
          height={16}
          rx={8}
          fill="#9AD78D"
        />

        {/* SMALL BUSHES */}

        <G fill="#76C16C">
          <Circle cx={70} cy={170} r={8} />
          <Circle cx={82} cy={167} r={10} />
          <Circle cx={94} cy={171} r={7} />

          <Circle cx={267} cy={170} r={8} />
          <Circle cx={279} cy={166} r={11} />
          <Circle cx={291} cy={170} r={8} />
        </G>
      </Svg>
    </View>
  );
}
