// node make_props.js <dir with *.out.json> -> src/propassets.html (window.PL_PROPS, same format as PL_RIDES)
const fs=require('fs'), path=require('path'); const dir=process.argv[2]||'out';
const R={}; for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.out.json')).sort()){ const name=f.replace('.out.json',''); const [key,lod]=name.endsWith('_lo')?[name.slice(0,-3),'lo']:[name,'hi']; (R[key]=R[key]||{})[lod]=JSON.parse(fs.readFileSync(path.join(dir,f))); }
for(const k in R) if(R[k].lo&&R[k].hi&&R[k].lo.z===R[k].hi.z) delete R[k].lo;   // the game falls back to hi
const head='// Static models for Port Lumen / Eko City, built by tools/props/ from user-supplied packs (palette colours baked per vertex):\n'+
 '// - LowPoly Farm Pack 02 (user supplied, same palette as the LowPoly Cars pack): the player\'s house, drums, carts, crates, benches, trees and more\n'+
 '// - City Kit Industrial 2.0 by Kenney (www.kenney.nl), CC0: factories, tanks, water tower, chimney, solar panels (recoloured warmer)\n';
fs.writeFileSync(path.join(__dirname,'../../src/propassets.html'),'<script>\n'+head+'window.PL_PROPS='+JSON.stringify(R)+';\n</script>\n');
console.log('propassets.html',Object.keys(R).length,'models',fs.statSync(path.join(__dirname,'../../src/propassets.html')).size,'bytes');
