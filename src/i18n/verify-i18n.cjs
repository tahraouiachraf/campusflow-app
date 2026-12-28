const fs=require('fs');
const paths=['src/i18n/translations/fr.ts','src/i18n/translations/en.ts','src/i18n/translations/ar.ts'];
const dicts=paths.map(path=>{const source=fs.readFileSync(path,'utf8');const pairs=[...source.matchAll(/['"]([^'"\n]+)['"]\s*:\s*['"]([^'"\n]*)['"]/g)];return {path,values:new Map(pairs.map(x=>[x[1],x[2]]))};});
const sourceFiles=require('child_process').execFileSync('rg',['-l','t\\(language,|t\\(lang,','src','--glob','*.tsx','--glob','*.ts'],{encoding:'utf8'}).trim().split(/\r?\n/);
let keys=new Set();for(const file of sourceFiles){const s=fs.readFileSync(file,'utf8');for(const m of s.matchAll(/t\((?:language|lang),\s*['"]([^'"]+)['"]\)/g))keys.add(m[1]);}
const missing=[];for(const key of keys){if(!dicts[0].values.has(key)&&!/[À-ÿ]/.test(key))missing.push(`fr: ${key}`);if(!dicts[1].values.has(key)&&/[À-ÿ]/.test(key))missing.push(`en: ${key}`);if(!dicts[2].values.has(key))missing.push(`ar: ${key}`);}
console.log(`Literal translation keys inspected: ${keys.size}`);console.log(`Dictionary pairs: fr=${dicts[0].values.size}, en=${dicts[1].values.size}, ar=${dicts[2].values.size}`);
if(missing.length){console.error('Translation coverage gaps:\n'+missing.slice(0,80).join('\n'));process.exit(1)}
console.log('No detected missing literal mappings for current source conventions.');
