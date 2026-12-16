const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const tokens=read('src/theme/tokens.ts'),wrapper=read('src/i18n/LanguageProvider.tsx'),primitives=read('src/shared/components/AppPrimitives.tsx'),home=read('src/features/home/screens/HomeScreen.tsx'),app=read('src/MobileApp.tsx');
for(const file of ['Inter-Regular.ttf','Inter-Medium.ttf','Inter-SemiBold.ttf','Inter-Bold.ttf'])assert.ok(fs.statSync(path.join(root,'assets/fonts',file)).size>100000,file+' must be bundled locally');
for(const face of ['Inter_400Regular','Inter_500Medium','Inter_600SemiBold','Inter_700Bold'])assert.ok(tokens.includes(face),face+' must be registered in tokens');
assert.match(tokens,/sectionTitle: \{ fontSize: 18, lineHeight: 24, fontWeight: '600' \}/);assert.match(wrapper,/fontFamilyForWeight\(fontWeight\)/);assert.match(primitives,/fontFamilyForWeight\(fontWeight\)/);
assert.match(app,/useFonts\(/);assert.match(app,/preventAutoHideAsync/);assert.match(home,/<AppSectionHeader icon="report"/);assert.match(home,/<AppSectionHeader[\s\S]*?title=\{t\(language, 'Emploi du temps hebdomadaire'\)\}/);assert.doesNotMatch(home,/styles\.homeSectionHeader|styles\.homeSeeAll/);
console.log('Typography assets, weights, startup loading and shared dashboard headers verified.');
