// node make_folk.js <dir with f_*.out.json> -> src/folkassets.html (adds the figures to window.PL_PROPS, keys f_<kind>)
const fs=require('fs'), path=require('path'); const dir=process.argv[2];
const R={}; for(const f of fs.readdirSync(dir).filter(f=>/^f_.*\.out\.json$/.test(f)).sort()){ const name=f.replace('.out.json',''), lo=name.endsWith('_lo'), key=lo?name.slice(0,-3):name;
  R[key]=R[key]||{}; R[key][lo?'lo':'hi']=JSON.parse(fs.readFileSync(path.join(dir,f))); }
const s='<!-- Eko City street people: game characters (Quaternius packs, CC0) posed and baked by tools/folk/ -->\n<script>window.PL_PROPS=Object.assign(window.PL_PROPS||{},'+JSON.stringify(R)+');</script>\n';
fs.writeFileSync(path.join(__dirname,'../../src/folkassets.html'),s); console.log('folkassets.html',Object.keys(R).length,'figures',s.length,'bytes');
