const assert=require('node:assert/strict');
require('./app/logic');require('./app/tree');
global.BANK=[];require('./app/tree-bank');
const tuples=(d,n)=>n?d.flatMap(i=>tuples(d,n-1).map(xs=>[i,...xs])):[[]];
const neg=f=>({k:'not',a:f});
function outcomes(q) {
  const ps=q.premises.map(Logic.parse), goal=q.goal&&Logic.parse(q.goal);
  const forms=goal?[...ps,goal]:ps;
  let sat=false,notsat=false, modelsExamined=0;
  for(const n of [1,2]) {
    const domain=Array.from({length:n},(_,i)=>String(i+1));
    const m={domain,constants:{},predicates:{},functions:{}},cs=new Set(),prs={},fs={};
    for(const f of forms){const s=Logic.signature(f);s.constants.forEach(c=>cs.add(c));Object.assign(prs,s.predicates);Object.assign(fs,s.functions);}
    const choices=[];
    for(const c of cs) choices.push(domain.map(v=>()=>{m.constants[c]=v}));
    for(const [r,k] of Object.entries(prs)) {
      const all=tuples(domain,k);
      choices.push(Array.from({length:2**all.length},(_,bit)=>()=>{m.predicates[r]=all.filter((_,i)=>bit&(2**i));}));
    }
    for(const [f,k] of Object.entries(fs)){m.functions[f]={};for(const row of tuples(domain,k)) choices.push(domain.map(v=>()=>{m.functions[f][row.join(',')]=v;}));}
    function loop(i) {
      if(i<choices.length) {for(const set of choices[i]) {set();loop(i+1);}return;}
      modelsExamined++;
      const v=ps.every(f=>Logic.evaluate(f,m)),g=goal&&Logic.evaluate(goal,m);
      let h;
      if(q.treeTask==='equivalence') h=v===g;
      else if(q.treeTask==='classification') h=g;
      else if(q.treeTask==='validity')h=!v||g;
      else h=v;
      sat||=h;notsat||=!h;
    }
    loop(0);
  }
  return {sat,notsat,modelsExamined};
}
const ids=new Set();let examined=0;
for(const q of BANK) {
  assert(!ids.has(q.id),q.id);ids.add(q.id);
  assert.equal(q.hints.length,4,q.id);
  assert(q.solution&&q.source&&q.concept&&q.title,q.id);
  const {sat,notsat,modelsExamined}=outcomes(q);
  examined+=modelsExamined;
  switch(q.answer) {
    case 'valid':case 'true':case 'equivalent':assert(sat&&!notsat,q.id);break;
    case 'false':case 'inconsistent':assert(!sat&&notsat,q.id);break;
    case 'contingent':assert(sat&&notsat,q.id);break;
    case 'invalid':assert(notsat,q.id);break;
    case 'consistent':assert(sat,q.id);break;
    case 'yes':if(q.orderModel) assert(!sat,q.id); else assert(sat,q.id);break;
    default:assert.fail(q.id);
  }
  for(const f of q.translationPrelude?.answers||[]) assert(Logic.parse(f));
}
console.log(BANK.length+' editorial entries checked; '+examined+' interpretations of size 1–2 checked. Bounded enumeration supplements the worked proofs.');
