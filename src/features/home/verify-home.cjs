const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');

const filename = path.join(__dirname, 'homeDashboard.ts');
const source = fs.readFileSync(filename, 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loadedModule = { exports: {} };
vm.runInNewContext(js, { exports: loadedModule.exports, module: loadedModule, require, console });
const { formatSchoolTime, getFirstName, getUnreadBadge, nearestOutstandingDueDate, summarizeAttendance, getTimetablePreview } = loadedModule.exports;
const rolesFilename = path.join(__dirname, '../../shared/utils/accountRoles.ts');
const rolesSource = fs.readFileSync(rolesFilename, 'utf8');
const rolesJs = ts.transpileModule(rolesSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const rolesModule = { exports: {} };
vm.runInNewContext(rolesJs, { exports: rolesModule.exports, module: rolesModule, require, console });
const { getInitialStudentSelection, resolveMobileAccountProfile } = rolesModule.exports;
let assertions = 0;
function verify(assertion) { assertion(); assertions += 1; }

verify(() => assert.equal(getFirstName('  Sara El Amrani '), 'Sara'));
verify(() => assert.equal(getUnreadBadge(0), null));
verify(() => assert.equal(getUnreadBadge(125), '99+'));
const attendance = summarizeAttendance([
  { status: 'Présent', justified: false },
  { status: 'Absent', justified: true },
  { status: 'Retard', justified: false },
  { status: 'Inconnu', justified: false },
]);
verify(() => assert.deepEqual({ ...attendance }, { present: 1, absent: 1, late: 1, justified: 1, unjustified: 0, recognized: 3 }));
const student = { classroom: ' 1ère A ' };
const schedule = getTimetablePreview([
  { id: 'later', weekday: 2, starts_at: '10:00', classroom: { name: '1ere A' } },
  { id: 'earlier', weekday: 1, starts_at: '09:00', classroom: { name: '1ère A' } },
  { id: 'other', weekday: 1, starts_at: '08:00', classroom: { name: '2e B' } },
], student);
verify(() => assert.deepEqual(schedule.map(item => item.id), ['earlier', 'later']));
verify(() => assert.equal(getFirstName(null), ''));
verify(() => assert.equal(getUnreadBadge(-1), null));
verify(() => assert.equal(getUnreadBadge(1), '1'));
verify(() => assert.equal(getTimetablePreview([], student).length, 0));
verify(() => assert.equal(getTimetablePreview([{ id: 'no-class', weekday: 1, starts_at: '08:00', classroom: { name: '1A' } }], null).length, 0));
verify(() => assert.equal(formatSchoolTime('09:30', 'fr'), '09:30'));
verify(() => assert.equal(formatSchoolTime('09:30', 'en'), '09:30 AM'));
verify(() => assert.equal(formatSchoolTime('invalid', 'fr'), 'invalid'));
verify(() => assert.equal(nearestOutstandingDueDate(null), null));
verify(() => assert.equal(nearestOutstandingDueDate({ invoices: [
  { status: 'paid', balance_cents: 0, due_on: '2026-01-01' },
  { status: 'issued', balance_cents: 100, due_on: '2026-02-01' },
  { status: 'partially_paid', balance_cents: 25, due_on: '2026-01-15' },
  { status: 'cancelled', balance_cents: 100, due_on: '2026-01-05' },
] }), '2026-01-15'));
verify(() => assert.equal(resolveMobileAccountProfile(['parent']), 'parent'));
verify(() => assert.equal(resolveMobileAccountProfile(['student']), 'student'));
verify(() => assert.equal(resolveMobileAccountProfile(['teacher']), 'unsupported'));
verify(() => assert.equal(getInitialStudentSelection('parent', [], 0), null));
const onlyStudent = { enrollment_id: 'enrollment-1' };
verify(() => assert.equal(getInitialStudentSelection('parent', [onlyStudent], 1), onlyStudent));
verify(() => assert.equal(getInitialStudentSelection('parent', [onlyStudent, { enrollment_id: 'enrollment-2' }], 2), null));
verify(() => assert.equal(getInitialStudentSelection('student', [onlyStudent, { enrollment_id: 'enrollment-2' }], 2), null));
const homeSource = fs.readFileSync(path.join(__dirname, 'components/HomeDashboardSections.tsx'), 'utf8');
const homeScreenSource = fs.readFileSync(path.join(__dirname, 'screens/HomeScreen.tsx'), 'utf8');
verify(() => assert.ok(homeSource.indexOf("'Exercices et devoirs'") < homeSource.indexOf("'Présences et retards'"), 'Homework precedes attendance.'));
verify(() => assert.ok(homeScreenSource.includes('homeworkSummary={homeworkSummary}')));
verify(() => assert.ok(homeSource.includes('MOBILE_FEATURES.homework ?')));
console.log(`Home dashboard helper checks passed: ${assertions} assertions.`);
