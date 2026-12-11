const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(path){
  const out=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}};new Function('module','exports',out)(module,module.exports);return module.exports;
}
const {parseProductCatalog,formatProductCatalog,npsScore,validNps}=load('src/lib/product-catalog.ts');
assert.deepEqual(parseProductCatalog('Cleaner | Compatible floors | Office'),[{name:'Cleaner',use:'Compatible floors',scope:'Office'}]);
assert.equal(formatProductCatalog(parseProductCatalog('Cleaner | Compatible floors | Office')),'Cleaner | Compatible floors | Office');
assert.throws(()=>parseProductCatalog('Incomplete'));assert.deepEqual(parseProductCatalog(''),[]);
assert.equal(npsScore([]),null);assert.equal(npsScore([0,6,7,8,9,10]),0);assert.equal(npsScore([10]),100);assert.equal(npsScore([0]),-100);
assert.equal(validNps('0'),true);assert.equal(validNps('10'),true);for(const s of ['','11','-1','2.5','01'])assert.equal(validNps(s),false);
const {groupReportScope}=load('src/lib/report-scope.ts');
const groups=groupReportScope(['Office: Wiped desks','Conference room: Table cleaned','Warehouse floor: Wet mopped']);
assert.deepEqual(groups.map(g=>g.title),['Offices & workstations','Conference rooms','Warehouse floor']);
assert.equal(groupReportScope(['Office: Wiped desks']).length,1);
console.log('Product catalog, NPS and separate scope tests passed.');
