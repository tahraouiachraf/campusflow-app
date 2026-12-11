const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const assert = require('node:assert/strict');

const source = fs.readFileSync('src/navigation/routes.ts', 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = { exports: {} };
vm.runInNewContext(compiled, { module: loaded, exports: loaded.exports });
const routes = loaded.exports;
let checks = 0;
const check = (condition, message) => {
  assert.ok(condition, message);
  checks += 1;
};

const activeTabs = {
  home: 'home', children: 'students', finance: null, school: 'school',
  timetable: 'school', attendance: 'school', learning: 'school',
  transport: 'school', messages: 'messages', profile: 'profile',
};
for (const [route, activeTab] of Object.entries(activeTabs)) {
  check(routes.bottomTabForRoute(route) === activeTab, `${route} active tab`);
}

check(routes.routeFromMenuDestination('finance') === 'finance', 'Menu finance route');
check(routes.routeFromMenuDestination('students') === 'children', 'Menu children route');
check(routes.routeFromSchoolPage('home') === 'school', 'School root route');
check(routes.routeFromSchoolPage('timetable') === 'timetable', 'Timetable route');
check(routes.schoolPageFromRoute('messages') === 'messages', 'Messages screen mapping');
check(routes.schoolPageFromRoute('finance') === null, 'Finance excluded from school pages');

check(routes.isRouteAllowed('children', 'parent', false, false), 'Parents can open children');
check(!routes.isRouteAllowed('children', 'student', false, false), 'Students cannot open children');
check(routes.isRouteAllowed('finance', 'student', false, false), 'Student finance route remains available');
check(routes.isRouteAllowed('transport', 'parent', true, false), 'Transport allowed with permission');
check(!routes.isRouteAllowed('transport', 'parent', false, false), 'Transport blocked without permission');
check(routes.isRouteAllowed('learning', 'parent', true, true), 'Grades allowed when feature enabled');
check(!routes.isRouteAllowed('learning', 'parent', true, false), 'Grades blocked when feature disabled');
check(routes.isRouteAllowed('profile', 'unsupported', false, false), 'Unsupported profile can open profile');
check(!routes.isRouteAllowed('messages', 'unsupported', true, true), 'Unsupported profile cannot open messages');

console.log(`Navigation checks passed: ${checks}`);
