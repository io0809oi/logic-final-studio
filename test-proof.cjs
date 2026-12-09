const assert=require('node:assert/strict');
require('./app/logic.js');require('./app/proof.js');
let total=0;
const test=(name,fn)=>{try{fn();total++;}catch(e){console.error('FAILED '+name);throw e;}};
const same=(a,b)=>Logic.same(Logic.parse(a),Logic.parse(b));
const grade=(s,t)=>Logic.grade(s,[t]).status;
test('course syntax and aliases',()=>{
 for(const [a,b] of [['(@x)(Fx -> Gx)','∀x(F(x)→G(x))'],['$x{~Fx & Gx}','(∃x)(¬F(x)∧Gx)'],['a!=b','~a=b'],['Ff(a)','F(f(a))'],['Lf(a)m(e)','L(f(a),m(e))'],['PvQ','P ∨ Q'],['(@v)Rvz','∀v R(v,z)'],['A|B','A↑B'],['Fx₁','Fx1']])assert.ok(same(a,b),a);
});
test('syntax errors and arity',()=>{
 for(const s of ['∀aFa','∀x(Fx→)','P((x)','R(x,)','P(a)&Pab','Ff(a)&Gf(a,b)','Fa Gb','(∀x)',''])assert.throws(()=>Logic.parse(s),undefined,s);
 let e;try{Logic.parse('∀x(Fx→)')}catch(x){e=x;}assert.equal(e.pos,6);
});
test('free, shadowing and capture',()=>{
 assert.deepEqual([...Logic.free(Logic.parse('∀xFx → Gx'))],['x']);
 assert.ok(same('∀x(Fx & ∃xGx)','∀u(Fu & ∃zGz)'));
 assert.ok(!same('∀x∃yRxy','∀x∃yRyx'));
 let out=Logic.subst(Logic.parse('∀y Rxy'),'x',Logic.term('y'));
 assert.ok(Logic.same(out,Logic.parse('∀z Ryz')));assert.ok(!Logic.same(out,Logic.parse('∀y Ryy')));
 assert.ok(Logic.same(Logic.subst(Logic.parse('(Fx → ∀xFx)'),'x',Logic.term('a')),Logic.parse('(Fa → ∀uFu)')));
});
test('semantic grading',()=>{
 for(const [s,t] of [['a=b','b=a'],['∀x(Fx→Gx)','¬∃y(Fy & ¬Gy)'],['Q & P','P & Q'],['P → (Q→R)','(P & Q) → R'],['~(P↔Q)','(P & ~Q) ∨ (~P & Q)'],['P | Q','~(P & Q)'],['∀x(Fx∨(Gx∨Hx))','∀z(Hz∨(Fz∨Gz))']])assert.equal(grade(s,t),'correct',s);
 for(const [s,t] of [['∃y∀xRxy','∀x∃yRxy'],['∀x(Fx→Gx)','∀x(Gx→Fx)'],['~(∃xFx)','∃x~Fx'],['~(P↔Q)','P↔Q'],['∀xFx & Gx','∀x(Fx & Gx)']])assert.equal(grade(s,t),'incorrect',s);
 assert.equal(grade('∀x∀y Rxy','∀y∀x Rxy'),'review');
});
const R=(formula,rule,refs='',depth=0,arbitrary='')=>({formula,rule,refs,depth,arbitrary});
test('fixed family interpretations in lecture and mixed questions',()=>{
 require('./app/bank.js');require('./app/compound.js');
 const q=id=>[...BANK,...COMPOUND].find(item=>item.id===id);
 const submit=(id,text)=>{const a=q(id);return Logic.grade(text,a.translationPrelude?.answers||a.answers,a);};
 // A biologically meaningful father is not his own child. An arbitrary unary
 // function could violate this, giving a spurious finite counterexample.
 const father=q('h16-tr2');
 assert.equal(submit(father.id,'('+father.answers[0]+') & ∀x f(x)≠x').status,'review');
 assert.equal(submit(father.id,'∀u (~L(u,f(u)) ∨ L(u,m(u)))').status,'correct');
 assert.equal(submit(father.id,'∀x L(x,f(x)) → L(x,m(x))').status,'incorrect');
 assert.equal(submit(father.id,'∀x (L(x,f(x)) → )').status,'incorrect');
 const son=q('h11-19');
 assert.equal(submit(son.id,'('+son.answers[0]+') & ∀x ~Sxx').status,'review');
 // The H11 Sxy definition alone does not change grading of an ordinary cat question.
 assert.equal(submit('h11-1','∀x (Qx → (Cx & Fx))').status,'incorrect');
 const mixed=q('mix-father');
 assert.equal(submit(mixed.id,'('+mixed.translationPrelude.answers[0]+') & ∀x f(x)≠x').status,'review');
 assert.equal(submit('h15-desc5','P').status,'review');
});
function trial(rows,goal,mode='basic'){const q={premises:rows.filter(r=>r.rule==='P').map(r=>r.formula),goal,mode};return Proof.analyze(q,{rows,mode});}
function valid(rows,goal,mode){const r=trial(rows,goal,mode);assert.equal(r.complete,true,r.lines.map(x=>x.no+' '+x.reason).join('\n'));}
function invalid(rows,goal,why,mode){const r=trial(rows,goal,mode);assert.equal(r.complete,false);assert.match(r.lines.at(-1).reason,why);}
test('combined conditional universal introduction',()=>valid([R('∀x(Fx→Gx)','P'),R('Fa','A','',1),R('Fa→Ga','∀E','1',1),R('Ga','→E','2,3',1),R('Fa→Ga','→I','2-4'),R('∀x(Fx→Gx)','∀I','5',0,'a')],'∀x(Fx→Gx)'));
test('nested and two sibling scopes',()=>valid([R('P∧Q','A','',1),R('Q','∧E','1',1),R('P','∧E','1',1),R('Q∧P','∧I','2,3',1),R('Q∧P','A','',1),R('Q','∧E','5',1),R('P','∧E','5',1),R('P∧Q','∧I','7,6',1),R('(P∧Q)↔(Q∧P)','↔I','1-4,5-8')],'(P∧Q)↔(Q∧P)'));
test('scope escape and bad ancestors',()=>{
 invalid([R('P','A','',1),R('P','R','1')],'P',/닫힌/);
 invalid([R('P','A','',1),R('P','R','1',1),R('P','R','2',1),R('P→P','→I','1-2')],'P→P',/마지막/);
 invalid([R('Q','R','1'),R('Q','R','1')],'Q',/먼저/);
});
test('quantifier conditions',()=>{
 valid([R('∀x Fxx','P'),R('F(f(a),f(a))','∀E','1')],'F(f(a),f(a))');
 invalid([R('∀x Fxx','P'),R('Fab','∀E','1')],'Fab',/동일한 변항/);
 valid([R('F(f(a),a)','P'),R('∃x F(x,a)','∃I','1')],'∃x Fxa');
 invalid([R('∀x Ff(x)','P'),R('Ff(a)','∀E','1'),R('∀x Fx','∀I','2')],'∀xFx',/함수 항/);
 invalid([R('Fa','P'),R('∀xFx','∀I','1')],'∀xFx',/전제/);
 invalid([R('∀x Lxx','P'),R('Laa','∀E','1'),R('∀x Lxa','∀I','2')],'∀x Lxa',/모든 출현/);
 invalid([R('Fa','A','',1),R('∀x Fx','∀I','1',1)],'∀x Fx',/열린 가정/);
});
test('existential scopes',()=>{
 const pre=[R('∃x Fx','P'),R('∀x(Fx→Q)','P')];
 valid([...pre,R('Fa','A','',1),R('Fa→Q','∀E','2',1),R('Q','→E','3,4',1),R('Q','∃E','1,3-5')],'Q');
 invalid([...pre,R('Fa','A','',1),R('Fa','R','3',1),R('Fa','∃E','1,3-4')],'Fa',/결론/);
 invalid([...pre,R('Ff(a)','A','',1),R('Ff(a)→Q','∀E','2',1),R('Q','→E','3,4',1),R('Q','∃E','1,3-5')],'Q',/함수 항/);
});
test('equality and function terms',()=>{
 valid([R('a=b','P'),R('L(f(a),a)','P'),R('L(f(b),a)','=E','1,2')],'L(f(b),a)');
 valid([R('a=b','P'),R('a=a','=I'),R('b=a','=E','1,2')],'b=a');
 invalid([R('a=b','P'),R('L(a,b)','P'),R('L(b,a)','=E','1,2')],'L(b,a)',/한 곳/);
});
test('classical course connectives',()=>{
 valid([R('P∨Q','P'),R('~Q','P'),R('P','vE','2,1')],'P');
 valid([R('P↔Q','P'),R('Q→P','<->E','1')],'Q→P');
 valid([R('P','P'),R('~P','A','',1),R('P','R','1',1),R('~~P','~I','2-3'),R('P','~E','4')],'P');
});
test('derived',()=>{
 for(const [src,dst,key] of [['P','~~P','DN'],['P→Q','~Q→~P','CP'],['P','Q→P','W'],['P ∨ (Q & R)','P ∨ (R & Q)','CR'],['P & (Q & R)','(P & Q) & R','AR'],['(P∧Q)∨(P∧R)','P∧(Q∨R)','DR'],['~(P & Q)','~P ∨ ~Q','DM'],['~(P→Q)','P & ~Q','C'],['~∀xFx','∃z~Fz','QN']])valid([R(src,'P'),R(dst,key,'1')],dst,'derived');
 invalid([R('P','P'),R('~~P','DN','1')],'~~P',/기본 규칙/);
 invalid([R('P','P'),R('P∨Q','DM','1')],'P∨Q',/서로/,'derived');
});
test('model grade all authored proofs',()=>{
 require('./app/recall.js');
 try{require('./app/bank.js');}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;}
 require('./app/compound');require('./app/proof-bank');const all=[...RECALL,...(globalThis.BANK||[]),...COMPOUND,...PROOF_BANK];
 for(const q of all.filter(q=>q.kind==='proof')){
  const r=Proof.analyze(q,{rows:q.model,mode:q.mode});
  assert.ok(r.complete,q.id+' '+r.lines.filter(x=>!x.ok).map(x=>x.no+' '+x.reason).join('\n'));
 }
});
console.log(total+' test groups passed');
