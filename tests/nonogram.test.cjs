const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..')+path.sep;
const html=fs.readFileSync(root+'games/embed/nonogram.html','utf8'),ctx={module:{exports:{}}};
vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
const E=ctx.module.exports;
assert.equal(E.collection.length,12);
let deductions=0;
for(const p of E.collection){
  assert(p.rows.every(r=>r.length===p.n&&/^[01]+$/.test(r)));
  const g=Array(p.n*p.n).fill(0);let step,count=0;
  while((step=E.deduction(p,g))){assert(!step.conflict,p.name+' contradiction');assert(count++<g.length);assert.equal(step.value===1?1:0,p.solution[step.idx],p.name+' unsound deduction');g[step.idx]=step.value;}
  assert(E.complete(p,g),p.name+' must be solvable without guessing');deductions+=count;
  const filledOnly=p.solution.map(v=>v?1:0);assert(E.complete(p,filledOnly));
  filledOnly[p.solution.indexOf(0)]=1;assert(!E.complete(p,filledOnly),'extra fill must prevent victory');
  const missing=p.solution.map(v=>v?1:-1);missing[p.solution.indexOf(1)]=0;assert(!E.complete(p,missing));
  assert(E.deduction(p,Array(p.n*p.n).fill(-1)).conflict,'contradictory empty board must be detected');
  console.log('PASS',p.name,p.n+'x'+p.n,count+' sound deductions');
}
const page=fs.readFileSync(root+'games/nonogram.html','utf8');const schema=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(schema['@graph'][0].url,'https://playitnow.io/games/nonogram');assert.equal((page.match(/<h1[ >]/g)||[]).length,1);
for(const faq of schema['@graph'][2].mainEntity){assert(page.includes(faq.name));assert(page.includes(faq.acceptedAnswer.text));}
assert(!/name="robots" content="noindex"/.test(page));assert(/name="robots" content="noindex"/.test(html));
for(const file of ['index.html','classic-games.html','about.html','updates.html','sitemap.xml','games/sudoku.html','games/minesweeper.html'])assert(fs.readFileSync(root+file,'utf8').includes('/games/nonogram'),file+' should link new game');
const home=fs.readFileSync(root+'index.html','utf8');assert.equal((home.match(/class="game-card" data-cats=/g)||[]).length,21);
console.log('PASS',deductions+' sound deductions; completion rules, contradictions, FAQ/schema parity, indexability and discovery links');
