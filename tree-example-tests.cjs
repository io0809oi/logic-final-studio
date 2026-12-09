const assert=require('node:assert/strict');
for(const file of ['logic','tree','tree-tutor','tree-examples','bank','tree-bank','recall','compound','proof-bank']){
  require('./app/'+file+'.js');
}
const questions=[...BANK,...RECALL,...COMPOUND,...PROOF_BANK].filter(q=>q.kind==='tree');
assert.deepEqual(new Set(Object.keys(TREE_EXAMPLES)),new Set(questions.map(q=>q.id)));
let count=0;
for(const q of questions){
  const example=TREE_EXAMPLES[q.id],before=JSON.stringify(example);
  assert.equal(Tree.assess(q,example).fraction,1,q.id);
  const html=TreeTutor.illustrate(q,s=>String(s).replaceAll('<','&lt;'));
  assert.ok(html.includes('예시 진리나무')&&html.includes('분해 순서'),q.id);
  for(const [phase,doc] of Object.entries(example.docs)){
    count+=doc.actions.length;
    const d={phase,docs:{[phase]:{initial:doc.initial,actions:[],selected:1}}};
    assert.ok(TreeTutor.hint(q,d,1),q.id);
  }
  assert.equal(JSON.stringify(example),before,'Rendering mutated example '+q.id);
}
const split=questions.find(q=>q.id==='tree-15-4'),e=TREE_EXAMPLES[split.id].docs.main;
const forkIndex=e.actions.findIndex(a=>a.kind==='expand'&&a.groups.length===2);
const draft={phase:'main',docs:{main:{...e,actions:e.actions.slice(0,forkIndex+1),selected:2}}};
const left=TreeTutor.hint(split,draft,2);draft.docs.main.selected=3;
assert.notEqual(TreeTutor.hint(split,draft,2),left,'Suggestions must follow the selected branch');
console.log('Replayed '+count+' legal example steps across '+questions.length+' questions, checked grades and branch-specific hints.');
