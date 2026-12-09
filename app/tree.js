/* Interactive semantic tableaux. Each saved step is replayed against the same
   validator as a new step. Branches store only their own additions. */
(() => {
  'use strict';
  const L = () => globalThis.Logic;
  const fail = message => { throw new Error(message); };
  const not = a => ({k:'not', a});
  const ruleLabels = {
    and:'& · 연언', or:'∨ · 선언', imp:'→ · 조건문', iff:'↔ · 쌍조건문',
    nn:'~~ · 이중 부정', nand:'~& · 부정된 연언', nor:'~∨ · 부정된 선언',
    nimp:'~→ · 부정된 조건문', niff:'~↔ · 부정된 쌍조건문',
    all:'∀ · 보편 양화사', ex:'∃ · 존재 양화사', nall:'~∀ · 부정된 보편 양화사',
    nex:'~∃ · 부정된 존재 양화사', eq:'= · 동일성 교체',
    stroke:'↑ · 셰퍼 스트로크', nstroke:'~↑ · 부정된 셰퍼 스트로크'
  };
  function ruleFor(f) {
    if (f.k === 'not') return ({not:'nn',and:'nand',or:'nor',imp:'nimp',iff:'niff',all:'nall',ex:'nex',nand:'nstroke'})[f.a.k];
    if(f.k==='nand') return 'stroke';
    return ruleLabels[f.k] ? f.k : undefined;
  }
  function children(rule, f, t) {
    switch (rule) {
      case 'and': return [[f.a, f.b]];
      case 'or': return [[f.a],[f.b]];
      case 'imp': return [[not(f.a)],[f.b]];
      case 'iff': return [[f.a,f.b],[not(f.a),not(f.b)]];
      case 'nn': return [[f.a.a]];
      case 'nand': return [[not(f.a.a)],[not(f.a.b)]];
      case 'nor': return [[not(f.a.a),not(f.a.b)]];
      case 'nimp': return [[f.a.a,not(f.a.b)]];
      case 'niff': return [[f.a.a,not(f.a.b)],[not(f.a.a),f.a.b]];
      case 'stroke': return [[not(f.a)],[not(f.b)]];
      case 'nstroke': return [[f.a.a,f.a.b]];
      case 'nall': return [[{k:'ex',v:f.a.v,a:not(f.a.a)}]];
      case 'nex': return [[{k:'all',v:f.a.v,a:not(f.a.a)}]];
      case 'all': case 'ex': return [[L().subst(f.a,f.v,t)]];
      default: fail('현재 지원하는 분해 규칙을 선택하세요.');
    }
  }
  const isVar = name => /^[uvwxyz](?:_?\d+)?$/.test(name);
  const termKey = t => t.name + (t.args.length ? '(' + t.args.map(termKey).join(',') + ')' : '');
  const ground = t => t.args.length ? t.args.every(ground) : !isVar(t.name);
  function signature(formulas) {
    const constants = new Set(), functions = new Map(), predicates = new Map(), terms = new Map();
    function note(map,name,n) {
      if (map.has(name) && map.get(name) !== n) fail(name+'의 항수가 같은 가지 안에서 달라졌습니다.');
      map.set(name,n);
    }
    function term(t) {
      if (t.args.length) note(functions,t.name,t.args.length);
      else if (!isVar(t.name)) constants.add(t.name);
      if (ground(t)) terms.set(termKey(t),t);
      t.args.forEach(term);
    }
    function visit(f) {
      if (f.k === 'atom') { note(predicates,f.name,f.args.length); f.args.forEach(term); }
      else if (f.k === 'eq') {term(f.a);term(f.b);}
      else {if (f.a) visit(f.a); if (f.b) visit(f.b);}
    }
    formulas.forEach(visit);
    return {terms,constants,functions,predicates};
  }
  function sameBag(actual,wanted,same) {
    if (actual.length !== wanted.length) return false;
    const rest = wanted.slice();
    for (const item of actual) {
      const i = rest.findIndex(w => same(item,w));
      if (i < 0) return false;
      rest.splice(i,1);
    }
    return true;
  }
  function parseSentence(s) {
    const f = L().parse(String(s || ''));
    if (L().free(f).size) fail('자유 변항이 남아 있습니다. 가지에는 모든 변항이 구속된 문장을 적으세요.');
    return f;
  }
  function roots(q, phase) {
    const ps = (q.premises || []).map(parseSentence);
    if (q.treeTask === 'classification') {
      const g = parseSentence(q.goal);
      return [phase === 'negative' ? not(g) : g];
    }
    if (q.treeTask === 'equivalence') return [not({k:'iff',a:ps[0],b:parseSentence(q.goal)})];
    if (q.treeTask === 'infinite' || q.treeTask==='consistency') return ps.length ? ps : [parseSentence(q.goal)];
    return [...ps,not(parseSentence(q.goal))];
  }
  function newBranch(id,parent) {
    return {id,parent,rows:[],children:[],steps:[],state:'working',model:null};
  }
  function addRow(board,branch,ast,source,rule) {
    const id=board.rows.length+1;
    board.rows.push({id,ast,source,rule});
    branch.rows.push(id);
  }
  function setup(q,phase,initial) {
    const expected=roots(q,phase), actual=initial.map(parseSentence);
    if (!sameBag(actual,expected,L().same)) {
      fail(q.treeTask==='validity' || !q.treeTask ? '시작 문장을 확인하세요. 각 전제는 그대로 쓰고 결론 전체에 부정을 한 번 붙입니다.' : '선택한 나무의 시작 문장이 문제에서 요구하는 식과 다릅니다.');
    }
    signature(actual);
    const b = newBranch(1,null);
    const board={rows:[],branches:[b]};
    actual.forEach(f=>addRow(board,b,f,null,'시작'));
    return board;
  }
  function path(board,id) {
    let b=board.branches[id-1];
    if (!b) fail('존재하는 가지를 선택하세요.');
    const chain=[];
    while(b) {chain.unshift(b);b=b.parent ? board.branches[b.parent-1] : null;}
    return chain;
  }
  function scope(board,id) {
    const chain=path(board,id);
    const rows=chain.flatMap(b=>b.rows).map(i=>board.rows[i-1]);
    const steps=chain.flatMap(b=>b.steps);
    const branch=chain[chain.length-1];
    const sig=signature(rows.map(r=>r.ast));
    // A vacuous instantiation can introduce a name absent from its result.
    for(const s of steps) if(s.term) {
      const extra=signature([{k:'atom',name:'__',args:[L().term(s.term)]}]);
      for(const [k,v] of extra.terms) sig.terms.set(k,v);
      for(const k of extra.constants) sig.constants.add(k);
    }
    return {branch,rows,steps,sig};
  }
  function rowIn(ctx,id) {
    const row=ctx.rows.find(r=>r.id===Number(id));
    if(!row) fail('그 행은 선택한 가지 위에 없습니다. 공통 조상 또는 현재 가지의 행을 선택하세요.');
    return row;
  }
  function equalityChange(source,target,left,right) {
    if (!ground(left) || !ground(right) || termKey(left)===termKey(right)) return false;
    // Bound variables may be renamed. Constants replaced by = are closed.
    function direction(from,to) {
      let edits=0;
      function matchTerm(a,b,ea,eb) {
        if (termKey(a)===termKey(from) && termKey(b)===termKey(to)) { edits++; return true; }
        if (!a.args.length && !b.args.length && (ea.has(a.name)||eb.has(b.name))) return ea.has(a.name)&&eb.has(b.name)&&ea.get(a.name)===eb.get(b.name);
        return a.name===b.name && a.args.length===b.args.length && a.args.every((c,i)=>matchTerm(c,b.args[i],ea,eb));
      }
      function walk(a,b,ea,eb,d) {
        if(a.k!==b.k) return false;
        if(a.k==='atom') return a.name===b.name&&a.args.length===b.args.length&&a.args.every((t,i)=>matchTerm(t,b.args[i],ea,eb));
        if(a.k==='eq') return matchTerm(a.a,b.a,ea,eb)&&matchTerm(a.b,b.b,ea,eb);
        if(a.k==='all'||a.k==='ex') return walk(a.a,b.a,new Map(ea).set(a.v,d),new Map(eb).set(b.v,d),d+1);
        return (!a.a || walk(a.a,b.a,ea,eb,d))&&(!a.b || walk(a.b,b.b,ea,eb,d));
      }
      return walk(source,target,new Map(),new Map(),0)&&edits>0;
    }
    return direction(left,right)||direction(right,left);
  }
  function contradictory(a,b) {
    if (a.k==='bot') return true;
    if (a.k==='not'&&a.a.k==='eq'&&termKey(a.a.a)===termKey(a.a.b)) return true;
    if (!b) return false;
    return (a.k==='not'&&L().same(a.a,b))||(b.k==='not'&&L().same(b.a,a));
  }
  // Equality congruence prevents declaring an inconsistent branch open while
  // still requiring the student to show the actual = and ≠ steps to close it.
  function equalityConflict(ctx) {
    const parent=new Map([...ctx.sig.terms.keys()].map(k=>[k,k]));
    function find(k) {
      let p=k; while(parent.get(p)!==p) p=parent.get(p);
      while(parent.get(k)!==k){const n=parent.get(k); parent.set(k,p);k=n;}
      return p;
    }
    function unify(a,b) {
      const x=find(a),y=find(b);
      if (x===y) return false;
      parent.set(x,y); return true;
    }
    for(const {ast:f} of ctx.rows) if(f.k==='eq') unify(termKey(f.a),termKey(f.b));
    let changed;
    do {
      const memo=new Map();changed=false;
      for(const [key,t] of ctx.sig.terms) if(t.args.length) {
        const fn=t.name+'('+t.args.map(a=>find(termKey(a))).join(',')+')';
        if(memo.has(fn)) changed=unify(key,memo.get(fn))||changed;
        else memo.set(fn,key);
      }
    } while(changed);
    const literals=new Map();
    for(const r of ctx.rows) {
      const positive=r.ast.k!=='not', f=positive?r.ast:r.ast.a;
      if(!positive && f.k==='eq' && find(termKey(f.a))===find(termKey(f.b))) return true;
      if(f.k!=='atom') continue;
      const key=f.name+'('+f.args.map(t=>find(termKey(t))).join(',')+')';
      if(literals.has(key)&&literals.get(key)!==positive) return true;
      literals.set(key,positive);
    }
    return false;
  }
  function openProblem(ctx) {
    for(let i=0;i<ctx.rows.length;i++) {
      const r=ctx.rows[i], f=r.ast;
      if(contradictory(f) || ctx.rows.slice(0,i).some(a=>contradictory(f,a.ast))) return '이 가지에 모순이 있습니다. 충돌하는 행을 지정해 가지를 닫으세요.';
      const rule=ruleFor(f);
      if(!rule || rule==='eq') continue;
      const taken=ctx.steps.filter(s=>s.row===r.id);
      if(rule==='all') {
        if(!taken.length || [...ctx.sig.terms.keys()].some(t=>!taken.some(s=>s.term===t)))
          return r.id+'행의 보편 양화사에 아직 사용하지 않은 이름 또는 닫힌 항이 있습니다.';
      } else if(!taken.length) return r.id+'행을 아직 분해하지 않았습니다.';
    }
    if(equalityConflict(ctx)) return '동일성으로 교체하면 모순이 드러납니다. = 규칙을 적용해 닫을 근거를 만드세요.';
    return '';
  }
  function expand(board,a,ctx) {
    const r=rowIn(ctx,a.row), rule=a.rule;
    if(rule!==ruleFor(r.ast)||!rule) fail('선택한 규칙이 '+r.id+'행의 가장 바깥 기호에 적용되지 않습니다.');
    const prior=ctx.steps.filter(s=>s.row===r.id);
    if(rule!=='all' && rule!=='eq' && prior.length) fail('이 행은 이 가지에서 이미 분해했습니다.');
    let t=null,tk=null;
    if(rule==='all'||rule==='ex') {
      t=L().term(String(a.term || '').trim()); tk=termKey(t);
      if(!ground(t)) fail('대체예에는 자유 변항이 없는 닫힌 항이 필요합니다.');
      if(rule==='ex' && (t.args.length || ctx.sig.terms.has(tk) || ctx.sig.functions.has(tk))) fail('∃ 규칙은 이 가지에서 처음 쓰는 새 이름을 요구합니다. 기존 이름이나 함수 항을 증인으로 쓸 수 없습니다.');
      if(rule==='all' && ctx.sig.terms.size && !ctx.sig.terms.has(tk)) fail('∀ 규칙에는 이 가지에 등장한 이름 또는 닫힌 항을 선택하세요.');
      if(rule==='all' && !ctx.sig.terms.size && t.args.length) fail('가지에 이름이 없을 때는 우선 새 이름 하나를 도입하세요.');
      if(rule==='all' && prior.some(s=>s.term===tk)) fail('이 보편 양화 문장은 이미 같은 항으로 예화했습니다.');
    }
    if(!Array.isArray(a.groups)||a.groups.length<1||a.groups.length>2) fail('같은 가지에 적을지 두 가지로 나눌지 선택하세요.');
    const groups=a.groups.map(g=>g.map(parseSentence));
    if(rule==='eq') {
      const target=rowIn(ctx,a.other);
      if(groups.length!==1 || groups[0].length!==1 || !equalityChange(target.ast,groups[0][0],r.ast.a,r.ast.b)) fail('교체할 행의 연결사와 술어를 유지하고, 동일성의 한쪽 항이 있는 위치만 다른 쪽 항으로 바꾸세요.');
      if(ctx.rows.some(line=>L().same(line.ast,groups[0][0]))) fail('교체 결과가 이미 이 가지 위에 있습니다.');
    } else {
      const expected=children(rule,r.ast,t);
      if(groups.length!==expected.length) fail(expected.length===2?'이 규칙의 두 가능성은 서로 다른 가지로 분기합니다.':'이 규칙의 결과는 모두 같은 가지에 적습니다.');
      if(!sameBag(groups,expected,(x,y)=>sameBag(x,y,L().same))) fail('분해식이 맞지 않습니다. 각 가지의 문장 수와 부정의 위치, 대체한 항을 확인하세요.');
    }
    signature([...ctx.rows.map(r=>r.ast),...groups.flat()]);
    ctx.branch.steps.push({row:r.id,rule,term:tk,before:board.rows.length,other:rule==='eq'?Number(a.other):null});
    for(const group of groups) {
      let dest=ctx.branch;
      if(groups.length===2) {
        dest=newBranch(board.branches.length+1,ctx.branch.id);board.branches.push(dest);ctx.branch.children.push(dest.id);
      }
      group.forEach(f=>addRow(board,dest,f,r.id,rule));
    }
  }
  function tuples(domain,n) {
    if(n===0) return [[]];
    const tail=tuples(domain,n-1);
    return domain.flatMap(a=>tail.map(rest=>[a,...rest]));
  }
  function validateModel(ctx,m) {
    const ds=m?.domain;
    if(!Array.isArray(ds)||ds.length<1||ds.length>6||ds.some(v=>typeof v!=='string'||!v||v.includes(','))||new Set(ds).size!==ds.length) fail('도메인은 서로 다른 1~6개의 대상으로 구성하세요.');
    for(const name of ctx.sig.constants) if(!ds.includes(m.constants?.[name])) fail(name+'이 가리키는 도메인 대상을 선택하세요.');
    for(const [name,n] of ctx.sig.functions) {
      const table=m.functions?.[name];
      if(ds.length**n>216) fail('이 편집기는 함수 하나당 216개까지의 입력 조합을 지원합니다.');
      if(!table || tuples(ds,n).some(t=>!ds.includes(table[t.join(',')]))) fail('함수 '+name+'에는 각 입력마다 도메인 안의 값 하나를 정해야 합니다.');
    }
    for(const [name,n] of ctx.sig.predicates) {
      const extension=m.predicates?.[name] || [];
      if(!Array.isArray(extension)||extension.some(t=>!Array.isArray(t)||t.length!==n||t.some(v=>!ds.includes(v)))) fail(name+'의 외연에서 항수와 도메인 대상을 확인하세요.');
    }
    // Bound evaluation cost for imported/user-entered models. An inconclusive
    // resource limit can never become a certificate that a branch is open.
    let budget=100000;
    function evalF(f,env) {
      if(--budget<0) fail('이 모델은 편집기의 계산 범위를 넘습니다. 더 작은 도메인이나 수동 검토가 필요합니다.');
      const term=t=>t.args.length?m.functions[t.name][t.args.map(term).join(',')]:(env.has(t.name)?env.get(t.name):m.constants[t.name]);
      switch(f.k) {
        case 'atom': return (m.predicates?.[f.name]||[]).some(t=>t.join(',')===f.args.map(term).join(','));
        case 'eq': return term(f.a)===term(f.b);
        case 'not': return !evalF(f.a,env);
        case 'and': return evalF(f.a,env)&&evalF(f.b,env);
        case 'nand': return !(evalF(f.a,env)&&evalF(f.b,env));
        case 'or': return evalF(f.a,env)||evalF(f.b,env);
        case 'imp': return !evalF(f.a,env)||evalF(f.b,env);
        case 'iff': return evalF(f.a,env)===evalF(f.b,env);
        case 'all': return ds.every(d=>evalF(f.a,new Map(env).set(f.v,d)));
        case 'ex': return ds.some(d=>evalF(f.a,new Map(env).set(f.v,d)));
        case 'bot': return false;
        default: fail('이 기호가 포함된 모델은 수동 검토가 필요합니다.');
      }
    }
    for(const row of ctx.rows) if(!evalF(row.ast,new Map())) fail('이 해석에서 '+row.id+'행 '+L().print(row.ast)+'이(가) 거짓입니다. 이 가지의 모든 문장이 참이어야 합니다.');
    return true;
  }
  function perform(board,a) {
    const ctx=scope(board,Number(a.branch)), b=ctx.branch;
    if(b.children.length) fail('이미 분기한 지점입니다. 문장을 추가할 끝가지를 선택하세요.');
    if(b.state==='closed'||b.state==='witness'||(b.state==='open'&&a.kind!=='model')) fail('판정이 끝난 가지입니다. 직전 조작을 취소하거나 다른 끝가지를 선택하세요.');
    if(a.kind==='expand') expand(board,a,ctx);
    else if(a.kind==='close') {
      const first=rowIn(ctx,a.row),other=a.other?rowIn(ctx,a.other):null;
      if(!contradictory(first.ast,other?.ast) && !(other && contradictory(other.ast,first.ast))) fail('지정한 행은 모순쌍이 아닙니다. 한 문장과 그 부정, 또는 t≠t 한 행을 선택하세요.');
      b.state='closed';b.closure=[first.id,...(other?[other.id]:[])];
    } else if(a.kind==='open') {
      const msg=openProblem(ctx); if(msg) fail(msg);
      b.state='open';
    } else if(a.kind==='model') {
      validateModel(ctx,a.model);
      if(openProblem(ctx) && !growth(ctx)) fail('모델이 가지의 문장을 만족합니다. 남은 분해를 마치거나, 끝없이 자라는 나무라면 이전 예화에서 생긴 항을 다시 사용해 반복을 보이세요.');
      b.model=JSON.parse(JSON.stringify(a.model)); b.state='witness';
    } else fail('알 수 없는 가지 조작입니다.');
    return board;
  }
  function growth(ctx) {
    // Demonstrate a new term from a prior universal instance being used as the
    // parameter of the same universal, directly or through an existential.
    const known=new Set(), generated=new Map();
    for(const r of ctx.rows) {
      const terms=signature([r.ast]).terms;
      if(r.source!=null) {
        const ancestors=new Set();
        let parent=r.source;
        while(parent!=null) {
          ancestors.add(parent);
          const ref=ctx.rows.find(x=>x.id===parent);
          parent=ref?.source;
        }
        for(const t of terms.keys()) if(!known.has(t)) generated.set(t,{row:r.id,ancestors});
      }
      for(const t of terms.keys()) known.add(t);
    }
    return ctx.steps.some(s=>s.rule==='all' && generated.get(s.term)?.row<=s.before && generated.get(s.term)?.ancestors.has(s.row));
  }
  function replay(q,phase,doc) {
    if(!doc?.initial) return null;
    const board=setup(q,phase,doc.initial);
    (doc.actions||[]).forEach(a=>perform(board,a));
    return board;
  }
  function verdict(board) {
    if(!board) return {closed:false,witness:false,open:false};
    const leaves=board.branches.filter(b=>!b.children.length);
    return {closed:leaves.every(b=>b.state==='closed'),witness:leaves.some(b=>b.state==='witness'),open:leaves.some(b=>b.state==='witness'||b.state==='open')};
  }
  function grade(q,draft) {
    const docs=draft?.docs||{}, mode=q.treeTask||'validity', choice=draft?.choice;
    const phases=mode==='classification'?['positive','negative']:['main'];
    const boards=phases.map(p=>replay(q,p,docs[p])), evidence=boards.map(verdict);
    const manualStart=phases.some((p,i)=>boards[i]&&!docs[p].autoStart);
    const actions=phases.flatMap(p=>docs[p]?.actions||[]);
    if(!manualStart && !actions.length && !choice && !draft?.orderDomain && !draft?.orderRelation) {
      return {status:'blank',fraction:0,reason:'직접 작성한 분해나 가지 판정을 한 단계 이상 기록한 뒤 채점하세요.'};
    }
    let target='',reason='';
    const pos=evidence[0],neg=evidence[1];
    if(mode==='classification') {
      if(pos.closed) {target='false';reason='문장 자체의 나무에서 모든 가지가 닫혔습니다.';}
      else if(neg.closed) {target='true';reason='부정한 문장의 나무에서 모든 가지가 닫혔습니다.';}
      else if(pos.open&&neg.open) {target='contingent';reason='문장과 그 부정 각각에 대해 완성된 열린 가지 또는 검증한 모델이 있습니다.';}
    } else if(mode==='infinite') {
      const expected=q.infiniteAnswer||'yes', board=boards[0];
      const repeats=board?.branches.some(b=>!b.children.length && b.state!=='closed' && growth(scope(board,b.id)));
      if((expected==='yes' && repeats)||(expected==='no' && (pos.open||pos.closed))) {
        if(q.orderModel && !((draft.orderDomain==='N'||draft.orderDomain==='Z') && (draft.orderRelation==='lt'||(draft.orderRelation==='gt'&&draft.orderDomain==='Z'))))
          return {status:'partial',fraction:.6,reason:'반복되는 대체예를 보였습니다. 세 전제를 동시에 만족시키는 무한 도메인과 관계 해석을 완성하세요.'};
        target=expected; reason=q.infiniteExplanation||'작성한 가지의 대체예와 문제에 지정된 반복 구조를 확인했습니다.';
      }
    } else if(mode==='consistency') {
      if(pos.closed){target='inconsistent';reason='주어진 문장의 집합에서 출발한 모든 가지가 닫혔습니다.';}
      else if(pos.witness||(pos.open&&!q.requireModel)){target='consistent';reason='주어진 문장이 동시에 참일 수 있는 가지를 확인했습니다.';}
    } else if(mode==='equivalence') {
      if(pos.closed){target='equivalent';reason='두 식의 진리값이 다르다고 가정한 모든 가지가 닫혔습니다.';}
      else if(pos.witness){target='different';reason='직접 구성한 모델에서 두 문장의 진리값이 다릅니다.';}
    } else if(pos.closed) {target='valid';reason='전제와 결론의 부정을 함께 참으로 만드는 가지가 모두 닫혔습니다.';}
    else if(pos.witness) {target='invalid';reason='입력한 모델에서 모든 전제가 참이고 결론이 거짓입니다.';}
    if(target && choice===target) return {status:'correct',fraction:1,reason};
    if(target) return {status:'partial',fraction:.75,reason:'나무의 근거가 완성되었습니다. 선택한 최종 판정을 확인하세요.'};
    const fraction=Math.min(.55,(manualStart ? .15 : 0)+(actions.some(a=>a.kind==='expand') ? .2 : 0)+(actions.some(a=>a.kind==='close'||a.kind==='open') ? .2 : 0));
    if(pos.open&&(mode==='validity'||mode==='equivalence'||q.requireModel)) reason='열린 가지를 찾았습니다. 이 가지의 모델을 구성해 해석을 검사하세요.';
    else if(mode==='infinite') reason='무한히 자라는 경우 같은 보편 양화 문장을 새로 등장한 서로 다른 두 항으로 예화해 반복을 보이세요. 유한한 경우에는 가지 판정을 마치세요.';
    else reason='시작 문장, 분해, 가지 판정 중 완료한 단계에 부분점수를 부여했습니다.';
    return {status:fraction?'partial':'incorrect',fraction,reason};
  }

  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const option = (value,label,selected) => '<option value="'+esc(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+esc(label)+'</option>';
  const button = (act,label,style='') => '<button type="button" data-tt-act="'+act+'" class="tt-btn '+style+'">'+esc(label)+'</button>';
  const selector = (field,label,options) => '<label class="tt-label"><span>'+esc(label)+'</span><select data-tt-field="'+field+'">'+options+'</select></label>';
  const input = (field,label,value='',placeholder='') => '<label class="tt-label"><span>'+esc(label)+'</span><input type="text" autocomplete="off" spellcheck="false" data-tt-field="'+field+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"></label>';
  const toolbar = '<div class="tt-keyboard" aria-label="논리 기호 키보드">'+['∀','∃','~','&','∨','→','⇔','=','≠','(',')'].map(k=>'<button type="button" data-tt-key="'+esc(k)+'" aria-label="'+esc(k)+' 삽입">'+esc(k)+'</button>').join('')+'</div>';
  const tabNames={positive:'문장 S',negative:'부정 ~S',main:'진리나무'};
  const stateNames={working:'작성 중',closed:'× 닫힘',open:'○ 열림',witness:'○ 모델 검증'};
  function emptyModel(size) {
    return {domain:Array.from({length:size},(_,i)=>String(i+1)),constants:{},functions:{},predicates:{}};
  }
  function assess(q,draft) {
    try {return grade(q,draft);}
    catch(e) {return {status:'review',fraction:0,reason:'저장된 나무를 다시 검증할 수 없습니다. '+e.message};}
  }
  function describe(draft) {
    if(!draft?.docs) return '작성한 진리나무가 없습니다.';
    const out=[];
    for(const [phase,doc] of Object.entries(draft.docs)) {
      const initial=doc.initial||doc.buffer?.roots?.filter(Boolean)||[];
      if(!initial.length) continue;
      const acts=doc.actions||[];
      out.push((tabNames[phase]||'진리나무')+' 시작식 '+initial.join(', '));
      const count=kind=>acts.filter(a=>a.kind===kind).length;
      out.push('분해 '+count('expand')+'회 · 분기 '+acts.filter(a=>a.groups?.length===2).length+'회 · 닫힌 가지 '+count('close')+'개 · 열린 표시 '+count('open')+'개');
      for(const a of acts.filter(a=>a.kind==='model')) {
        const m=a.model,k=Object.entries(m.constants||{}).map(([n,v])=>n+'='+v);
        const p=Object.entries(m.predicates||{}).map(([n,ts])=>n+'={'+ts.map(t=>t.length?'⟨'+t.join(',')+'⟩':'참').join(', ')+'}');
        const f=Object.entries(m.functions||{}).map(([n,t])=>n+'={'+Object.entries(t).map(([i,v])=>i+'↦'+v).join(', ')+'}');
        out.push('가지 '+a.branch+' 모델 · D={'+m.domain.join(',')+'} · '+[...k,...p,...f].join(', '));
      }
    }
    const answers={valid:'타당함',invalid:'타당하지 않음',true:'필연적 참',false:'필연적 거짓',contingent:'우연적 참',consistent:'일관적',inconsistent:'비일관적',equivalent:'동치',different:'동치가 아님',yes:'무한히 자람',no:'유한하게 종료'};
    if(draft.orderDomain||draft.orderRelation) out.push('무한 모델 '+({N:'자연수',Z:'정수'}[draft.orderDomain]||'미선택')+' · Rxy '+({lt:'x<y',gt:'x>y',le:'x≤y',eq:'x=y'}[draft.orderRelation]||'미선택'));
    out.push('최종 판정 '+(answers[draft.choice]||'미선택'));
    return out.join('\n');
  }
  function mount(container,q,opts={}) {
    const mode=q.treeTask||'validity', phases=mode==='classification'?['positive','negative']:['main'];
    const d=JSON.parse(JSON.stringify(opts.draft||{}));
    if(!d.docs || typeof d.docs!=='object') d.docs={};
    if(!phases.includes(d.phase)) d.phase=phases[0];
    d.choice=d.choice||'';
    let notice='',tone='',activeField='',board=null,ctx=null,initialLabels=new Map();
    const doc=()=>d.docs[d.phase];
    function prepare() {
      for(const p of phases) {
        const expected=roots(q,p);
        if(!d.docs[p]) d.docs[p]={actions:[]};
        const part=d.docs[p];
        if(!Array.isArray(part.actions)) part.actions=[];
        if(!part.buffer) part.buffer={};
        if(!part.buffer.roots) part.buffer.roots=expected.map(()=>'');
        if(!part.directRowsVersion) {
          for(const buffer of [part.buffer,...Object.values(part.buffer.branchInputs||{})]) {
            if(buffer.shape==='linear'&&buffer.right){buffer.parkedRight=buffer.right;buffer.right='';}
          }
          part.directRowsVersion=1;
        }
        part.selected=part.selected||1; part.tool=part.tool||'expand';
        if(!opts.exam && !part.initial && !part.manualEntry && !part.buffer.roots.some(Boolean)) {
          part.initial=expected.map(L().print);part.autoStart=true;
        }
      }
    }
    function save(){opts.onDraft?.(JSON.parse(JSON.stringify(d)));}
    function alert(text,kind='ok'){notice=text;tone=kind;}
    function formFocus() {
      const active=document.activeElement;
      if(container.contains(active)&&active.matches('input[type=text],textarea')) return active;
      const field=container.querySelector('[data-tt-field="'+activeField+'"]');
      if(field?.matches('input,textarea')) return field;
      return container.querySelector('.tt-inline input[type=text],.tt-entry input[type=text],.tt-entry textarea');
    }
    const branchFields=['row','rule','shape','left','right','parkedRight','term','other','closeRow','closeOther'];
    function selectBranch(id) {
      const p=doc(),buf=p.buffer;
      if(p.selected===id) return;
      buf.branchInputs??={};
      buf.branchInputs[p.selected]=Object.fromEntries(branchFields.map(k=>[k,buf[k]||'']));
      for(const k of branchFields) buf[k]=buf.branchInputs[id]?.[k]||'';
      p.selected=id;
      save();
    }
    function refreshBoard() {
      board=replay(q,d.phase,doc());
      if(!board) {ctx=null;return;}
      const original=roots(q,d.phase).map((f,i)=>{
        const tag=mode==='validity'?(i===(q.premises||[]).length?'~C':'P'+(i+1)):mode==='classification'?(d.phase==='negative'?'~S':'S'):mode==='equivalence'?'~(S⇔T)':'SM';
        return {f,tag};
      });
      initialLabels=new Map();
      for(const r of board.rows) {
        if(r.source!=null) break;
        const i=original.findIndex(item=>L().same(r.ast,item.f));
        if(i>=0) initialLabels.set(r.id,original.splice(i,1)[0].tag);
      }
      let b=board.branches[doc().selected-1];
      if(!b || b.children.length) {b=board.branches.find(x=>!x.children.length&&x.state==='working')||board.branches.find(x=>!x.children.length); selectBranch(b.id);}
      ctx=scope(board,b.id);
    }
    function availableRow(r) {
      const kind=ruleFor(r.ast);
      if(!kind) return false;
      const steps=ctx.steps.filter(s=>s.row===r.id);
      if(kind==='eq') return termKey(r.ast.a)!==termKey(r.ast.b);
      if(kind==='all') return !steps.length||[...ctx.sig.terms.keys()].some(k=>!steps.some(s=>s.term===k));
      return !steps.length;
    }
    function workingTip(id) {
      const b=board.branches[id-1];
      if(!b.children.length) return b.state==='working'?id:null;
      for(const k of b.children) {const found=workingTip(k);if(found) return found;}
      return null;
    }
    function chart(id) {
      const b=board.branches[id-1], selected=ctx.branch.id===id;
      const locSteps=ctx.steps, visible=new Set(ctx.rows.map(r=>r.id));
      const rows=b.rows.map(n=>{
        const r=board.rows[n-1];
        const used=visible.has(n)?locSteps.filter(s=>s.row===n):[];
        let flag='';
        if(r.ast.k==='all' && used.length) flag=used.map(s=>esc(s.term)).join(', ');
        else if(used.length && r.ast.k!=='eq') flag='✓';
        const from=r.source ? r.source+' · '+(ruleLabels[r.rule]||r.rule).split(' · ')[0] : initialLabels.get(n)||'시작';
        const cells='<span class="tt-no">'+n+'</span><span class="tt-formula">'+esc(L().print(r.ast))+'</span><span class="tt-cite">'+esc(from)+'</span>'+(flag?'<span class="tt-used" title="선택한 가지 기준">'+flag+'</span>':'');
        const p=doc(),buf=p.buffer;
        const editing=ctx.branch.state==='working' && ['expand','close'].includes(p.tool);
        const canSelect=editing&&visible.has(n) || (!visible.has(n)&&workingTip(b.id));
        if(!canSelect) return '<div class="tt-line">'+cells+'</div>';
        const fields=p.tool==='close'?[buf.closeRow,buf.closeOther]:[buf.row], chosen=fields.some(value=>Number(value)===n);
        return '<button type="button" class="tt-line tt-line-pick" data-tt-row="'+n+'" data-tt-node="'+b.id+'" aria-label="'+n+'행 '+esc(L().print(r.ast))+' 선택" aria-pressed="'+(chosen&&visible.has(n))+'">'+cells+'</button>';
      }).join('');
      const end=b.children.length ? '' : '<button type="button" data-tt-branch="'+b.id+'" class="tt-leaf '+(selected?'selected ':'')+b.state+'" aria-pressed="'+selected+'">가지 '+b.id+' · '+stateNames[b.state]+(b.closure?' ('+b.closure.join(', ')+')':'')+'</button>';
      const editor=selected&&!b.children.length?actionForm():'';
      return '<div class="tt-node" data-tt-node-box="'+b.id+'"><div class="tt-segment '+(selected?'selected-branch':'')+'">'+rows+end+'</div>'+editor+(b.children.length?'<div class="tt-fork">'+b.children.map(k=>'<div class="tt-arm">'+chart(k)+'</div>').join('')+'</div>':'')+'</div>';
    }
    function entryForm() {
      const part=doc(),buf=part.buffer;
      return '<section class="tt-entry"><h4>시작 문장 작성</h4>'+
        buf.roots.map((v,i)=>{
          let label='문장 '+(i+1);
          if(mode==='validity') label=i===(q.premises||[]).length?'결론 전체의 부정':'전제 '+(i+1);
          if(mode==='classification') label=d.phase==='positive'?'문장 자체':'문장 전체의 부정';
          if(mode==='equivalence') label='두 문장의 쌍조건문 전체의 부정';
          return input('root'+i,label,v,'논리식 입력');
        }).join('')+toolbar+'<div class="tt-entry-mode">'+button('start','시작식 확인 · 나무 시작','tt-primary')+(!opts.exam?button('autostart','제시된 시작식으로 그리기'):'')+'</div></section>';
    }
    function rowOptions(selected,none='행 선택',rows=ctx.rows) {
      return option('',none,selected)+rows.map(r=>option(r.id,r.id+'행  '+L().print(r.ast),selected)).join('');
    }
    function pathPanel() {
      const statuses=ctx.rows.map(r=>{
        const steps=ctx.steps.filter(s=>s.row===r.id), kind=ruleFor(r.ast);
        let status='';
        if(kind==='all'&&steps.length) status=steps.map(s=>s.term).join(', ')+' 사용';
        else if(steps.length) status=kind==='eq'?'교체 '+steps.length+'회':'✓ 분해';
        else if(!opts.exam) status=kind==='eq'?'동일성':kind?'미분해':'단순 문장';
        return '<div class="tt-path-row"><span class="tt-no">'+r.id+'</span><span class="tt-formula">'+esc(L().print(r.ast))+'</span><small>'+esc(status)+'</small></div>';
      });
      return '<details class="tt-path" '+(doc().pathOpen?'open':'')+'><summary>가지 '+ctx.branch.id+'의 행 '+ctx.rows.length+'개</summary>'+statuses.join('')+'</details>';
    }
    function draftRows(side) {
      return String(doc().buffer[side]||'').split(/\r?\n/);
    }
    function armFields(side) {
      const values=draftRows(side);
      const caption=side==='left'?'같은 가지 / 왼쪽':'오른쪽 · 분기할 때';
      const rows=values.map((v,i)=>{
        const name=side+(i+1), label=caption+' '+(i+1)+'번째 문장';
        return '<div class="tt-draft-row"><span aria-hidden="true">'+(i+1)+'</span><input type="text" autocomplete="off" spellcheck="false" aria-label="'+label+'" data-tt-field="'+side+i+'" value="'+esc(v)+'" placeholder="논리식 입력">'+(values.length>1?'<button type="button" class="tt-btn" data-tt-rem="'+name+'" aria-label="'+label+' 빼기">−</button>':'')+'</div>';
      }).join('');
      return '<div class="tt-draft-arm" data-tt-arm="'+side+'"><strong>'+caption+'</strong>'+rows+'<button type="button" class="tt-btn" data-tt-add="'+side+'" aria-label="'+caption+' 문장 한 줄 추가">＋ 문장</button></div>';
    }
    function modelForm() {
      const buf=doc().buffer,m=buf.models?.[ctx.branch.id]||emptyModel(2), dom=m.domain;
      const selectDom=(label,attr,val)=>'<label class="tt-label"><span>'+esc(label)+'</span><select '+attr+'>'+option('','대상 선택',val)+dom.map(x=>option(x,x,val)).join('')+'</select></label>';
      let html=selector('domain','도메인 크기',[1,2,3,4,5,6].map(n=>option(n,n+'개 · {'+Array.from({length:n},(_,i)=>i+1).join(', ')+'}',dom.length)).join(''));
      if(ctx.sig.constants.size) html+='<div class="tt-minihead">이름의 해석</div><div class="tt-model-grid">'+[...ctx.sig.constants].map(k=>selectDom(k,'data-tt-const="'+esc(k)+'"',m.constants[k])).join('')+'</div>';
      if(ctx.sig.predicates.size) html+='<div class="tt-minihead">참이 되는 술어의 외연</div><p class="tt-help">선택한 순서쌍이나 대상만 참입니다. 0항 문장은 체크로 진리값을 정합니다.</p>';
      for(const [name,n] of ctx.sig.predicates) {
        const items=m.predicates[name]||[];
        if(!n) {html+='<label class="tt-zero"><input type="checkbox" data-tt-zero="'+esc(name)+'" '+(items.length?'checked':'')+'>'+esc(name)+' 참</label>';continue;}
        html+='<div class="tt-pred"><strong>'+esc(name)+'</strong> <span class="tt-ext">{'+items.map(t=>'⟨'+esc(t.join(', '))+'⟩').join(', ')+'}</span><div class="tt-tuple">'+Array.from({length:n},(_,i)=>'<select aria-label="'+esc(name)+' '+(i+1)+'번째 대상" data-tt-tuple="'+esc(name)+'">'+dom.map(v=>option(v,v,'')).join('')+'</select>').join('')+'<button type="button" class="tt-btn" data-tt-addtuple="'+esc(name)+'">추가</button><button type="button" class="tt-btn" data-tt-deltuple="'+esc(name)+'">제거</button></div></div>';
      }
      for(const [name,n] of ctx.sig.functions) {
        html+='<div class="tt-minihead">함수 '+esc(name)+'의 값</div>';
        if(dom.length**n>216||n>10) {html+='<p>입력 조합이 많습니다. 도메인 크기를 줄이세요.</p>';continue;}
        html+='<div class="tt-model-grid">'+tuples(dom,n).map(t=>selectDom(name+'('+t.join(', ')+')','data-tt-fn="'+esc(name)+'" data-tt-t="'+esc(t.join(','))+'"',m.functions[name]?.[t.join(',')])).join('')+'</div>';
      }
      return html+button('model','이 가지에서 모델 검사','tt-primary');
    }
    function actionForm() {
      const p=doc(), buf=p.buffer, b=ctx.branch;
      if(b.state==='closed'||b.state==='witness') return '';
      const available=b.state==='open'?['model']:['expand','close','open','model'];
      if(!available.includes(p.tool)) p.tool=available[0];
      const labels={expand:'분해',close:'× 닫기',open:'○ 열기',model:'모델'};
      const tabs='<div class="tt-tools tt-inline-tools">'+available.map(key=>'<button type="button" data-tt-tool="'+key+'" class="tt-btn '+(p.tool===key?'tt-chosen':'')+'" aria-pressed="'+(p.tool===key)+'">'+labels[key]+'</button>').join('')+'</div>';
      let html='';
      if(p.tool==='expand') {
        const pending=ctx.rows.filter(availableRow);
        if(!pending.length) return '<section class="tt-inline tt-entry" data-tt-editor-for="'+b.id+'">'+tabs+'<p class="tt-help">이 가지에서 새로 분해할 행이 없습니다. 가지 판정이나 모델 구성을 선택하세요.</p></section>';
        html+='<div class="tt-row">'+selector('row','분해할 행',rowOptions(buf.row,'그림에서 행 선택',pending))+selector('rule','규칙',option('','규칙 선택',buf.rule)+Object.entries(ruleLabels).map(([k,v])=>option(k,v,buf.rule)).join(''))+'</div>';
        if(buf.rule==='all'||buf.rule==='ex') html+=input('term',buf.rule==='ex'?'새 이름':'사용할 이름 또는 닫힌 항',buf.term,'a');
        if(buf.rule==='eq') html+=selector('other','동일성으로 교체할 행',rowOptions(buf.other));
        const two=buf.shape==='split'||Boolean(buf.right?.trim());
        const shape=(k,v,on)=>'<button type="button" class="tt-btn '+(on?'tt-chosen':'')+'" data-tt-shape="'+k+'" aria-pressed="'+on+'">'+v+'</button>';
        html+='<div class="tt-shape-picks">'+shape('linear','이어 쓰기',!two)+shape('split','두 가지',two)+'</div><div class="tt-draft-branches '+(two?'tt-split':'tt-linear')+'">'+armFields('left')+armFields('right')+'</div>'+toolbar+button('apply','분해 확인 · 추가','tt-primary');
      } else if(p.tool==='close') {
        html+='<p class="tt-help">그림에서 모순인 두 행을 차례로 누르세요. t≠t 또는 ⊥ 한 행도 선택할 수 있습니다.</p><div class="tt-row">'+selector('closeRow','첫 번째 행',rowOptions(buf.closeRow))+selector('closeOther','두 번째 행',rowOptions(buf.closeOther,'없음 · 한 행으로 닫기'))+'</div>'+button('close','선택한 행으로 닫기','tt-primary');
      } else if(p.tool==='open') {
        html+='<p class="tt-help">현재 가지에 남은 분해, 대체예, 모순이 있는지 확인한 뒤 열린 가지로 표시합니다.</p>'+button('open','열린 가지로 표시','tt-primary');
      }
      return '<section class="tt-inline tt-entry" data-tt-editor-for="'+b.id+'">'+tabs+html+'</section>';
    }
    function render(reveal=false) {
      const oldCanvas=container.querySelector('.tt-canvas');
      const scroll=oldCanvas?[oldCanvas.scrollLeft,oldCanvas.scrollTop]:[0,0];
      refreshBoard();
      const phasesBar=phases.length>1?'<div class="tt-tools">'+phases.map(p=>'<button type="button" data-tt-phase="'+p+'" class="tt-btn '+(p===d.phase?'tt-chosen':'')+'" aria-pressed="'+(p===d.phase)+'">'+tabNames[p]+'</button>').join('')+'</div>':'';
      const choices={classification:[['true','필연적 참'],['false','필연적 거짓'],['contingent','우연적 참']],infinite:[['yes','무한히 자람'],['no','유한하게 종료']],consistency:[['consistent','일관적'],['inconsistent','비일관적']],equivalence:[['equivalent','동치'],['different','동치가 아님']],validity:[['valid','타당함'],['invalid','타당하지 않음']]};
      const helpers={classification:'필연적 참·거짓은 한쪽 나무의 폐쇄로, 우연적 참은 양쪽의 열린 가지로 보입니다.',infinite:'새로 생긴 이름이나 함수 항으로 다시 예화해 반복 구조를 확인하세요.',consistency:'주어진 문장들을 한 가지에 적고 동시에 참일 수 있는지 확인하세요.',equivalence:'두 식을 쌍조건문으로 연결하고 전체를 부정한 나무로 시작하세요.',validity:'전제와 결론의 부정에서 시작합니다. 타당하지 않다면 열린 가지를 만족하는 반례 모델도 만드세요.'};
      const muted=opts.exam?'':'<details class="tt-guide"><summary>나무 작성 방법</summary><p class="tt-help">'+helpers[mode]+'</p></details>';
      const order=q.orderModel&&d.choice==='yes'?'<div class="tt-row tt-order">'+selector('orderDomain','무한 모델의 도메인',option('','집합 선택',d.orderDomain)+option('N','자연수',d.orderDomain)+option('Z','정수',d.orderDomain))+selector('orderRelation','R(x, y)의 해석',option('','관계 선택',d.orderRelation)+[['lt','x < y'],['gt','x > y'],['le','x ≤ y'],['eq','x = y']].map(([k,v])=>option(k,v,d.orderRelation)).join(''))+'</div>':'';
      const leaves=board?.branches.filter(b=>!b.children.length)||[];
      const picker=leaves.length>1?selector('branch','작업할 가지',leaves.map(b=>option(b.id,'가지 '+b.id+' · '+stateNames[b.state],doc().selected)).join('')):'';
      const canUndo=doc().actions.length||doc().initial&&!doc().autoStart;
      const bar=board?'<div class="tt-actions tt-entry-mode">'+picker+(!opts.exam&&!doc().actions.length&&doc().autoStart?button('manual','시작식 직접 쓰기'):'')+'<button type="button" data-tt-act="undo" class="tt-btn" '+(canUndo?'':'disabled')+'>직전 작업 되돌리기</button></div>':'';
      const canvas=board?'<div class="tt-canvas" role="region" aria-label="진리나무 그림" tabindex="0">'+chart(1)+'</div>':'';
      const model=board&&doc().tool==='model'&&!['closed','witness'].includes(ctx.branch.state)?'<section class="tt-entry tt-model"><h4>가지 '+ctx.branch.id+'의 모델</h4>'+modelForm()+'</section>':'';
      const work=board?bar+canvas+pathPanel()+model:entryForm();
      const verdict=selector('choice','최종 판정',option('','판정을 선택하세요',d.choice)+(choices[mode]||choices.validity).map(([v,l])=>option(v,l,d.choice)).join(''));
      container.innerHTML='<div class="tt-editor"><div class="tt-heading"><h3>진리나무 작업지</h3><span>'+esc(tabNames[d.phase])+'</span></div>'+muted+phasesBar+work+'<div data-tt-message role="status" aria-live="polite" class="tt-message '+tone+'">'+esc(notice)+'</div><div class="tt-final">'+verdict+order+button('grade',opts.exam?'답안 저장':'나무 채점','tt-primary')+'</div></div>';
      const paths=container.querySelector('.tt-path');
      if(paths) paths.ontoggle=()=>{if(paths.isConnected&&doc().pathOpen!==paths.open){doc().pathOpen=paths.open;save();}};
      const pane=container.querySelector('.tt-canvas');
      if(pane) {
        pane.scrollLeft=scroll[0];pane.scrollTop=scroll[1];
        if(reveal && ctx) {
          const target=container.querySelector('[data-tt-branch="'+ctx.branch.id+'"]');
          const t=target?.getBoundingClientRect(),p=pane.getBoundingClientRect();
          if(t && (t.left<p.left+10||t.right>p.right-10)) pane.scrollLeft+=t.left+(t.width/2)-p.left-(p.width/2);
        }
      }
    }
    function getModel() {
      const buf=doc().buffer; buf.models??={};
      return buf.models[ctx.branch.id]??=emptyModel(2);
    }
    function updateField(field,value) {
      const b=doc().buffer;
      if(/^root\d+$/.test(field)) b.roots[Number(field.slice(4))]=value;
      else if(/^(left|right)\d+$/.test(field)) {
        const [,side,index]=field.match(/^(left|right)(\d+)$/),rows=draftRows(side);
        rows[Number(index)]=value;b[side]=rows.join('\n');
      }
      else if(field==='choice') d.choice=value;
      else if(field==='orderDomain'||field==='orderRelation') d[field]=value;
      else if(field==='domain') {
        const m=getModel(), domain=emptyModel(Number(value)).domain; m.domain=domain;
        for(const [k,v] of Object.entries(m.constants)) if(!domain.includes(v)) delete m.constants[k];
        for(const [k,ts] of Object.entries(m.predicates)) m.predicates[k]=ts.filter(t=>t.every(v=>domain.includes(v)));
        for(const t of Object.values(m.functions)) for(const [key,v] of Object.entries(t)) if(!domain.includes(v)||!key.split(',').every(x=>domain.includes(x))) delete t[key];
      } else b[field]=value;
      save();
    }
    function attachAction(action) {
      perform(board,action);
      const p=doc(),buf=p.buffer; p.actions.push(action);
      if(action.kind==='expand') {
        for(const k of ['left','right','parkedRight','term','rule','row','other','shape']) buf[k]='';
        const children=board.branches[action.branch-1].children;
        if(children.length) selectBranch(children[0]);
      }
      if(action.kind==='close'){buf.closeRow='';buf.closeOther='';}
      alert(opts.exam?'조작을 저장했습니다.':action.kind==='model'?'이 모델에서 선택한 가지의 모든 문장이 참입니다.':'가지에 반영했습니다.');
    }
    function invoke(act) {
      const p=doc(),buf=p.buffer;
      if(act==='start') {setup(q,d.phase,buf.roots);p.initial=buf.roots.slice();p.autoStart=false;p.manualEntry=true;alert('시작 문장을 기록했습니다.');}
      else if(act==='manual' && !opts.exam && !p.actions.length) {
        delete p.initial;p.autoStart=false;p.manualEntry=true;alert('');
      } else if(act==='autostart' && !opts.exam && !p.actions.length) {
        p.initial=roots(q,d.phase).map(L().print);p.autoStart=true;p.manualEntry=false;alert('');
      }
      else if(act==='undo') {
        if(p.actions.length) {
          const last=p.actions.pop();
          selectBranch(last.branch);
          const previous=replay(q,d.phase,p);
          if(buf.branchInputs) for(const id of Object.keys(buf.branchInputs)) if(!previous.branches[Number(id)-1]) delete buf.branchInputs[id];
          if(buf.models) for(const id of Object.keys(buf.models)) if(!previous.branches[Number(id)-1]) delete buf.models[id];
          p.tool=last.kind;
          if(last.kind==='expand'){
            buf.row=String(last.row);buf.rule=last.rule;buf.other=last.other?String(last.other):'';
            buf.term=last.term||'';buf.shape=last.groups.length===2?'split':'linear';
            buf.left=last.groups[0].join('\n');buf.right=last.groups[1]?.join('\n')||'';
          } else if(last.kind==='close') {buf.closeRow=String(last.row);buf.closeOther=last.other?String(last.other):'';}
        } else if(!p.autoStart) {delete p.initial;p.manualEntry=true;}
        alert('직전 조작을 취소했습니다.');
      } else if(act==='apply') {
        const splitLines=s=>String(s||'').split(/[;；\r\n]+/).map(v=>v.trim()).filter(Boolean);
        const left=splitLines(buf.left),right=splitLines(buf.right);
        if(!buf.row||!buf.rule||!left.length) fail('분해할 행, 적용할 규칙, 추가할 문장을 모두 입력하세요.');
        if(buf.shape==='split'&&!right.length) fail('두 가지로 나눌 때는 오른쪽 문장도 입력하세요.');
        attachAction({kind:'expand',branch:p.selected,row:Number(buf.row),other:Number(buf.other),rule:buf.rule,term:buf.term||'',groups:right.length?[left,right]:[left]});
      } else if(act==='close') attachAction({kind:'close',branch:p.selected,row:Number(buf.closeRow),other:Number(buf.closeOther)});
      else if(act==='open') attachAction({kind:'open',branch:p.selected});
      else if(act==='model') attachAction({kind:'model',branch:p.selected,model:JSON.parse(JSON.stringify(getModel()))});
      else if(act==='grade') {
        save();
        const g=assess(q,d);alert(opts.exam?'답안을 저장했습니다.':g.reason,opts.exam||g.status==='correct'?'ok':'warn');
        opts.onGrade?.(g);return;
      }
      save();
    }
    container.oninput=e=>{
      const field=e.target.dataset.ttField;
      if(field&&e.target.matches('input,textarea')) {
        updateField(field,e.target.value);
        if(/^right\d+$/.test(field)) syncShape();
      }
    };
    function syncShape() {
      const buf=doc().buffer,two=buf.shape==='split'||Boolean(buf.right?.trim());
      const branches=container.querySelector('.tt-draft-branches');
      if(branches){branches.classList.toggle('tt-split',two);branches.classList.toggle('tt-linear',!two);}
      for(const el of container.querySelectorAll('[data-tt-shape]')){
        const selected=(el.dataset.ttShape==='split')===two;
        el.classList.toggle('tt-chosen',selected);el.setAttribute('aria-pressed',String(selected));
      }
    }
    function focusField(name) {container.querySelector('[data-tt-field="'+name+'"]')?.focus({preventScroll:true});}
    function chooseRow(n,node) {
      const p=doc(),buf=p.buffer;
      if(!ctx.rows.some(r=>r.id===n)) {
        if(p.tool==='close' && buf.closeRow && ctx.branch.state==='working') fail('서로 다른 가지의 행으로 모순을 만들 수 없습니다. 다른 가지에서 시작하려면 그 끝가지를 먼저 선택하세요.');
        const tip=workingTip(node);
        if(!tip) return;
        selectBranch(tip);ctx=scope(board,tip);
        if(!['expand','close'].includes(p.tool)) p.tool='expand';
      }
      const row=rowIn(ctx,n);
      if(p.tool!=='close' && !availableRow(row)) {
        p.tool='close';buf.closeRow=String(n);buf.closeOther='';
        alert('');save();return;
      }
      if(p.tool==='close') {
        const id=String(n);
        if(!buf.closeRow||buf.closeOther) {
          buf.closeRow=id;buf.closeOther='';
          if(contradictory(row.ast)) {attachAction({kind:'close',branch:p.selected,row:n,other:0});save();return;}
        } else if(String(buf.closeRow)===id) {buf.closeRow='';}
        else {
          attachAction({kind:'close',branch:p.selected,row:Number(buf.closeRow),other:n});save();return;
        }
      } else buf.row=String(n);
      alert('');save();
    }
    function addLine(side,index) {
      const buf=doc().buffer,rows=draftRows(side);
      rows.splice(index+1,0,'');buf[side]=rows.join('\n');save();render();focusField(side+(index+1));
    }
    if(container.ttFocusHandler) container.removeEventListener('focusin',container.ttFocusHandler);
    container.ttFocusHandler=e=>{if(e.target.matches('input[type=text],textarea')) activeField=e.target.dataset.ttField||'';};
    container.addEventListener('focusin',container.ttFocusHandler);
    container.onchange=e=>{
      const t=e.target,data=t.dataset;
      if(data.ttField && t.matches('select')) {
        if(data.ttField==='branch') {selectBranch(Number(t.value));alert('');render(true);focusField('branch');return;}
        updateField(data.ttField,t.value);
        if(['rule','domain','row','closeRow','closeOther'].includes(data.ttField)||(data.ttField==='choice'&&q.orderModel)) {render();focusField(data.ttField);}
      } else if(data.ttConst){ getModel().constants[data.ttConst]=t.value;save(); }
      else if(data.ttFn){ const m=getModel();m.functions[data.ttFn]??={};m.functions[data.ttFn][data.ttT]=t.value;save(); }
      else if(data.ttZero){getModel().predicates[data.ttZero]=t.checked?[[]]:[];save();}
    };
    container.onclick=e=>{
      const t=e.target.closest('button');if(!t||!container.contains(t)) return;
      const x=t.dataset; let rerender=true,focusName='',reveal=false;
      try {
        if(x.ttKey) {
          const field=formFocus();
          if(field) {const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;field.setRangeText(x.ttKey,start,end,'end');field.focus();updateField(field.dataset.ttField,field.value);}
          return;
        } else if(x.ttAct) {
          invoke(x.ttAct);reveal=['apply','undo','start','autostart'].includes(x.ttAct);
          if(x.ttAct==='manual') focusName='root0';
          if(x.ttAct==='grade' && !container.querySelector('.tt-editor'))return;
        }
        else if(x.ttPhase){d.phase=x.ttPhase;activeField='';alert('');save();reveal=true;}
        else if(x.ttBranch) {selectBranch(Number(x.ttBranch));alert('');reveal=true;}
        else if(x.ttRow) {
          chooseRow(Number(x.ttRow),Number(x.ttNode));reveal=true;
          if(doc().tool==='expand') focusName='rule';
        }
        else if(x.ttShape) {
          const buf=doc().buffer;
          if(x.ttShape==='linear') {if(buf.right)buf.parkedRight=buf.right;buf.right='';}
          else if(!buf.right&&buf.parkedRight) {buf.right=buf.parkedRight;buf.parkedRight='';}
          buf.shape=x.ttShape;alert('');save();focusName=x.ttShape==='split'?'right0':'left0';
        }
        else if(x.ttAdd) {addLine(x.ttAdd,draftRows(x.ttAdd).length-1);return;}
        else if(x.ttRem) {
          const [,side,num]=x.ttRem.match(/^(left|right)(\d+)$/),rows=draftRows(side),i=Number(num)-1;
          rows.splice(i,1);doc().buffer[side]=rows.join('\n');save();focusName=side+Math.min(i,rows.length-1);
        }
        else if(x.ttTool) {doc().tool=x.ttTool;alert('');save();}
        else if(x.ttAddtuple||x.ttDeltuple) {
          const name=x.ttAddtuple||x.ttDeltuple, m=getModel();
          const tuple=[...container.querySelectorAll('[data-tt-tuple]')].filter(el=>el.dataset.ttTuple===name).map(el=>el.value);
          const list=m.predicates[name]||[],find=list.findIndex(t=>t.join(',')===tuple.join(','));
          if(x.ttAddtuple&&find<0) list.push(tuple);
          if(x.ttDeltuple&&find>=0) list.splice(find,1);
          m.predicates[name]=list;save();
        } else rerender=false;
      } catch(err) {
        if(!opts.exam) opts.onMistake?.(err.message);
        alert(opts.exam?'현재 입력으로는 이 조작을 적용할 수 없습니다.':err.message,'warn');
      }
      if(rerender) {render(reveal);if(focusName)focusField(focusName);}
    };
    container.onkeydown=e=>{
      if(e.isComposing||e.key!=='Enter') return;
      const field=e.target.dataset.ttField||'',row=field.match(/^(left|right)(\d+)$/);
      if(row&&e.shiftKey&&!e.ctrlKey&&!e.metaKey) {e.preventDefault();addLine(row[1],Number(row[2]));return;}
      if(e.ctrlKey||e.metaKey||row || /^root\d+$/.test(field) || field==='term') {
        const target=e.target.closest('.tt-final')?container.querySelector('[data-tt-act="grade"]'):e.target.closest('.tt-entry')?.querySelector('.tt-primary')||container.querySelector('.tt-entry .tt-primary');
        if(target){e.preventDefault();target.click();}
      }
    };
    container.onpaste=e=>{
      const el=e.target,field=el.dataset.ttField||'',match=field.match(/^(left|right)(\d+)$/);
      const text=e.clipboardData?.getData('text/plain')||'';
      if(!match||!/[\r\n]/.test(text)) return;
      e.preventDefault();
      const [,side,num]=match,i=Number(num),rows=draftRows(side);
      const left=el.value.slice(0,el.selectionStart??el.value.length),right=el.value.slice(el.selectionEnd??el.value.length);
      const pasted=(left+text+right).split(/\r\n|\r|\n/);
      rows.splice(i,1,...pasted);doc().buffer[side]=rows.join('\n');save();render();focusField(side+(i+pasted.length-1));
    };
    try {prepare();render();}
    catch(err) {container.innerHTML='<div class="tt-message warn" role="alert">'+esc('진리나무를 열 수 없습니다. '+err.message)+'</div>';}
  }
  globalThis.Tree={mount,assess,describe,setup,perform,replay,scope,openProblem,validateModel,ruleFor,children,roots,growth,contradictory,ruleLabels};
})();
