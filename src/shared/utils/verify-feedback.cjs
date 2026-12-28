const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

function loadTs(relativePath) {
  const filename = path.join(__dirname, relativePath);
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const loaded = new Module(filename, module);
  loaded.filename = filename;
  loaded.paths = Module._nodeModulePaths(path.dirname(filename));
  loaded._compile(output, filename);
  return loaded.exports;
}

let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };
const { resolveFeedbackVariant } = loadTs('./feedback.ts');

check(resolveFeedbackVariant({ status: 403 }) === 'unauthorized', '403 remains a distinct forbidden state');
check(resolveFeedbackVariant({ unauthorizedMessage: true }) === 'unauthorized', 'localized forbidden copy keeps its semantic state');
check(resolveFeedbackVariant({ status: 500 }) === 'error', 'server errors remain generic errors');
check(resolveFeedbackVariant({ status: 0 }) === 'error', 'status zero is not misrepresented as confirmed offline');
check(resolveFeedbackVariant({ confirmedOffline: true }) === 'offline', 'offline requires an explicit connectivity signal');
check(resolveFeedbackVariant({ status: 403, confirmedOffline: true }) === 'unauthorized', 'authorization error takes precedence over offline styling');
check(resolveFeedbackVariant({ variant: 'error', status: 403 }) === 'error', 'explicit semantic variant takes precedence');

const shared = fs.readFileSync(path.join(__dirname, '../../components/Shared.tsx'), 'utf8');
const motion = fs.readFileSync(path.join(__dirname, '../hooks/useMotionPreferences.tsx'), 'utf8');
const primitives = fs.readFileSync(path.join(__dirname, '../components/AppPrimitives.tsx'), 'utf8');
const userCard = fs.readFileSync(path.join(__dirname, '../../components/UserProfileCard.tsx'), 'utf8');
const feedback = fs.readFileSync(path.join(__dirname, '../../components/FeedbackStates.tsx'), 'utf8');
const errors = fs.readFileSync(path.join(__dirname, './errors.ts'), 'utf8');
const empty = fs.readFileSync(path.join(__dirname, '../../components/EmptyState.tsx'), 'utf8');
const tokens = fs.readFileSync(path.join(__dirname, '../../theme/tokens.ts'), 'utf8');
const mobile = fs.readFileSync(path.join(__dirname, '../../app/MobileApp.tsx'), 'utf8');
const messages = fs.readFileSync(path.join(__dirname, '../../features/school/screens/MessagesScreen.tsx'), 'utf8');
const finance = fs.readFileSync(path.join(__dirname, '../../features/finance/screens/StudentFinanceScreen.tsx'), 'utf8');
const school = fs.readFileSync(path.join(__dirname, '../../features/school/components/TimetableScreen.tsx'), 'utf8');
const messageEmpty = fs.readFileSync(path.join(__dirname, '../../features/school/components/messages/MessageEmptyState.tsx'), 'utf8');
const messageSummary = fs.readFileSync(path.join(__dirname, '../../features/school/components/messages/MessageSummaryCard.tsx'), 'utf8');
const english = fs.readFileSync(path.join(__dirname, '../../i18n/translations/en.ts'), 'utf8');

check(/Animated\.loop\(Animated\.timing\(progress/.test(shared) && /animations\.shimmer/.test(shared), 'one theme-driven shimmer loop uses the animation token');
check(/skeletonCount\.current === 1/.test(shared) && /skeletonCount\.current === 0/.test(shared), 'shared shimmer starts for active skeletons and stops when none remain');
check(/reduceMotion \|\| !appActive \|\| !hasSkeletons/.test(shared), 'shimmer stops for Reduce Motion and background app state');
check(/subscription\.remove\(\)/.test(motion) && /appSubscription\.remove\(\)/.test(shared), 'system preference and app-state subscriptions are cleaned up');
check(/MotionPreferenceProvider><SkeletonAnimationProviderContent/.test(shared), 'one root provider supplies the system motion preference');
check(/useReducedMotion\(\)/.test(primitives) && /shouldReduceMotion/.test(primitives), 'shared buttons and tabs respect system Reduce Motion');
check(/getThemeColors\(darkMode \?\? isDarkModeActive\(\)\)/.test(empty), 'EmptyState semantic colors follow the explicit screen theme or active global theme');
check(/if \(reduceMotion\) \{ pressScale\.setValue\(1\); return; \}/.test(userCard), 'user profile card skips scale feedback when motion is reduced');
check(/SkeletonRows[\s\S]*accessibilityElementsHidden/.test(shared), 'decorative skeleton rows are hidden from screen readers');
check(/accessibilityState=\{\{ busy: true \}\}/.test(feedback), 'loading state announces busy accessibly');
check(/confirmedOffline \?\? false|confirmedOffline = false/.test(feedback), 'offline UI is opt-in and never inferred from a generic network error');
check(/error\.status === 0\) key = 'Connexion impossible/.test(errors) && !/status === 0\) key = 'Hors connexion/.test(errors), 'an inconclusive transport failure is not labeled as confirmed offline');
check(/status, confirmedOffline/.test(feedback), 'shared error state accepts a known status and confirmed connectivity');
check(/resolvedVariant !== 'unauthorized'/.test(feedback), '403 state does not offer a pointless retry action');
check(/loading=\{retrying\}/.test(feedback), 'retry interaction exposes busy state and preserves button dimensions');
check(/actionLabel && onAction/.test(empty) && /secondaryActionLabel && onSecondaryAction/.test(empty), 'empty-state actions render only when callbacks exist');
check(/export const AppEmptyState = EmptyState/.test(empty), 'canonical AppEmptyState preserves the existing component export');
check(/shimmer: 1600/.test(tokens) && /fade: 180/.test(tokens), 'shimmer and fade durations are centralized in theme tokens');
check(/error instanceof ApiError && error\.status === 401/.test(mobile), '401 continues through the established session-expiry path');
check(/messages\.length === 0[\s\S]*!refreshing[\s\S]*!error/.test(messages), 'Messages shows initial loading only when no valid rows are available');
check(/messages\.length > 0/.test(messages) && /AppErrorState/.test(messages), 'Messages retains existing rows and shows a retryable inline refresh error');
check(/if \(!finance && loading\)/.test(finance) && /if \(!finance\)/.test(finance), 'finance distinguishes first load, unavailable data and a valid report');
check(/useMotionPreferences\(\)/.test(school), 'Timetable shares the app-level motion preference listener');
check(/return \(\) => animation\.stop\(\)/.test(messageEmpty) && /return \(\) => animation\.stop\(\)/.test(messageSummary), 'Message entrance animations stop on cleanup');
check(!/setTimeout\(|Animated\.delay\(/.test(feedback + shared), 'feedback and skeleton code adds no artificial delay');
check(/'Actualisation…':'Refreshing…'/.test(english), 'new loading copy has an English translation');

console.log(`Phase 12 feedback checks passed: ${checks} assertions.`);
