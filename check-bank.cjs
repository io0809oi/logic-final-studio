const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'app');
for(const file of ['logic','proof','tree','bank','tree-bank','proof-bank','compound','recall','study']){
  vm.runInThisContext(fs.readFileSync(path.join(root,file+'.js'),'utf8'),{filename:file+'.js'});
}
const qs=[...BANK,...PROOF_BANK,...COMPOUND,...RECALL];
const counts={};let translations=0,proofs=0,combos=0;
assert.equal(new Set(qs.map(q=>q.id)).size,qs.length,'unique IDs');
for(const q of qs){
  try{
    for(const field of ['id','unit','title','source','origin','concept','prompt','solution'])assert.ok(q[field],field);
    assert.ok(q.level>=1&&q.level<=5);assert.ok(q.hints.length>=3);
    counts[q.kind]=(counts[q.kind]||0)+1;
    if(q.kind==='translation'){
      const candidates=q.form==='nand'?[q.displayAnswer||q.answers[0]]:q.answers;
      for(const text of candidates){const g=Study.assess(q,{text});assert.equal(g.status,'correct',text+'\n'+g.reason);translations++;}
    }
    if(q.kind==='choice')assert.equal(Study.assess(q,{pick:q.correct}).status,'correct');
    if(q.kind==='essay'){assert.ok(q.rubric.length>0);assert.equal(Study.assess(q,{text:'답안'}).status,'review');}
    if(q.kind==='proof'){assert.equal(Proof.assess(q,{rows:q.model,mode:q.mode}).status,'correct',JSON.stringify(Proof.assess(q,{rows:q.model,mode:q.mode})));proofs++;}
    if(q.kind==='tree'){(q.premises||[]).forEach(s=>Logic.parse(s));if(q.goal)Logic.parse(q.goal);}
    if(q.translationPrelude){for(const answer of q.translationPrelude.answers)assert.equal(Logic.grade(answer,q.translationPrelude.answers,q).status,'correct');combos++;}
  }catch(e){console.error(q.id,q.title);throw e;}
}
const ex=Study.makeExam(qs,60,1000000);
assert.equal(ex.slots.length,8);assert.equal(new Set(ex.slots.map(s=>s.id)).size,8);
assert.equal(ex.slots.reduce((sum,s)=>sum+s.points,0),50);
assert.ok(ex.slots.filter(s=>qs.find(q=>q.id===s.id).translationPrelude).length>=2);
const st=Study.fresh();st.exam=ex;assert.deepEqual(Study.restore(JSON.stringify(st),qs),st);
const invalid=structuredClone(st);invalid.exam.drafts[ex.slots[2].id]={spent:0,hints:0,value:{rows:[{depth:-100}]}};
assert.throws(()=>Study.restore(invalid,qs));
console.log(JSON.stringify({total:qs.length,counts,proofs,acceptedTranslations:translations,compounds:combos,sourceNotes:SOURCES.length,courseCorrections:CORRECTIONS.length,recallItems:RECALL.filter(q=>q.origin==='recall').length},null,2));
