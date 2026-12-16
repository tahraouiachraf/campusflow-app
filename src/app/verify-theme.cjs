const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = relative => fs.readFileSync(path.join(__dirname, relative), 'utf8');
const app = read('MobileApp.tsx');
const auth = read('../features/auth/screens/AuthenticationScreen.tsx');
const onboarding = read('../features/onboarding/screens/OnboardingScreen.tsx');
const homeScreen = read('../features/home/screens/HomeScreen.tsx');
const studentScreen = read('../features/students/screens/StudentsScreen.tsx');
const schoolScreen = read('../features/school/screens/SchoolScreen.tsx');
const profileScreen = read('../features/profile/screens/ProfileScreen.tsx');
const header = read('../components/AppHeader.tsx');
const navigation = read('../components/BottomNavigation.tsx');
const schoolProfileState = read('../components/SchoolProfileState.tsx');
const footer = read('../components/AppFooter.tsx');
const brandBackground = read('../components/AnimatedBrandBackground.tsx');
const loginWave = read('../components/AnimatedLoginWaveBackground.tsx');
const icon = read('../components/CampusIcon.tsx');
const tokens = read('../theme/tokens.ts');
const theme = read('../theme.ts');
const primitives = read('../shared/components/AppPrimitives.tsx');

assert.match(tokens, /primary: '#047857', primaryDark: '#065F46', primarySoft: '#E7F5EF', accent: '#10B981'/, 'La palette Light doit partager les références de marque validées.');
assert.match(tokens, /primary: '#34D399', primaryDark: '#065F46', primarySoft: '#153D32'/, 'La palette Dark doit partager les références de marque validées.');
assert.match(tokens, /background: '#101827', surface: '#1B2638'/, 'Les surfaces Dark doivent être neutres et centralisées.');
assert.match(tokens, /textPrimary: '#0F172A'/, 'Le texte principal Light doit employer le token sombre neutre.');
assert.match(tokens, /textSecondary: '#CBD5E1'/, 'Le texte secondaire Dark doit rester lisible.');
assert.match(tokens, /placeholder: '#94A3B8'/, 'Le placeholder Dark doit employer le token accessible.');
assert.match(tokens, /controlBorder: '#718096'/, 'Les contrôles Light doivent avoir un contour visible.');
assert.match(tokens, /controlBorder: '#64748B'/, 'Les contrôles Dark doivent avoir un contour visible.');
assert.match(theme, /gradient: \[colors\.light\.primary, colors\.light\.primaryDark\]/, 'Le Header Dark doit garder une marque verte cohérente.');
assert.match(theme, /calendarText: c\.textSecondary,/, 'Le calendrier doit partager le texte secondaire accessible.');
assert.match(theme, /onAccent: colors\.dark\.onPrimary/, 'Le pictogramme de validation des Messages doit avoir un premier plan adapté au thème.');
assert.match(theme, /dangerText: c\.onDanger/, 'Les badges rouges doivent utiliser un premier plan adapté.');
assert.match(theme, /badgeBackground: colors\.dark\.danger, badgeForeground: colors\.dark\.onPrimary/, 'Le badge de messages doit utiliser les couleurs sémantiques Dark.');
assert.match(primitives, /variant === 'primary' \? p\.onBrand/, 'Le texte du bouton dégradé doit garder son contraste de marque.');
assert.match(app, /useState\(Appearance\.getColorScheme\(\) === 'dark'\)/, 'Le premier thème doit suivre le système.');
assert.match(app, /AsyncStorage\.getItem\(STORAGE_KEYS\.darkMode\)/, 'La préférence doit être restaurée au démarrage.');
assert.match(app, /hasExplicitThemePreference\.current = true[\s\S]*?AsyncStorage\.setItem\(STORAGE_KEYS\.darkMode, String\(enabled\)\)/, 'Le choix explicite doit être persisté.');
assert.match(app, /Appearance\.setColorScheme\(null\)[\s\S]*?Appearance\.getColorScheme\(\) === 'dark'/, 'En l’absence de choix enregistré, le thème système doit être repris.');
assert.match(app, /Appearance\.addChangeListener[\s\S]*?if \(hasExplicitThemePreference\.current\) return/, 'Le système ne doit piloter le thème que sans préférence explicite.');
assert.match(app, /if \(startupLoading\) return[\s\S]*?<StatusBar style=\{darkMode \? 'light' : 'dark'\}/, 'Le StatusBar de restauration doit suivre le thème courant.');
assert.match(app, /<LoginScreen[^\n]*darkMode=\{darkMode\}/, 'Le Login doit recevoir la source globale du thème.');
assert.match(app, /<OnboardingScreen darkMode=\{darkMode\}/, 'L’onboarding doit recevoir la source globale du thème.');
assert.match(auth, /darkMode: boolean/, 'Le mode du Login doit être explicite.');
assert.doesNotMatch(auth, /darkMode = false/, 'Le Login ne doit pas retomber en Light Mode.');
assert.match(onboarding, /darkMode: boolean/, 'Le mode de l’onboarding doit être explicite.');

assert.match(app, /<AppHeader darkMode=\{darkMode\}/, 'Le Header doit recevoir le thème global.');
assert.match(app, /^.*<StudentsScreen[^\r\n]*darkMode=\{darkMode\}/m, 'Mes enfants doit recevoir le thème global.');
assert.match(app, /^.*<HomeScreen[^\r\n]*darkMode=\{darkMode\}/m, 'Accueil doit recevoir le thème global.');
assert.match(app, /^.*<SchoolScreen[^\r\n]*darkMode=\{darkMode\}/m, 'Vie scolaire doit recevoir le thème global.');
assert.match(app, /^.*<ProfileScreen[^\r\n]*darkMode=\{darkMode\}/m, 'Profil doit recevoir le thème global.');
assert.match(app, /^.*<BottomNavigation[^\r\n]*darkMode=\{darkMode\}/m, 'La navigation doit recevoir le thème global.');
assert.match(schoolScreen, /<SchoolProfileState kind="error" darkMode=\{darkMode\}/, 'L’état erreur de Vie scolaire doit conserver le thème.');
assert.match(auth, /<AnimatedLoginWaveBackground darkMode=\{darkMode\}/, 'Le fond animé du Login doit recevoir le thème.');
assert.match(auth, /<AppFooter variant="authentication" darkMode=\{darkMode\}/, 'Le footer du Login doit recevoir le thème.');
assert.match(icon, /color = getThemeColors\(isDarkModeActive\(\)\)\.primary/, 'La couleur par défaut des icônes doit suivre le thème actif.');

for (const [name, source] of [
  ['Accueil', homeScreen], ['Mes enfants', studentScreen], ['Vie scolaire', schoolScreen],
  ['Profil', profileScreen], ['Header', header], ['Navigation', navigation],
  ['État de profil scolaire', schoolProfileState], ['Footer', footer],
  ['Fond onboarding', brandBackground], ['Fond Login', loginWave],
]) {
  assert.match(source, /darkMode: boolean/, `${name} doit déclarer le thème explicitement.`);
  assert.doesNotMatch(source, /darkMode\s*=\s*false/, `${name} ne doit pas retomber silencieusement en Light Mode.`);
}

console.log('Synchronisation du thème global vérifiée (écrans, composants et fallbacks).');
