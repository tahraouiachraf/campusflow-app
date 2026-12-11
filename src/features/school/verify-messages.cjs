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
const { sortMessagesChronologically, searchLoadedMessages, normalizeUnreadCount, formatMessageTimestamp } = loadTs('components/messages/messages.utils.ts');
const { formatBadgeCount } = loadTs('../../shared/utils/formatBadgeCount.ts');
const messages = [
  { id: 'old', subject: 'Réunion', body: 'Demain', sent_at: '2025-09-01T08:30:00Z', read_at: null },
  { id: 'new', subject: 'Examen', body: 'Résultats bientôt', sent_at: '2026-12-11T10:00:00Z', read_at: '2026-12-11T10:01:00Z' },
  { id: 'same', subject: 'École', body: 'Message', sent_at: '2026-12-11T10:00:00Z', read_at: null },
  { id: 'invalid-a', subject: '', body: '', sent_at: 'unknown', read_at: null },
  { id: 'invalid-b', subject: '', body: '', sent_at: 'unknown', read_at: null },
];
assert.deepEqual(sortMessagesChronologically(messages).map(item => item.id), ['new', 'same', 'old', 'invalid-a', 'invalid-b']); checks++;
assert.deepEqual(searchLoadedMessages(messages, 'reunion', 'École').map(item => item.id), ['old']); checks++;
assert.deepEqual(searchLoadedMessages(messages, 'ecole', '').map(item => item.id), ['same']); checks++;
assert.deepEqual(searchLoadedMessages(messages, 'résultats', '').map(item => item.id), ['new']); checks++;
assert.equal(searchLoadedMessages(messages, 'not found', '').length, 0); checks++;
assert.equal(searchLoadedMessages(messages, ' ', '').length, messages.length); checks++;
assert.equal(normalizeUnreadCount(12.9), 12); checks++;
assert.equal(normalizeUnreadCount(-2), 0); checks++;
assert.equal(normalizeUnreadCount(Number.NaN), 0); checks++;
assert.equal(normalizeUnreadCount('5'), 0); checks++;
for (const [value, expected] of [[0, '0'], [1, '1'], [99, '99'], [100, '99+'], [-1, '0'], [Number.NaN, '0']]) {
  assert.equal(formatBadgeCount(value), expected); checks++;
}
const dateOnly = formatMessageTimestamp('2026-12-11', 'en');
assert.ok(dateOnly && !dateOnly.includes(':') && !dateOnly.includes('AM') && !dateOnly.includes('PM')); checks++;
const dateTime = formatMessageTimestamp('2026-12-11T10:15:00Z', 'en');
assert.ok(dateTime && (dateTime.includes(':') || /AM|PM/.test(dateTime))); checks++;
assert.equal(formatMessageTimestamp('not-a-date', 'fr'), null); checks++;

const api = fs.readFileSync(path.join(__dirname, 'services/schoolApi.ts'), 'utf8');
const screen = fs.readFileSync(path.join(__dirname, 'screens/MessagesScreen.tsx'), 'utf8');
const mobile = fs.readFileSync(path.join(__dirname, '../../app/MobileApp.tsx'), 'utf8');
const header = fs.readFileSync(path.join(__dirname, '../../components/AppHeader.tsx'), 'utf8');
const bottom = fs.readFileSync(path.join(__dirname, '../../components/BottomNavigation.tsx'), 'utf8');
const menu = fs.readFileSync(path.join(__dirname, '../menu/screens/MenuScreen.tsx'), 'utf8');
const i18n = fs.readFileSync(path.join(__dirname, '../../i18n/translations/en.ts'), 'utf8');
check(/fetchSchoolMessages[\s\S]*?\/schools\/\$\{schoolId\}\/messages\$\{query\}/.test(api), 'messages remain on the existing read-only API');
check(/unread=1&page=1/.test(api) && /unread_count:\s*number/.test(api), 'unread total comes from server response');
check(!/mark.?read|read_at.*=.*now\(|POST.*messages/i.test(api + screen), 'no unsupported mark-read action is added');
check(/searchLoadedMessages\(messages, searchQuery, schoolName\)/.test(screen) && /Recherche limitée aux messages déjà chargés/.test(screen), 'local search is clearly scoped to loaded pages');
check(/setMessagesFilter\(filter\)/.test(mobile) && /if \(!isCurrent\(\)\) return/.test(mobile), 'filter and pagination responses are scope-guarded');
check(/schoolDataScope\.current === requestedScope/.test(mobile), 'pagination rejects stale school/year/profile responses');
check(/if \(schoolDataScope\.current !== scope\) \{[\s\S]*?setUnreadMessagesCount\(0\)/.test(mobile), 'unread count resets when the data scope changes');
check(/data\.destination !== 'messages'/.test(mobile) && /schools\.find\(item => item\.id === data\.schoolId\)/.test(mobile), 'notification route checks destination and accessible school');
check(/canAskAgain && !alreadyAsked/.test(mobile) && /requestPermissionsAsync\(\)/.test(mobile), 'permission prompts are conditional and limited');
check(/fetchUnreadMessages\(serverUrl, school\.id, token, controller\.signal\)/.test(mobile) && /60_000/.test(mobile), 'foreground unread refresh uses existing messages API and cancels on scope cleanup');
check(header.includes('formatBadgeCount(unreadMessages)') && bottom.includes('formatBadgeCount(unreadMessages)') && menu.includes('formatBadgeCount(unreadCount)'), 'header, navigation and menu share the 99+ badge formatter');
check(/AppErrorState/.test(screen) && /onRetry/.test(screen) && /canLoadMore/.test(screen), 'messages expose shared retry and pagination states');
check(/'Aucun message ne correspond à la recherche':'No messages match your search'/.test(i18n), 'English search copy is translated');
check(/darkMode=\{darkMode\}/.test(mobile), 'messages keep the active theme prop');
console.log(`Phase 10 messages checks passed: ${checks} assertions.`);
