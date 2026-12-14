const fs = require('fs');
const source = fs.readFileSync('src/theme/tokens.ts', 'utf8');
const match = source.match(/export const colors = (\{[\s\S]*?\n\} as const);/);
if (!match) throw new Error('Theme color tokens not found');
const tokens = Function('return (' + match[1].replace(/ as const/g, '') + ')')();
function luminance(hex) { const rgb = hex.replace('#','').match(/.{2}/g).map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4); return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]; }
function ratio(a,b) { const x=luminance(a),y=luminance(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
let failed=false;
for (const [mode,p] of Object.entries(tokens)) {
  const pairs=[['textPrimary','background',4.5],['textPrimary','surface',4.5],['textPrimary','surfaceElevated',4.5],['textSecondary','background',4.5],['textSecondary','surface',4.5],['textSecondary','surfaceElevated',4.5],['textMuted','surface',4.5],['placeholder','inputBackground',4.5],['primary','surface',3],['danger','surface',3],['success','surface',3]];
  for(const [fg,bg,min] of pairs){const value=ratio(p[fg],p[bg]);console.log(`${mode} ${fg}/${bg}: ${value.toFixed(2)}:1 (min ${min}:1)`);if(value<min)failed=true;}
}
const buttonColors = ['#047857', '#065F46', '#064E3B'];
for(const mode of ['light','dark']) for(const color of buttonColors){const value=ratio('#FFFFFF',color);console.log(`${mode} button text/${color}: ${value.toFixed(2)}:1 (min 4.5:1)`);if(value<4.5)failed=true;}
if(failed)process.exit(1);
