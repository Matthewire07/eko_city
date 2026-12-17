// node make_assets.js <dir with *.out.json> -> src/rideassets.html
const fs=require('fs'), path=require('path'); const dir=process.argv[2]||'.';
const R={}; for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.out.json'))){ const name=f.replace('.out.json',''); const [key,lod]=name.includes('_lo')?[name.replace('_lo',''),'lo']:[name,'hi']; (R[key]=R[key]||{})[lod]=JSON.parse(fs.readFileSync(path.join(dir,f))); }
const head='// Keke and motorbike models (and baked riders) for Port Lumen / Eko City. Built by tools/rides/ from the user-supplied models:\n'+
 '// "Honda CB 750 F Super Sport 1970" by Alex.Ka. (https://sketchfab.com/Alex.Ka.) and "3D Model – Passenger Tricycle (Keke Napep)" by Flashtech Studio\n'+
 '// (https://sketchfab.com/Flashtech), and "Harley-Davidson Seventy-Two HD FXT 2015" by Alex.Ka. (https://sketchfab.com/3d-models/harley-davidson-seventy-two-hd-fxt-2015-15e67a3076494bb99ba7504c9913ceb5),\n'+
 '// all CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). Simplified and recoloured.\n';
fs.writeFileSync(path.join(__dirname,'../../src/rideassets.html'),'<script>\n'+head+'window.PL_RIDES='+JSON.stringify(R)+';\n</script>\n');
console.log('rideassets.html',Object.keys(R).map(k=>k+':'+Object.keys(R[k]).join('/')).join(' '));
