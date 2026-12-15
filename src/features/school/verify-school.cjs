const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');

const sourcePath = path.join(__dirname, 'components/timetable.utils.ts');
const source = fs.readFileSync(sourcePath, 'utf8');
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const loaded = new Module(sourcePath, module);
loaded.filename = sourcePath;
loaded.paths = Module._nodeModulePaths(path.dirname(sourcePath));
loaded._compile(output, sourcePath);
const { attendanceKind, durationMinutes, filterAttendance, isValidTimeRange, parseLocalDate, safeTimetableDuration, sortTimetableItems, sortAttendanceItems, sortWeeklyTimetableItems, summarizeAttendance, timeMinutes } = loaded.exports;

const courses = [
  { id: 'late', starts_at: '10:15:00', ends_at: '11:00:00' },
  { id: 'invalid', starts_at: 'xx', ends_at: '12:00:00' },
  { id: 'early', starts_at: '08:05', ends_at: '09:00' },
  { id: 'bad-range', starts_at: '09:00', ends_at: '08:45' },
];
assert.deepEqual(sortTimetableItems(courses).map(item => item.id), ['early', 'bad-range', 'late', 'invalid']);
const weekly = [{ id: 'mon-late', weekday: 1, starts_at: '10:00', ends_at: '11:00' }, { id: 'tue', weekday: 2, starts_at: '08:00', ends_at: '09:00' }, { id: 'mon-early', weekday: 1, starts_at: '08:00', ends_at: '09:00' }];
assert.deepEqual(sortWeeklyTimetableItems(weekly).map(item => item.id), ['mon-early', 'mon-late', 'tue']);
const sameDayEvents = [{ date: '2026-11-04', slot: '14:00' }, { date: '2026-11-04', slot: '08:00' }, { date: '2026-11-03', slot: '09:00' }];
assert.deepEqual(sortAttendanceItems(sameDayEvents).map(item => item.slot), ['14:00', '08:00', '09:00']);
assert.equal(timeMinutes('08:30:00'), 510);
assert.equal(timeMinutes('25:30'), Number.NaN);
assert.equal(durationMinutes('08:00', '08:45'), 45);
assert.equal(durationMinutes('08:45', '08:00'), 0);
assert.equal(isValidTimeRange('08:00', '09:00'), true);
assert.equal(isValidTimeRange('08:00', '08:00'), false);

const events = [
  { status: 'present', justified: false },
  { status: 'absent', justified: true },
  { status: 'absent', justified: false },
  { status: 'late', justified: false },
  { status: 'unknown-from-api', justified: null },
];
assert.equal(attendanceKind('late'), 'late');
assert.equal(attendanceKind('absence'), 'unknown');
assert.equal(attendanceKind('Absent'), 'unknown');
assert.deepEqual(summarizeAttendance(events), { present: 1, absent: 2, justified: 1, unexcused: 1, late: 1, unknown: 1, justificationUnknown: 0 });
assert.equal(filterAttendance(events, 'all').length, 5);
assert.equal(filterAttendance(events, 'present').length, 1);
assert.equal(filterAttendance(events, 'absence').length, 2);
assert.equal(filterAttendance(events, 'late').length, 1);

// Phase 08.1 — twelve regression scenarios for dates, ranges and exact API statuses.
const scenarios = [
  () => assert.equal(parseLocalDate('2026-12-11') instanceof Date, true),
  () => assert.equal(parseLocalDate('2024-02-29') instanceof Date, true),
  () => assert.equal(parseLocalDate('2026-02-29'), null),
  () => assert.equal(parseLocalDate('2024-02-30'), null),
  () => assert.equal(parseLocalDate('11/12/2026'), null),
  () => assert.equal(timeMinutes(undefined), Number.NaN),
  () => assert.equal(timeMinutes('8:05:00'), 485),
  () => assert.equal(safeTimetableDuration([{ starts_at: '08:00', ends_at: '12:00' }, { starts_at: '09:00', ends_at: '10:00' }, { starts_at: '11:00', ends_at: '13:00' }]), null),
  () => assert.equal(safeTimetableDuration([{ starts_at: '08:00', ends_at: '09:00' }, { starts_at: '09:00', ends_at: '10:00' }]), 120),
  () => assert.equal(attendanceKind('present'), 'present'),
  () => assert.deepEqual(summarizeAttendance([{ status: 'absent', justified: null }]), { present: 0, absent: 1, justified: 0, unexcused: 0, late: 0, unknown: 0, justificationUnknown: 1 }),
  () => assert.equal(sortAttendanceItems([{ date: '2026-12-11', slot: '08:00' }, { date: '2026-12-11', slot: '12:00' }]).length, 2),
];
scenarios.forEach(run => run());

const timetableScreen = fs.readFileSync(path.join(__dirname, 'components/TimetableScreen.tsx'), 'utf8');
const schoolScreen = fs.readFileSync(path.join(__dirname, 'screens/SchoolScreen.tsx'), 'utf8');
const mobileApp = fs.readFileSync(path.join(__dirname, '../../app/MobileApp.tsx'), 'utf8');
const config = fs.readFileSync(path.join(__dirname, '../../config/app.ts'), 'utf8');
assert.doesNotMatch(timetableScreen, /CourseMarker|"Aujourd'hui"|'En cours'|'Terminé'/);
assert.match(timetableScreen, /selectedWeekday/);
assert.match(schoolScreen, /RelatedSectionsNavigation/);
assert.match(schoolScreen, /accessibilityState=\{\{ selected \}\}/);
assert.match(schoolScreen, /page === 'homeworkDetail' \? 'homework' : page/);
assert.match(schoolScreen, /selectedDay/);
assert.match(schoolScreen, /Non justifiée/);
assert.match(mobileApp, /!school\.permissions\['services\.manage'\]/);
assert.match(mobileApp, /transportError/);
assert.match(mobileApp, /setAttendanceRowsScope\(requestedDataScope\)/);
assert.match(mobileApp, /attendanceRowsScope !== requestedDataScope/);
assert.match(mobileApp, /transportRowsScope !== requestedScope/);
assert.match(mobileApp, /setTimetableDataScope\(scope\)/);
assert.match(timetableScreen, /selectionGenerationRef/);
assert.match(timetableScreen, /onRequestClose=\{\(\) => setSelectedCourse\(null\)\}/);
assert.match(schoolScreen, /hasResolved/);
assert.match(config, /grades:\s*false/);
console.log('Tests planning/assiduité passés, dont 12 scénarios de régression Phase 08.1.');
