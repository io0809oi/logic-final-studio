const assert=require('node:assert/strict');
require('./app/logic.js'); require('./app/tree.js');
const T=global.Tree;
let tests=0;
function test(name,fn) {fn();tests++;console.log('OK '+name);}
const split=(board,row,rule,groups,term='',branch=1,other)=>T.perform(board,{kind:'expand',branch,row,rule,groups,term,other});
const close=(b,branch,row,other)=>T.perform(b,{kind:'close',branch,row,other});
const root=(...forms)=>T.setup({treeTask:'infinite',premises:forms},'main',forms);
test('Starting sentences are parsed, including scope and multiplicity',()=>{
  const q={premises:['@x(Fx -> Gx)','Fa'],goal:'Ga'};
  assert.equal(T.setup(q,'main',['Fa','@y(Fy -> Gy)','~Ga']).rows.length,3);
  assert.throws(()=>T.setup(q,'main',['@x(Fx -> Gx)','Fa','Ga']),/부정/);
  assert.throws(()=>T.setup(q,'main',['@x(Fx -> Gx)','Fa','~Gx']),/자유 변항/);
});
test('All 15 connective and quantifier decomposition types',()=>{
  for(const [f,rule,branches,term] of [
    ['A & B','and',[['B','A']]], ['A v B','or',[['B'],['A']]],
    ['A -> B','imp',[['B'],['~A']]], ['A <-> B','iff',[['~B','~A'],['B','A']]],
    ['~~A','nn',[['A']]], ['~(A & B)','nand',[['~B'],['~A']]],
    ['~(A v B)','nor',[['~B','~A']]], ['~(A -> B)','nimp',[['~B','A']]],
    ['~(A <-> B)','niff',[['B','~A'],['~B','A']]],
    ['@xFx','all',[['Fa']],'a'], ['$xFx','ex',[['Fb']],'b'],
    ['~@xFx','nall',[['$z~Fz']]], ['~$xFx','nex',[['@z~Fz']]],
    ['A ↑ B','stroke',[['~B'],['~A']]], ['~(A ↑ B)','nstroke',[['B','A']]]
  ]) {const b=root(f);split(b,1,rule,branches,term);assert.equal(b.rows.length,1+branches.flat().length);}
});
test('Branch references, split order, closures and duplicate checks',()=>{
  const b=root('A v B','~A','~B');
  assert.throws(()=>split(b,1,'and',[['A','B']]),/바깥/);
  assert.throws(()=>split(b,1,'or',[['A','B']]),/분기/);
  assert.throws(()=>split(b,1,'or',[['A'],['A']]),/분해식/);
  split(b,1,'or',[['A'],['B']]);
  assert.throws(()=>close(b,1,2,4),/끝가지/);
  assert.throws(()=>close(b,2,3,5),/위에 없습니다/);
  assert.throws(()=>split(b,1,'or',[['A'],['B']],'',2),/이미 분해/);
  close(b,2,2,4);close(b,3,3,5);
  assert.throws(()=>close(b,2,2,4),/판정이 끝난/);
});
test('Fresh witnesses scoped to a branch; universal term ledger inherits well',()=>{
  const b=root('A v B','$xFx','@xGx','Ha');
  split(b,3,'all',[['Ga']],'a');
  split(b,1,'or',[['A'],['B']]);
  assert.throws(()=>split(b,2,'ex',[['Fa']],'a',2),/새 이름/);
  assert.throws(()=>split(b,2,'ex',[['Ff(a)']],'f(a)',2),/새 이름/);
  split(b,2,'ex',[['Fb']],'b',2);
  assert.match(T.openProblem(T.scope(b,2)),/보편/);
  split(b,2,'ex',[['Fb']],'b',3);
  split(b,3,'all',[['Gb']],'b',2);
  assert.equal(T.openProblem(T.scope(b,2)),'');
  assert.match(T.openProblem(T.scope(b,3)),/보편/);
  assert.throws(()=>split(b,3,'all',[['Ga']],'a',2),/이미/);
  assert.throws(()=>split(b,3,'all',[['Gc']],'c',2),/등장한/);
});
test('Vacuous existential tracks a used name even when absent in its instance',()=>{
  const b=root('$xA','$yB');split(b,1,'ex',[['A']],'a');
  assert.throws(()=>split(b,2,'ex',[['B']],'a'),/새 이름/);
});
test('Ground subterms and recursive growth are tracked before marking open',()=>{
  const b=root('@xGx','Ff(g(a))');
  for(const [term,formula] of [['a','Ga'],['g(a)','Gg(a)']]) split(b,1,'all',[[formula]],term);
  assert.throws(()=>T.perform(b,{kind:'open',branch:1}),/아직 사용/);
  split(b,1,'all',[['Gf(g(a))']],'f(g(a))');
  T.perform(b,{kind:'open',branch:1});
  const endless=root('@xGf(x)','~Ga');
  split(endless,1,'all',[['Gf(a)']],'a');
  split(endless,1,'all',[['Gf(f(a))']],'f(a)');
  assert.throws(()=>T.perform(endless,{kind:'open',branch:1}),/아직 사용/);
  const m={domain:['1','2'],constants:{a:'1'},predicates:{G:[['2']]},functions:{f:{'1':'2','2':'2'}}};
  T.perform(endless,{kind:'model',branch:1,model:m});
  assert.equal(endless.branches[0].state,'witness');
});
test('Equality, replacement in function arguments and congruence closure',()=>{
  const b=root('a=b','f(a)!=f(b)');
  assert.match(T.openProblem(T.scope(b,1)),/동일성/);
  assert.throws(()=>split(b,1,'eq',[['f(a)!=g(a)']],'',1,2),/교체/);
  split(b,1,'eq',[['f(b)!=f(b)']],'',1,2); close(b,1,3);
  assert.equal(b.branches[0].state,'closed');
  const c=root('a=b','f(b)=c','Ff(a)','~Fc');
  assert.match(T.openProblem(T.scope(c,1)),/동일성/);
  split(c,1,'eq',[['Ff(b)']],'',1,3);split(c,2,'eq',[['Fc']],'',1,5);close(c,1,4,6);
  const e=root('a=b','@xRxa','~Rbb');
  split(e,1,'eq',[['@zRzb']],'',1,2);
  assert.throws(()=>split(e,1,'eq',[['@zRzz']],'',1,2),/교체/);
});
test('Finite witnesses: variable binding, function totality, extensional verification',()=>{
  const b=root('$xFx','~Fa');split(b,1,'ex',[['Fb']],'b');
  const m={domain:['1','2'],constants:{a:'1',b:'2'},functions:{},predicates:{F:[['2']]}};
  assert.throws(()=>T.validateModel(T.scope(b,1),{...m,domain:[]}),/도메인/);
  assert.throws(()=>T.validateModel(T.scope(b,1),{...m,constants:{a:'1'}}),/가리키는/);
  assert.throws(()=>T.validateModel(T.scope(b,1),{...m,predicates:{F:[['1']]}}),/거짓/);
  assert.throws(()=>T.validateModel(T.scope(b,1),{...m,predicates:{F:[['1','1']]}}),/항수/);
  assert.equal(T.validateModel(T.scope(b,1),m),true);
  const c=root('f(a)!=a');
  assert.throws(()=>T.validateModel(T.scope(c,1),{domain:['1','2'],constants:{a:'1'},functions:{f:{'1':'2'}}}),/각 입력/);
  const general=root('@x$yRxy','~Raa');
  const mc={domain:['1','2'],constants:{a:'1'},functions:{},predicates:{R:[['1','2'],['2','2']]}};
  assert.equal(T.validateModel(T.scope(general,1),mc),true);
  assert.throws(()=>T.perform(general,{kind:'model',branch:1,model:mc}),/남은 분해/);
});
test('Replay, partial scores, sentence classification and infinite task',()=>{
  const q={treeTask:'validity',premises:['A v B','~B'],goal:'A'};
  const draft={choice:'valid',docs:{main:{initial:['A v B','~B','~A'],actions:[
    {kind:'expand',branch:1,row:1,rule:'or',groups:[['A'],['B']]},
    {kind:'close',branch:2,row:3,other:4},{kind:'close',branch:3,row:2,other:5}
  ]}}};
  assert.equal(T.assess(q,JSON.parse(JSON.stringify(draft))).fraction,1);
  draft.docs.main.actions.pop();assert.equal(T.assess(q,draft).status,'partial');
  assert.equal(T.assess(q,{}).fraction,0);
  const qc={treeTask:'classification',goal:'A'};
  const pc={choice:'contingent',docs:{positive:{initial:['A'],actions:[{kind:'open',branch:1}]},negative:{initial:['~A'],actions:[{kind:'open',branch:1}]}}};
  assert.equal(T.assess(qc,pc).fraction,1);
  const qi={treeTask:'infinite',premises:['@x$yRxy'],infiniteAnswer:'yes'};
  const di={choice:'yes',docs:{main:{initial:['@x$yRxy'],actions:[{kind:'expand',branch:1,row:1,rule:'all',term:'a',groups:[['$yRay']]},{kind:'expand',branch:1,row:2,rule:'ex',term:'b',groups:[['Rab']]},{kind:'expand',branch:1,row:1,rule:'all',term:'b',groups:[['$yRby']]}]}}};
  assert.equal(T.assess(qi,di).fraction,1);
  di.docs.main.actions=[];assert.notEqual(T.assess(qi,di).fraction,1);
});
test('Consistency, equivalence, ∞ model recognition and readable exam submissions',()=>{
  const qc={treeTask:'consistency',premises:['A','~A']};
  const dc={choice:'inconsistent',docs:{main:{initial:qc.premises,actions:[{kind:'close',branch:1,row:1,other:2}]}}};
  assert.equal(T.assess(qc,dc).fraction,1);
  assert.match(T.describe(dc),/닫힌 가지 1개/);
  const qe={treeTask:'equivalence',premises:['A'],goal:'A'};
  const de={choice:'equivalent',docs:{main:{initial:['~(A ⇔ A)'],actions:[
    {kind:'expand',branch:1,row:1,rule:'niff',groups:[['A','~A'],['~A','A']]},
    {kind:'close',branch:2,row:2,other:3},{kind:'close',branch:3,row:4,other:5}
  ]}}};
  assert.equal(T.assess(qe,de).fraction,1);
  const qi={treeTask:'infinite',premises:['@x$yRxy','@x~Rxx','@x@y@z((Rxy & Ryz) -> Rxz)'],infiniteAnswer:'yes',orderModel:true};
  const di={choice:'yes',orderDomain:'N',orderRelation:'lt',docs:{main:{initial:qi.premises,actions:[]}}};
  di.docs.main.actions.push({kind:'expand',branch:1,row:1,rule:'all',term:'a',groups:[['$yRay']]});
  assert.notEqual(T.assess(qi,di).fraction,1,'single creation does not demonstrate recurrence');
  di.docs.main.actions.push({kind:'expand',branch:1,row:4,rule:'ex',term:'b',groups:[['Rab']]},{kind:'expand',branch:1,row:1,rule:'all',term:'b',groups:[['$yRby']]});
  assert.equal(T.assess(qi,di).fraction,1);
  di.orderRelation='gt';assert.equal(T.assess(qi,di).fraction,.6);
  di.orderDomain='Z';assert.equal(T.assess(qi,di).fraction,1);
  const qf={treeTask:'infinite',premises:['Fa','Fb','@xGx'],infiniteAnswer:'yes'};
  const df={choice:'yes',docs:{main:{initial:qf.premises,actions:[
    {kind:'expand',branch:1,row:3,rule:'all',term:'a',groups:[['Ga']]},
    {kind:'expand',branch:1,row:3,rule:'all',term:'b',groups:[['Gb']]}
  ]}}};
  assert.notEqual(T.assess(qf,df).fraction,1,'two preexisting terms are not evidence of infinite growth');
});
console.log(tests+' test groups passed.');
