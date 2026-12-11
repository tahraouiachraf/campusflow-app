const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appPath = path.join(__dirname, 'MobileApp.tsx');
const authPath = path.join(__dirname, '../features/auth/screens/AuthenticationScreen.tsx');
const onboardingPath = path.join(__dirname, '../features/onboarding/screens/OnboardingScreen.tsx');
const app = fs.readFileSync(appPath, 'utf8');
const auth = fs.readFileSync(authPath, 'utf8');
const onboarding = fs.readFileSync(onboardingPath, 'utf8');

assert.match(app, /useState\(Appearance\.getColorScheme\(\) === 'dark'\)/, 'Le premier thème doit suivre le système.');
assert.match(app, /AsyncStorage\.getItem\(STORAGE_KEYS\.darkMode\)/, 'La préférence doit être restaurée au démarrage.');
assert.match(app, /hasExplicitThemePreference\.current = true[\s\S]*?AsyncStorage\.setItem\(STORAGE_KEYS\.darkMode, String\(enabled\)\)/, 'Le choix explicite doit être persisté.');
assert.match(app, /Appearance\.setColorScheme\(null\)[\s\S]*?Appearance\.getColorScheme\(\) === 'dark'/, 'En l’absence de choix enregistré, le thème système doit être repris.');
assert.match(app, /Appearance\.addChangeListener[\s\S]*?if \(hasExplicitThemePreference\.current\) return/, 'Le système ne doit piloter le thème que sans préférence explicite.');
assert.match(app, /if \(startupLoading\) return[\s\S]*?<StatusBar style=\{darkMode \? 'light' : 'dark'\}/, 'Le StatusBar de restauration doit suivre le thème courant.');
assert.match(app, /<LoginScreen[^\n]*darkMode=\{darkMode\}/, 'Le Login doit recevoir la source de thème globale.');
assert.match(app, /<OnboardingScreen darkMode=\{darkMode\}/, 'L’onboarding doit recevoir la source de thème globale.');
assert.match(auth, /darkMode: boolean/, 'Le mode de Login doit être obligatoire, sans défaut Light local.');
assert.doesNotMatch(auth, /darkMode = false/, 'Aucun défaut Light local ne doit subsister dans le Login.');
assert.match(onboarding, /darkMode: boolean/, 'Le mode de l’onboarding doit être obligatoire, sans défaut local.');

console.log('11 assertions de synchronisation du thème passées.');
