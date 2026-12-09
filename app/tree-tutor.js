/* All suggested moves use the same formulas and scope as the student's editor. */
globalThis.TreeTutor = (() => {
  const rules = [
    ['A ∧ B','연언','같은 가지','A ; B'],['A ∨ B','선언','두 가지','왼쪽 A　│　오른쪽 B'],
    ['A → B','조건문','두 가지','왼쪽 ~A　│　오른쪽 B'],['A ↔ B','쌍조건문','두 가지','A ; B　│　~A ; ~B'],
    ['~~A','이중 부정','같은 가지','A'],['~(A ∧ B)','연언의 부정','두 가지','~A　│　~B'],
    ['~(A ∨ B)','선언의 부정','같은 가지','~A ; ~B'],['~(A → B)','조건문의 부정','같은 가지','A ; ~B'],
    ['~(A ↔ B)','쌍조건문의 부정','두 가지','A ; ~B　│　~A ; B'],
    ['∀x A(x)','보편 양화사','같은 가지','가지에 나온 이름이나 닫힌 항 t를 골라 A(t)를 적습니다. 새 항이 생기면 그 항에도 다시 적용합니다. 이름도 항도 없으면 새 이름 하나로 시작합니다.'],
    ['∃x A(x)','존재 양화사','같은 가지','현재 가지와 그 조상에 아직 쓰이지 않은 새 이름 a를 정해 A(a)를 적습니다.'],
    ['~∀x A(x)','보편 양화사의 부정','같은 가지','∃x ~A(x)'],['~∃x A(x)','존재 양화사의 부정','같은 가지','∀x ~A(x)'],
    ['s = t','동일성 교체','같은 가지','같은 경로에서 한 줄을 더 골라 s를 t로, 또는 t를 s로 교체합니다. 함수 항 안에서도 바꿀 수 있습니다.'],
    ['A ↑ B','셰퍼 스트로크','두 가지','~A　│　~B'],['~(A ↑ B)','셰퍼 스트로크의 부정','같은 가지','A ; B'],
    ['×','가지 닫기','같은 경로','A와 ~A를 인용합니다. t≠t 또는 ⊥는 한 줄만으로 닫을 수 있습니다.'],
    ['○','열린 가지와 모델','끝가지','남은 분해·대체예와 모순을 확인한 뒤 엽니다. 반례에는 이 가지의 모든 문장을 참으로 만드는 해석을 적습니다.']
  ];
  function fresh(ctx) {
    for(let i=0;;i++){
      const name=i<16?'abcdefghijklmnop'[i]:'a'+i;
      if(!ctx.sig.constants.has(name)&&!ctx.sig.functions.has(name))return name;
    }
  }
  function next(ctx) {
    const {rows,steps,branch}=ctx;
    if(branch.state==='open')return {kind:'model',branch:branch.id};
    if(branch.state!=='working')return null;
    for(const [i,r] of rows.entries()){
      if(Tree.contradictory(r.ast))return {kind:'close',branch:branch.id,row:r.id};
      const other=rows.slice(0,i).find(s=>Tree.contradictory(r.ast,s.ast));
      if(other)return {kind:'close',branch:branch.id,row:r.id,other:other.id};
    }
    // A concrete candidate always takes precedence over a general rule hint.
    const options=[];
    for(const r of rows){
      const rule=Tree.ruleFor(r.ast),prior=steps.filter(s=>s.row===r.id);
      if(!rule||rule==='eq'||(rule!=='all'&&prior.length))continue;
      const terms=rule==='all'?(ctx.sig.terms.size?[...ctx.sig.terms.keys()]:[fresh(ctx)]).filter(t=>!prior.some(s=>s.term===t)):
                  rule==='ex'?[fresh(ctx)]:[null];
      for(const term of terms){
        const groups=Tree.children(rule,r.ast,term?Logic.term(term):null);
        const conflicts=groups.filter(g=>g.some(f=>Tree.contradictory(f)||rows.some(s=>Tree.contradictory(f,s.ast)))).length;
        const duplicate=groups.every(g=>g.every(f=>rows.some(s=>Logic.same(s.ast,f))));
        const action={kind:'expand',branch:branch.id,row:r.id,rule,groups:groups.map(g=>g.map(Logic.print))};
        if(term)action.term=term;
        options.push({action,score:conflicts*75+(groups.length===1?15:0)+(rule==='ex'?5:0)-(rule==='all'?20:0)-prior.length*8-(duplicate?25:0)});
      }
    }
    options.sort((a,b)=>b.score-a.score);
    if(options.length)return options[0].action;
    if(Tree.openProblem(ctx))return {kind:'equality',branch:branch.id};
    return {kind:'open',branch:branch.id};
  }
  function hint(q,draft,stage) {
    const phase=draft?.phase||(q.treeTask==='classification'?'positive':'main'),doc=draft?.docs?.[phase];
    let board;
    try{
      board=Tree.replay(q,phase,doc);
      if(!board&&!doc?.manualEntry&&!doc?.buffer?.roots?.some(Boolean))
        board=Tree.setup(q,phase,Tree.roots(q,phase).map(Logic.print));
    }catch{return null;}
    if(!board)return null;
    const branch=board.branches.find(b=>b.id===Number(doc?.selected||1)&&!b.children.length);
    if(!branch)return null;
    const ctx=Tree.scope(board,branch.id);
    if(q.treeTask==='infinite'&&Tree.growth(ctx))return '작성한 경로에서 새로 생긴 항을 같은 보편문에 다시 대입했습니다. 이 과정이 반복되는 이유를 살펴보고 판정을 고르세요.';
    const a=next(ctx);
    if(!a)return '이 가지의 작업을 마쳤습니다. 다른 끝가지 또는 최종 판정을 확인하세요.';
    if(a.kind==='close')return stage===1?'현재 가지와 조상의 줄에서 충돌하는 문장을 찾아보세요.':a.other?a.row+'행과 '+a.other+'행은 서로 부정 관계입니다. 이 끝가지를 닫을 수 있습니다.':a.row+'행 하나로 이 끝가지를 닫을 수 있습니다.';
    if(a.kind==='expand'&&stage>1&&['invalid','consistent','contingent','different'].includes(q.answer)&&Tree.growth(ctx))return '이 경로에서는 같은 보편문이 새 항을 계속 만들 수 있습니다. 모델을 시도할 때에는 지금까지 작성한 모든 줄이 참이 되는지 함께 확인하세요.';
    if(a.kind==='open')return '이 경로에서는 남은 분해나 모순이 없습니다. 열린 가지로 표시하세요.';
    if(a.kind==='model')return '모델 구성에서 이름의 지시 대상과 술어의 외연을 정하고 이 가지의 모든 문장이 참인지 검사하세요.';
    if(a.kind==='equality')return '동일성이 있는 줄과 같은 대상을 언급하는 다른 줄을 고르세요. 한쪽 항을 다른 쪽 항으로 교체해 모순쌍을 찾습니다.';
    if(stage===1)return a.row+'행에 '+Tree.ruleLabels[a.rule]+' 규칙을 고려하세요.';
    if(stage===2)return a.row+'행에서 '+(a.term?'대체할 항 '+a.term+'로 ':'')+(a.groups.length===1?'같은 가지에 이어 적으세요.':'두 가지로 나누세요.');
    return a.row+'행 → '+a.groups.map(g=>g.join(' ; ')).join('　│　')+(a.term?'　(사용한 항 '+a.term+')':'');
  }
  function illustrate(q,escape) {
    const example=globalThis.TREE_EXAMPLES?.[q.id];if(!example)return '';
    const phases=q.treeTask==='classification'?{positive:'문장 자체',negative:'문장의 부정'}:{main:'예시 나무'};
    function drawing(board,id) {
      const b=board.branches[id-1],rows=b.rows.map(i=>{
        const r=board.rows[i-1],step=r.rule==='eq'?b.steps.find(s=>s.rule==='eq'&&s.before+1===r.id):null;
        const cite=r.source?r.source+(step?.other?', '+step.other:'')+' · '+(Tree.ruleLabels[r.rule]||'').split(' · ')[0]:'SM';
        return '<div class="tt-line"><span class="tt-no">'+i+'</span><span class="tt-formula">'+escape(Logic.print(r.ast))+'</span><span class="tt-cite">'+escape(cite)+'</span></div>';
      }).join('');
      const end=b.children.length?'':b.state==='closed'?'× 닫힘 ('+b.closure.join(', ')+')':b.state==='witness'?'○ 모델 검증':b.state==='open'?'○ 열림':'전개 중';
      return '<div class="tt-node"><div class="tt-segment">'+rows+(end?'<span class="tt-leaf '+b.state+'">'+end+'</span>':'')+'</div>'+(b.children.length?'<div class="tt-fork">'+b.children.map(k=>'<div class="tt-arm">'+drawing(board,k)+'</div>').join('')+'</div>':'')+'</div>';
    }
    return Object.entries(example.docs).map(([phase,doc])=>{
      const board=Tree.replay(q,phase,doc);
      const interpretations=board.branches.filter(b=>b.model).map(b=>'<p><strong>가지 '+b.id+'의 모델</strong>　'+escape(Logic.modelText(b.model))+'</p>').join('');
      const pending=board.branches.some(b=>!b.children.length&&b.state==='working');
      const note=q.treeTask==='infinite'&&example.choice==='yes'?'새로 얻은 항으로 같은 보편문을 다시 예화한 지점까지 펼쳤습니다.':pending?'열린 가지 하나가 판정의 근거를 제공합니다. 그림에는 그 가지를 확인한 시점까지의 전개가 담겨 있습니다.':'';
      const steps=doc.actions.map(a=>'<li>가지 '+a.branch+' · '+escape(a.kind==='expand'?a.row+'행 '+Tree.ruleLabels[a.rule]+(a.other?' ('+a.other+'행 교체)':'')+(a.term?' ['+a.term+']':'')+' → '+a.groups.map(g=>g.join(' ; ')).join('　│　'):a.kind==='close'?[a.row,a.other].filter(Boolean).join(', ')+'행으로 닫기':a.kind==='model'?Logic.modelText(a.model):'열린 가지로 표시')+'</li>').join('');
      return '<section class="tt-example"><h4>'+phases[phase]+'</h4>'+(note?'<p>'+note+'</p>':'')+'<div class="tt-canvas" role="region" tabindex="0" aria-label="예시 진리나무">'+drawing(board,1)+'</div>'+interpretations+'<details><summary>분해 순서 '+doc.actions.length+'단계</summary><ol>'+steps+'</ol></details></section>';
    }).join('');
  }
  return {rules,hint,next,illustrate};
})();
