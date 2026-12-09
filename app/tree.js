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
  function parseSentence(s,context) {
    const raw=String(s || '');
    const f=context ? L().parseInContext(raw,context) : L().parse(raw);
    if (L().free(f).size) fail('자유 변항이 남아 있습니다. 가지에는 모든 변항이 구속된 문장을 적으세요.');
    return f;
  }
  function roots(q, phase) {
    const ps = (q.premises || []).map(s=>parseSentence(s));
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
    const expected=roots(q,phase), actual=initial.map(s=>parseSentence(s,expected));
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
      if(rule==='ex' && (t.args.length || ctx.sig.constants.has(tk))) fail('∃ 규칙은 이 가지에서 처음 쓰는 새 이름을 요구합니다. 기존 이름이나 함수 항을 증인으로 쓸 수 없습니다.');
      if(rule==='all' && ctx.sig.terms.size && !ctx.sig.terms.has(tk)) fail('∀ 규칙에는 이 가지에 등장한 이름 또는 닫힌 항을 선택하세요.');
      if(rule==='all' && !ctx.sig.terms.size && t.args.length) fail('가지에 이름이 없을 때는 우선 새 이름 하나를 도입하세요.');
      if(rule==='all' && prior.some(s=>s.term===tk)) fail('이 보편 양화 문장은 이미 같은 항으로 예화했습니다.');
    }
    if(!Array.isArray(a.groups)||a.groups.length<1||a.groups.length>2||a.groups.some(g=>!Array.isArray(g))) fail('같은 가지에 적을지 두 가지로 나눌지 선택하세요.');
    const expected=rule==='eq'?null:children(rule,r.ast,t);
    if(expected) {
      if(a.groups.length!==expected.length) fail(expected.length===2?'이 규칙의 두 가능성은 서로 다른 가지로 분기합니다.':'이 규칙의 결과는 모두 같은 가지에 적습니다.');
      if(!sameBag(a.groups,expected,(given,wanted)=>given.length===wanted.length)) {
        const where=expected.length===1?'같은 가지에 ':'왼쪽과 오른쪽 가지에 각각 ';
        fail(ruleLabels[rule]+' 규칙은 '+where+'문장 '+expected[0].length+'개를 추가합니다.');
      }
    }
    const branchFormulas=ctx.rows.map(row=>row.ast);
    const context=expected?branchFormulas.concat(expected.flat()):branchFormulas;
    const groups=a.groups.map(group=>group.map(s=>parseSentence(s,context)));
    if(rule==='eq') {
      const target=rowIn(ctx,a.other);
      if(groups.length!==1 || groups[0].length!==1 || !equalityChange(target.ast,groups[0][0],r.ast.a,r.ast.b)) fail('교체할 행의 연결사와 술어를 유지하고, 동일성의 한쪽 항이 있는 위치만 다른 쪽 항으로 바꾸세요.');
      if(ctx.rows.some(line=>L().same(line.ast,groups[0][0]))) fail('교체 결과가 이미 이 가지 위에 있습니다.');
    } else {
      if(!sameBag(groups,expected,(x,y)=>sameBag(x,y,L().same))) fail('분해식이 맞지 않습니다. 각 문장의 주 연결사와 부정의 위치, 대체한 항을 확인하세요.');
    }
    signature([...branchFormulas,...groups.flat()]);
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
  const tabNames={positive:'문장 S',negative:'부정 ~S',main:'진리나무'};
  const originalSigns={and:'&',nor:'~v',nimp:'~->',nn:'~~',nand:'~&',or:'v',imp:'->',iff:'<->',niff:'~<->'};
  const ruleSign=k=>originalSigns[k]||(ruleLabels[k]||k).split(' · ')[0];
  const forkRules=new Set(['or','imp','nand','iff','niff','stroke']);
  // Each field describes one path. A top-level comma can also belong to
  // compact predicate notation, so split only between two complete formulas.
  function branchEntries(value){
    const text=value.trim().replace(/[（），；［］｛｝]/g,c=>c.normalize('NFKC'));
    if(!text)return [];
    if(!/[,;\r\n]/.test(text))return [text];
    if(text.length>5100)fail('한 가지에 입력하는 각 문장은 2,500자 이내로 적으세요.');
    const opens={'(':')','[':']','{':'}'},stack=[],pairs=new Map(),separators=[];
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(opens[c])stack.push(i);
      else if(')]}'.includes(c)){
        const start=stack.pop();
        if(start===undefined||opens[text[start]]!==c)return [text];
        pairs.set(start,i);
      }else if(',;\r\n'.includes(c))separators.push({i,depth:stack.length,c});
    }
    if(stack.length)return [text];
    let start=0,end=text.length-1,depth=0;
    while(pairs.get(start)===end){
      start++;end--;depth++;
      while(start<=end&&/\s/.test(text[start]))start++;
      while(start<=end&&/\s/.test(text[end]))end--;
    }
    const cuts=separators.filter(s=>s.depth===depth&&s.i>=start&&s.i<=end);
    if(!cuts.length)return [text];
    const semicolons=cuts.filter(s=>s.c===';');
    if(semicolons.length){
      const parts=[];
      for(const {i} of semicolons){parts.push(text.slice(start,i).trim());start=i+1;}
      parts.push(text.slice(start,end+1).trim());
      return parts.filter(Boolean);
    }
    const isFormula=s=>{try{L().parse(s);return true;}catch{return false;}};
    if(isFormula(text))return [text];
    for(const {i} of cuts){
      const left=text.slice(start,i).trim(),right=text.slice(i+1,end+1).trim();
      if(isFormula(right)&&isFormula(left))return [left,right];
    }
    return [text]; // Let the formula parser report the student's syntax error.
  }
  function emptyModel(size) {
    return {domain:Array.from({length:size},(_,i)=>String(i+1)),constants:{},functions:{},predicates:{}};
  }
  function hasModelAnswer(q,choice) {
    const mode=q.treeTask||'validity';
    return (mode==='validity'&&choice==='invalid')||(mode==='equivalence'&&choice==='different')||
      (mode==='consistency'&&choice==='consistent')||(mode==='classification'&&choice==='contingent');
  }
  function rootLabels(board,q,phase) {
    const labeled=new Map();if(!q)return labeled;
    const mode=q.treeTask||'validity',items=roots(q,phase).map((f,i)=>({
      f,tag:mode==='validity'?(i===(q.premises||[]).length?'~C':'P'+(i+1)):mode==='classification'?(phase==='negative'?'~S':'S'):mode==='equivalence'?'~(S⇔T)':'SM'
    }));
    for(const r of board.rows){
      if(r.source!=null)break;
      const i=items.findIndex(it=>L().same(it.f,r.ast));
      if(i>=0)labeled.set(r.id,items.splice(i,1)[0].tag);
    }
    return labeled;
  }
  function diagram(board,selected=null,q=null,phase='main') {
    const labels=rootLabels(board,q,phase);
    function node(id){
      const b=board.branches[id-1],leaf=!b.children.length;
      const lines=b.rows.map(i=>{
        const r=board.rows[i-1],reason=r.source ? r.source+', '+ruleSign(r.rule) : labels.get(i)||'SM';
        return '<div class="tree-formula"><span>'+i+'</span><b>'+esc(L().print(r.ast))+'</b><small>'+esc(reason)+'</small></div>';
      }).join('');
      let tag='';
      if(leaf){
        const state=b.state==='closed'?'× 닫힘 ('+b.closure.join(',')+')':b.state==='open'||b.state==='witness'?'○ 열림':selected===null?'미완성':'계속 분해';
        const label='가지 '+id+' · '+state;
        tag=selected===null?'<div class="branch-tag">'+esc(label)+'</div>':'<button type="button" class="branch-tag" data-branch="'+id+'" aria-pressed="'+(selected===id)+'">'+esc(label)+'</button>';
      }
      return '<div class="tree-node"><div class="tree-segment'+(leaf&&selected===id?' tree-selected':'')+'">'+lines+tag+'</div>'+(leaf?'':'<div class="tree-children">'+b.children.map(node).join('')+'</div>')+'</div>';
    }
    return board?.branches?.length?node(1):'';
  }
  function sampleDiagram(board,q,phase) {return diagram(board,null,q,phase);}
  function propositional(sig) {
    return !sig.constants.size&&!sig.functions.size&&[...sig.predicates.values()].every(n=>n===0);
  }
  function submittedTree(q,draft) {
    if(!draft?.docs||!hasModelAnswer(q,draft.choice)) return {draft,error:''};
    const docs={...draft.docs};
    const errors=[];let missingTruth=false;
    for(const [phase,part] of Object.entries(docs)) {
      if(!part.initial)continue;
      // A model from an older editor may already be a recorded step. Replace
      // that certificate only after the learner starts editing it in this UI.
      const edits=part.buffer?.editedModels||{};
      const actions=(part.actions||[]).filter(a=>a.kind!=='model'||!edits[a.branch]);
      const local={...part,actions:actions.slice()};
      const b=replay(q,phase,local);
      let err='';
      for(const [id,m] of Object.entries(part.buffer?.models||{})) {
        const branch=b.branches[Number(id)-1];
        if(!branch||branch.children.length||branch.state==='closed'||branch.state==='witness'||!m)continue;
        const ctx=scope(b,branch.id);
        try{
          if(part.sheetVersion&&propositional(ctx.sig)&&branch.state==='working')fail('완전히 분해된 열린 가지를 먼저 ○로 표시하세요.');
          for(const [symbol,n] of ctx.sig.predicates) if(n===0&&!Object.hasOwn(m.predicates||{},symbol))fail(symbol+'의 진리값을 선택하세요.');
          const a={kind:'model',branch:branch.id,model:m};
          perform(b,a);local.actions.push(a);
        }catch(e){if(!err||Number(id)===part.selected)err=e.message;}
      }
      const state=verdict(b);
      if(!state.witness){
        if(err)errors.push(err);
        if(part.sheetVersion&&!part.preWorksheetEvidence&&state.open&&propositional(signature(b.rows.map(r=>r.ast))))missingTruth=true;
      }
      docs[phase]=local;
    }
    return {draft:{...draft,docs},error:errors[0]||'',missingTruth};
  }
  function assess(q,draft) {
    try {
      const prepared=submittedTree(q,draft),result=grade(q,prepared.draft);
      if(prepared.missingTruth&&result.status==='correct') {
        return {status:'partial',fraction:.75,reason:prepared.error||'열린 가지의 진리값을 확인하세요. 두 나무로 우연성을 보일 때는 각 나무에서 한 가지씩 진리값을 입력합니다.'};
      }
      if(prepared.error && result.status!=='correct')result.reason='모델 · '+prepared.error+' '+result.reason;
      return result;
    }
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
      const models=new Map(acts.filter(a=>a.kind==='model').map(a=>[String(a.branch),a.model]));
      for(const [id,m] of Object.entries(doc.buffer?.models||{}))if(!models.has(id)||doc.buffer?.editedModels?.[id])models.set(id,m);
      for(const [branch,m] of models) {
        const k=Object.entries(m.constants||{}).map(([n,v])=>n+'='+v);
        const p=Object.entries(m.predicates||{}).map(([n,ts])=>n+'={'+ts.map(t=>t.length?'⟨'+t.join(',')+'⟩':'참').join(', ')+'}');
        const f=Object.entries(m.functions||{}).map(([n,t])=>n+'={'+Object.entries(t).map(([i,v])=>i+'↦'+v).join(', ')+'}');
        out.push('가지 '+branch+' 모델 · D={'+m.domain.join(',')+'} · '+[...k,...p,...f].join(', '));
      }
    }
    const answers={valid:'타당함',invalid:'타당하지 않음',true:'필연적 참',false:'필연적 거짓',contingent:'우연적 참',consistent:'일관적',inconsistent:'비일관적',equivalent:'동치',different:'동치가 아님',yes:'무한히 자람',no:'유한하게 종료'};
    if(draft.orderDomain||draft.orderRelation) out.push('무한 모델 '+({N:'자연수',Z:'정수'}[draft.orderDomain]||'미선택')+' · Rxy '+({lt:'x<y',gt:'x>y',le:'x≤y',eq:'x=y'}[draft.orderRelation]||'미선택'));
    out.push('최종 판정 '+(answers[draft.choice]||'미선택'));
    return out.join('\n');
  }
  function mount(container,q,opts={}) {
    const mode=q.treeTask||'validity',phases=mode==='classification'?['positive','negative']:['main'];
    const d=JSON.parse(JSON.stringify(opts.draft||{}));
    d.docs??={};d.choice??='';if(!phases.includes(d.phase))d.phase=phases[0];
    const $=id=>container.querySelector('#'+id),current=()=>d.docs[d.phase];
    const changed=()=>opts.onDraft?.(JSON.parse(JSON.stringify(d)));
    const choices={classification:[['true','필연적 참'],['false','필연적 거짓'],['contingent','우연적 참']],infinite:[['yes','무한히 자람'],['no','유한하게 종료']],consistency:[['consistent','일관적'],['inconsistent','비일관적']],equivalence:[['equivalent','동치'],['different','동치가 아님']],validity:[['valid','타당함'],['invalid','타당하지 않음']]};
    let board=null,ctx=null,modelBranch=null,message='',messageType='',quickOpen=false;
    const fields=['row','rule','left','right','term','other','closeRefs','closeRow','closeOther','shape','parkedRight'];
    function migrateFields(buf,previous){
      if(previous && buf.shape==='linear' && buf.right){
        buf.parkedRight=buf.parkedRight||buf.right;buf.right='';
      }
      for(const k of ['left','right'])buf[k]=String(buf[k]||'').replace(/\r?\n/g,'; ');
      if(buf.closeRefs===undefined)buf.closeRefs=[buf.closeRow,buf.closeOther].filter(Boolean).join(',');
    }
    function prepare(){
      for(const phase of phases){
        const part=d.docs[phase]??={actions:[]},expected=roots(q,phase);
        part.actions??=[];part.buffer??={};part.buffer.roots??=expected.map(()=>'');part.selected=Number(part.selected)||1;
        if(!part.sheetVersion){
          part.preWorksheetEvidence=Boolean(part.initial&&part.actions.length);
          migrateFields(part.buffer,!part.directRowsVersion);
          for(const saved of Object.values(part.buffer.branchInputs||{}))migrateFields(saved,!part.directRowsVersion);
          part.sheetVersion=1;
        }
        if(!opts.exam&&!part.initial&&!part.manualEntry&&!part.buffer.roots.some(Boolean)){
          part.initial=expected.map(L().print);part.autoStart=true;
        }
      }
    }
    function setMessage(text,error=false){
      message=text;messageType=text?(error?'error':'success'):'';
      if($('treeFeedback')){$('treeFeedback').textContent=text;$('treeFeedback').className='tree-feedback'+(messageType?' '+messageType:'');}
    }
    function reportError(e){
      if(!opts.exam)opts.onMistake?.(e.message);
      setMessage(opts.exam?'현재 입력으로는 이 조작을 적용할 수 없습니다.':e.message,true);
    }
    function selectBranch(id){
      const p=current(),buf=p.buffer;if(id===p.selected)return;
      buf.branchInputs??={};buf.branchInputs[p.selected]=Object.fromEntries(fields.map(k=>[k,buf[k]||'']));
      const prior=buf.branchInputs[id]||{};
      for(const k of fields)buf[k]=prior[k]||'';
      p.selected=id;
    }
    function refresh(){
      const p=current();board=replay(q,d.phase,p);ctx=null;
      if(!board)return;
      const leaves=board.branches.filter(b=>!b.children.length);
      if(!leaves.some(b=>b.id===p.selected))selectBranch((leaves.find(b=>b.state==='working')||leaves[0]).id);
      ctx=scope(board,p.selected);
    }
    function available(r){
      const kind=ruleFor(r.ast);if(!kind)return false;
      const prior=ctx.steps.filter(s=>s.row===r.id);
      if(kind==='eq')return termKey(r.ast.a)!==termKey(r.ast.b);
      if(kind==='all')return !prior.length||[...ctx.sig.terms.keys()].some(k=>!prior.some(s=>s.term===k));
      return !prior.length;
    }
    function pathRow(r){
      const used=ctx.steps.filter(s=>s.row===r.id),kind=ruleFor(r.ast);
      const status=kind==='all'&&used.length?used.map(s=>s.term).join(', ')+' 사용':used.length?(kind==='eq'?'교체 '+used.length+'회':'✓ 분해 완료'):kind==='eq'?'동일성':kind?'미분해':'단순 문장';
      return '<div class="tree-path-line"><span>'+r.id+'</span><span>'+esc(L().print(r.ast))+'</span><small>'+esc(status)+'</small></div>';
    }
    function rootForm(){
      const buf=current().buffer;
      const labels=buf.roots.map((v,i)=>{
        const label=mode==='validity'?(i===(q.premises||[]).length?'결론 전체의 부정':'전제 '+(i+1)):mode==='classification'?tabNames[d.phase]:mode==='equivalence'?'두 문장 쌍조건문의 부정':'문장 '+(i+1);
        return '<label>'+esc(label)+'<input data-tt-field="root'+i+'" value="'+esc(v)+'" autocomplete="off" spellcheck="false" required></label>';
      }).join('');
      return '<form id="treeStartForm" class="tree-work"><h3>시작 문장 작성</h3>'+labels+'<button type="submit" id="treeStart" class="primary">시작식 확인 · 나무 시작</button>'+(!opts.exam?' <button type="button" class="tree-button" id="treeAutomatic">제시된 시작식 사용</button>':'')+'</form>';
    }
    function quickGuide(){
      const guide=opts.exam?'<p>분해할 줄과 규칙을 고르고 입력하세요. 같은 가지의 문장은 쉼표나 세미콜론으로 구분합니다. 닫기에는 같은 가지의 행 번호를 입력합니다.</p>':'<ol><li>아래 나무에서 작업할 <b>끝 가지</b>를 선택하세요.</li><li>분해할 줄과 규칙을 고르고 분해 결과를 입력하세요. 같은 가지의 두 문장은 왼쪽 칸에 <code>A, B</code> 또는 <code>A; B</code>처럼 씁니다.</li><li>가지치기 규칙은 왼쪽·오른쪽을 모두 입력합니다. 예: <code>A → B</code>는 왼쪽 <code>~A</code>, 오른쪽 <code>B</code>입니다.</li><li>모순이 있으면 두 줄을 인용해 ×로 닫으세요. 더 분해할 문장도 모순도 없으면 ○로 표시하세요.</li><li>마지막으로 판정을 고르세요. 열린 가지가 있으면 진리값도 입력합니다.</li></ol><p>줄 번호는 나무 전체에서 고유합니다. ✓는 선택한 가지에서 분해를 마쳤다는 뜻입니다. 공통 줄을 한쪽 가지에서만 분해했다면 다른 쪽에서도 분해해야 합니다.</p>';
      const manual=!opts.exam&&current().initial&&!current().actions.length?'<button type="button" id="treeManual" class="tree-button">시작식 직접 쓰기</button>':'';
      const recover=current().buffer.parkedRight&&!current().buffer.right?'<button type="button" id="treeRecoverRight" class="tree-button">이전 오른쪽 가지 초안 복원</button>':'';
      return '<details class="tree-quick"'+(quickOpen?' open':'')+'><summary>처음이라면 · 진리나무 입력 방법</summary>'+guide+manual+recover+'</details>';
    }
    function worksheet(){
      const p=current(),buf=p.buffer,leaves=board.branches.filter(b=>!b.children.length),pending=ctx.rows.filter(available);
      const locked=ctx.branch.state!=='working',disabled=locked||!pending.length?' disabled':'',closeDisabled=locked?' disabled':'';
      const forms=ctx.rows.map(r=>option(r.id,r.id+'. '+L().print(r.ast),buf.other)).join('');
      let extra='';
      if(buf.rule==='all'||buf.rule==='ex')extra='<div class="tree-inputs tree-rule-extra"><label for="treeTerm">'+(buf.rule==='ex'?'새 이름':'대체할 이름 또는 닫힌 항')+'<input id="treeTerm" data-tt-field="term" autocomplete="off" spellcheck="false" value="'+esc(buf.term)+'" required'+disabled+'></label></div>';
      if(buf.rule==='eq')extra='<div class="tree-inputs tree-rule-extra"><label for="treeOther">동일성으로 교체할 줄<select id="treeOther" data-tt-field="other" required'+disabled+'>'+option('','줄 선택',buf.other)+forms+'</select></label></div>';
      const leafOptions=leaves.map(b=>option(b.id,'가지 '+b.id+' · '+(b.state==='closed'?'× 닫힘':b.state==='open'||b.state==='witness'?'○ 열림':'미완성'),p.selected)).join('');
      const origRuleOrder=['and','nor','nimp','nn','nand','or','imp','iff','niff','all','ex','nex','nall','eq','stroke','nstroke'];
      return '<div class="proof-heading"><h3>나의 진리나무</h3><span>SM = 집합의 원소 · × 닫힘 · ○ 열림</span></div><div id="treeCanvas" class="tree-scroll" aria-label="진리나무">'+diagram(board,p.selected,q,d.phase)+'</div>'+
        '<div class="tree-work"><label for="treeBranch">작업할 끝 가지<select id="treeBranch">'+leafOptions+'</select></label><p class="tree-caption">아래 줄은 선택한 가지의 조상 줄을 포함합니다. 형제 가지의 줄은 사용할 수 없습니다.</p><div id="treePath" class="tree-path">'+ctx.rows.map(pathRow).join('')+'</div>'+
        '<form id="treeExpand"><div class="tree-inputs"><label for="treeLine">분해할 줄<select id="treeLine" required'+disabled+'>'+option('','분해할 줄 선택',buf.row)+pending.map(r=>option(r.id,r.id+'. '+L().print(r.ast),buf.row)).join('')+'</select></label><label for="treeRule">분해 규칙<select id="treeRule" required'+disabled+'>'+option('','규칙 선택',buf.rule)+origRuleOrder.map(k=>option(k,ruleSign(k)+' · '+ruleLabels[k].split(' · ')[1],buf.rule)).join('')+'</select></label></div>'+extra+
        '<div class="tree-inputs"><label for="treeLeft">같은 가지 / 왼쪽 가지<input id="treeLeft" placeholder="예: A, ~B" autocomplete="off" spellcheck="false" required value="'+esc(buf.left)+'"'+disabled+'></label><label for="treeRight">오른쪽 가지 · 가지치기일 때만<input id="treeRight" placeholder="예: ~A; B" autocomplete="off" spellcheck="false" value="'+esc(buf.right)+'"'+disabled+'></label></div><p class="tree-caption">같은 가지의 두 식은 쉼표(,) 또는 세미콜론(;)으로 구분합니다. ~ &amp; v -&gt; &lt;-&gt; 및 ¬ ∧ ∨ → ↔ 사용 가능</p><button class="primary" type="submit"'+disabled+'>분해 확인 &amp; 추가 ↗</button></form>'+
        '<form id="treeCloseForm" class="tree-close"><label for="treeCloseRefs">모순인 두 줄<input id="treeCloseRefs" placeholder="예: 2,7" autocomplete="off" required value="'+esc(buf.closeRefs)+'"'+closeDisabled+'></label><button class="tree-button" type="submit"'+closeDisabled+'>× 가지 닫기</button><button class="tree-button" type="button" id="treeOpen"'+closeDisabled+'>○ 열린 가지 표시</button></form><button class="secondary" type="button" id="treeUndo"'+(!p.actions.length?' disabled':'')+'>↶ 직전 작업 되돌리기</button></div>';
    }
    function eligibleModelLeaf(b){
      if(b.children.length||b.state==='closed')return false;
      if(mode==='validity'||mode==='equivalence'||(mode==='consistency'&&q.requireModel))return true;
      if(b.state==='witness')return true;
      const branchScope=scope(board,b.id);
      const sig=branchScope.sig;
      if(b.state==='open'&&propositional(sig))return true;
      return growth(branchScope)&&Boolean(openProblem(branchScope));
    }
    function renderModel(){
      modelBranch=null;
      if(!board||!hasModelAnswer(q,d.choice))return null;
      const leaves=board.branches.filter(eligibleModelLeaf);
      if(!leaves.length)return null;
      const p=current();
      const leaf=leaves.find(b=>b.id===Number(p.modelBranch))||leaves.find(b=>b.id===p.selected)||leaves[0];
      modelBranch=leaf.id;
      const c=scope(board,leaf.id),sig=c.sig,m=p.buffer.models?.[leaf.id]||leaf.model||emptyModel(2),ds=m.domain;
      let html='';
      if(leaves.length>1)html+='<label for="treeModelBranch">모델을 구성할 가지<select id="treeModelBranch">'+leaves.map(b=>option(b.id,'가지 '+b.id,leaf.id)).join('')+'</select></label>';
      const isFol=sig.constants.size||sig.functions.size||[...sig.predicates.values()].some(n=>n>0);
      if(isFol)html+='<label class="tree-domain-field" for="treeDomain">도메인 크기<select id="treeDomain" data-tt-field="domain">'+[1,2,3,4,5,6].map(n=>option(n,n+'개 · {'+Array.from({length:n},(_,i)=>i+1).join(', ')+'}',ds.length)).join('')+'</select></label>';
      const domOptions=value=>option('','선택',value)+ds.map(v=>option(v,v,value)).join('');
      for(const k of sig.constants)html+='<label>'+esc(k)+'의 지시 대상<select data-tt-const="'+esc(k)+'">'+domOptions(m.constants[k])+'</select></label>';
      for(const [k,n] of sig.predicates){
        const extension=m.predicates[k]||[];
        if(!n){
          const value=Object.hasOwn(m.predicates,k)?(extension.length?'T':'F'):'';
          html+='<label>'+esc(k)+'<select data-atom="'+esc(k)+'" aria-label="'+esc(k)+'의 진리값">'+option('','선택',value)+option('T','T · 참',value)+option('F','F · 거짓',value)+'</select></label>';
        }else{
          const labels=extension.map(t=>'⟨'+esc(t.join(', '))+'⟩').join(', ');
          const row=Array.from({length:n},(_,i)=>'<select data-tt-tuple="'+esc(k)+'" aria-label="'+esc(k)+' '+(i+1)+'번째 대상">'+ds.map(v=>option(v,v,'')).join('')+'</select>').join('');
          html+='<div class="tree-model-field"><b>'+esc(k)+' = {'+labels+'}</b><div class="tree-tuple">'+row+'<button type="button" class="tree-button" data-tt-addtuple="'+esc(k)+'">추가</button><button type="button" class="tree-button" data-tt-deltuple="'+esc(k)+'">제거</button></div></div>';
        }
      }
      for(const [k,n] of sig.functions){
        if(ds.length**n>216||n>10){html+='<p>함수 입력이 많아 이 도메인은 자동 검토 범위를 넘습니다.</p>';continue;}
        for(const values of tuples(ds,n)){
          const args=values.join(',');
          html+='<label>'+esc(k+'('+args+')')+'<select data-tt-fn="'+esc(k)+'" data-tt-t="'+esc(args)+'">'+domOptions(m.functions[k]?.[args])+'</select></label>';
        }
      }
      return {html,prompt:(mode==='validity'?'열린 가지의 반례가 되는 ':mode==='equivalence'?'두 문장의 진리값을 다르게 만드는 ':'이 가지의 모든 문장이 참이 되는 ')+(isFol?'모델을 구성하세요.':'진리값을 입력하세요.'),caption:isFol?'이름의 지시 대상, 술어의 외연, 각 함수의 값을 정합니다. 외연에 넣은 대상이나 순서쌍만 참입니다.':'가지에 등장하지 않은 문자는 T 또는 F 어느 쪽도 가능합니다. 선택한 진리값으로 시작 문장들이 모두 참인지 검사합니다.'};
    }
    function answerForm(){
      const visible=renderModel();
      const order=q.orderModel&&d.choice==='yes'?'<div class="tree-inputs"><label for="treeOrderDomain">무한 모델의 도메인<select id="treeOrderDomain">'+option('','집합 선택',d.orderDomain)+option('N','자연수',d.orderDomain)+option('Z','정수',d.orderDomain)+'</select></label><label for="treeOrderRelation">Rxy의 해석<select id="treeOrderRelation">'+option('','관계 선택',d.orderRelation)+[['lt','x < y'],['gt','x > y'],['le','x ≤ y'],['eq','x = y']].map(([k,v])=>option(k,v,d.orderRelation)).join('')+'</select></label></div>':'';
      return '<form id="treeAnswerForm" class="tree-answer"><h3>판정과 진리값</h3><label for="treeAnswer">이 문제의 판정<select id="treeAnswer" required>'+option('','판정 선택',d.choice)+(choices[mode]||choices.validity).map(([k,v])=>option(k,v,d.choice)).join('')+'</select></label><div id="treeModelWrap"'+(visible?'':' hidden')+'><p id="treeModelPrompt">'+esc(visible?.prompt)+'</p><div id="treeModel" class="tree-model">'+(visible?.html||'')+'</div><p class="tree-caption">'+esc(visible?.caption)+'</p></div>'+order+'<button class="primary" type="submit">'+(opts.exam?'답안 저장':'최종 답 확인')+'</button></form>';
    }
    function render(){
      const oldCanvas=$('treeCanvas'),oldPath=$('treePath');
      const scroll=oldCanvas?[oldCanvas.scrollLeft,oldCanvas.scrollTop,oldPath?.scrollTop||0]:[0,0,0];
      refresh();
      const phase=phases.length>1?'<div class="tree-phases" role="group" aria-label="문장의 논리적 성격을 조사할 나무">'+phases.map(key=>'<button type="button" class="tree-button" data-tt-phase="'+key+'" aria-pressed="'+(key===d.phase)+'">'+esc(tabNames[key])+'</button>').join('')+'</div>':'';
      container.innerHTML='<div class="tree-workshop">'+quickGuide()+phase+(board?worksheet():rootForm())+'<div id="treeFeedback" class="tree-feedback'+(messageType?' '+messageType:'')+'" role="status" aria-live="polite">'+esc(message)+'</div>'+(board?answerForm():'')+'</div>';
      const quick=container.querySelector('.tree-quick');
      quick.ontoggle=()=>{if(quick.isConnected)quickOpen=quick.open;};
      if($('treeCanvas')){$('treeCanvas').scrollLeft=scroll[0];$('treeCanvas').scrollTop=scroll[1];$('treePath').scrollTop=scroll[2];}
    }
    function rememberAction(a){
      perform(board,a);
      const p=current(),buf=p.buffer;p.actions.push(a);p.preWorksheetEvidence=false;
      if(a.kind==='expand'){
        for(const k of ['left','right','term','rule','other','parkedRight','shape'])buf[k]='';
        if(board.branches[a.branch-1].children.length)selectBranch(board.branches[a.branch-1].children[0]);
      }
      if(a.kind==='close'){buf.closeRefs='';buf.closeRow='';buf.closeOther='';}
      setMessage(opts.exam?'작업을 저장했습니다.':a.kind==='expand'?'✓ 올바른 분해입니다. 선택한 가지에 반영했습니다.':a.kind==='close'?'× 모순을 확인하고 가지를 닫았습니다.':'○ 완전히 분해된 열린 가지입니다. 아래에서 판정과 진리값을 제출하세요.');
      changed();render();
    }
    function undo(){
      const p=current(),buf=p.buffer;
      if(!p.actions.length)return;
      const last=p.actions.pop();p.preWorksheetEvidence=false;selectBranch(last.branch);
      const still=replay(q,d.phase,p);
      for(const map of [buf.branchInputs,buf.models,buf.editedModels]){
        if(map)for(const id of Object.keys(map))if(!still.branches[Number(id)-1])delete map[id];
      }
      setMessage('직전 작업을 되돌렸습니다.');changed();render();
    }
    function modelForEdit(){
      const p=current(),buf=p.buffer;p.preWorksheetEvidence=false;
      buf.models??={};buf.editedModels??={};
      if(!modelBranch)fail('모델을 구성할 가지를 선택하세요.');
      buf.editedModels[modelBranch]=true;
      return buf.models[modelBranch]??=JSON.parse(JSON.stringify(board.branches[modelBranch-1].model||emptyModel(2)));
    }
    function domainSize(value){
      const m=modelForEdit(),domain=emptyModel(Number(value)).domain;m.domain=domain;
      for(const [k,v] of Object.entries(m.constants))if(!domain.includes(v))delete m.constants[k];
      for(const [k,ts] of Object.entries(m.predicates))m.predicates[k]=ts.filter(t=>t.every(v=>domain.includes(v)));
      for(const table of Object.values(m.functions))for(const [key,v] of Object.entries(table))if(!domain.includes(v)||!key.split(',').every(x=>domain.includes(x)))delete table[key];
    }
    function onSubmit(e){
      if(!container.contains(e.target))return;
      e.preventDefault();
      const p=current(),buf=p.buffer;
      try{
        if(e.target.id==='treeStartForm'){
          setup(q,d.phase,buf.roots);p.initial=buf.roots.slice();p.autoStart=false;p.manualEntry=true;
          setMessage('시작 문장을 기록했습니다.');changed();render();
        }else if(e.target.id==='treeExpand'){
          const left=branchEntries($('treeLeft').value),right=branchEntries($('treeRight').value);
          rememberAction({kind:'expand',branch:p.selected,row:Number($('treeLine').value),rule:$('treeRule').value,other:Number($('treeOther')?.value||0),term:$('treeTerm')?.value||'',groups:right.length?[left,right]:[left]});
        }else if(e.target.id==='treeCloseForm'){
          const refs=$('treeCloseRefs').value.trim();
          if(!/^\d+(?:(?:\s*[,，]\s*|\s+)\d+)?$/.test(refs))fail('같은 가지에서 모순인 두 행 번호를 2,7처럼 입력하세요. t≠t 또는 ⊥는 한 행 번호로 닫습니다.');
          const [row,other=0]=refs.split(/[\s,，]+/).map(Number);
          rememberAction({kind:'close',branch:p.selected,row,other});
        }else if(e.target.id==='treeAnswerForm'){
          changed();const result=assess(q,d);
          if(opts.exam)setMessage('답안을 저장했습니다.');
          else if(opts.onGrade)setMessage('');
          else setMessage(result.reason,result.status!=='correct');
          opts.onGrade?.(result);
        }
      }catch(err){reportError(err);}
    }
    function onClick(e){
      const t=e.target.closest('button');if(!t||!container.contains(t))return;
      const data=t.dataset,p=current();
      try{
        if(data.branch){
          selectBranch(Number(data.branch));p.modelBranch=Number(data.branch);
          setMessage('');changed();render();
        }else if(data.ttPhase){
          d.phase=data.ttPhase;setMessage('');changed();render();
        }else if(t.id==='treeOpen')rememberAction({kind:'open',branch:p.selected});
        else if(t.id==='treeUndo')undo();
        else if(t.id==='treeManual'&&!opts.exam&&!p.actions.length){
          delete p.initial;p.autoStart=false;p.manualEntry=true;quickOpen=false;setMessage('');changed();render();
          container.querySelector('[data-tt-field="root0"]')?.focus();
        }else if(t.id==='treeAutomatic'&&!opts.exam&&!p.actions.length){
          p.initial=roots(q,d.phase).map(L().print);p.autoStart=true;p.manualEntry=false;setMessage('');changed();render();
        }else if(t.id==='treeRecoverRight'&&!p.buffer.right){
          p.buffer.right=String(p.buffer.parkedRight||'').replace(/\r?\n/g,'; ');p.buffer.parkedRight='';changed();render();$('treeRight')?.focus();
        }else if(data.ttAddtuple||data.ttDeltuple){
          const name=data.ttAddtuple||data.ttDeltuple,m=modelForEdit();
          const tuple=[...container.querySelectorAll('[data-tt-tuple]')].filter(el=>el.dataset.ttTuple===name).map(el=>el.value);
          const list=m.predicates[name]||[],i=list.findIndex(t=>t.join(',')===tuple.join(','));
          if(data.ttAddtuple&&i<0)list.push(tuple);
          if(data.ttDeltuple&&i>=0)list.splice(i,1);
          m.predicates[name]=list;changed();render();
        }
      }catch(err){reportError(err);}
    }
    const controls={treeLine:'row',treeRule:'rule',treeLeft:'left',treeRight:'right',treeTerm:'term',treeOther:'other',treeCloseRefs:'closeRefs'};
    function onInput(e){
      const t=e.target,buf=current().buffer,field=t.dataset.ttField||'';
      if(/^root\d+$/.test(field))buf.roots[Number(field.slice(4))]=t.value;
      else if(controls[t.id]&&t.tagName==='INPUT')buf[controls[t.id]]=t.value;
      else return;
      changed();
    }
    function onChange(e){
      const t=e.target,data=t.dataset,p=current(),buf=p.buffer;
      if(t.tagName!=='SELECT')return;
      try{
        let redraw=false;
        if(t.id==='treeBranch'){selectBranch(Number(t.value));p.modelBranch=Number(t.value);setMessage('');redraw=true;}
        else if(controls[t.id]){
          if(t.id==='treeRule'){
            const wasFork=forkRules.has(buf.rule),isFork=forkRules.has(t.value);
            if(wasFork&&!isFork&&buf.right){buf.parkedRight=buf.right;buf.right='';}
            else if(isFork&&!wasFork&&!buf.right&&buf.parkedRight){buf.right=buf.parkedRight;buf.parkedRight='';}
            redraw=true;
          }
          buf[controls[t.id]]=t.value;
        }
        else if(t.id==='treeAnswer'){d.choice=t.value;redraw=true;}
        else if(t.id==='treeModelBranch'){p.modelBranch=Number(t.value);redraw=true;}
        else if(t.id==='treeOrderDomain')d.orderDomain=t.value;
        else if(t.id==='treeOrderRelation')d.orderRelation=t.value;
        else if(t.id==='treeDomain'){domainSize(t.value);redraw=true;}
        else if(data.atom){
          const m=modelForEdit();if(!t.value)delete m.predicates[data.atom];else m.predicates[data.atom]=t.value==='T'?[[]]:[];
        }else if(data.ttConst)modelForEdit().constants[data.ttConst]=t.value;
        else if(data.ttFn){const m=modelForEdit();m.functions[data.ttFn]??={};m.functions[data.ttFn][data.ttT]=t.value;}
        else return;
        changed();if(redraw){const id=t.id;render();$(id)?.focus({preventScroll:true});}
      }catch(err){reportError(err);}
    }
    function onPaste(e){
      if(!['treeLeft','treeRight'].includes(e.target.id))return;
      const text=e.clipboardData?.getData('text/plain')||'';
      if(!/[\r\n]/.test(text))return;
      e.preventDefault();
      try{
        const t=e.target,entries=branchEntries(text);
        t.setRangeText(entries.map(s=>s.replace(/\r\n|\r|\n/g,' ')).join('; '),t.selectionStart,t.selectionEnd,'end');
        onInput({target:t});
      }catch(err){reportError(err);}
    }
    container.onsubmit=onSubmit;container.onclick=onClick;container.oninput=onInput;container.onchange=onChange;container.onpaste=onPaste;
    container.onkeydown=e=>{
      if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){
        const form=e.target.closest('form');
        if(form){e.preventDefault();form.requestSubmit();}
      }
    };
    try{prepare();render();}
    catch(err){container.innerHTML='<div class="tree-feedback error" role="alert">'+esc('진리나무를 열 수 없습니다. '+err.message)+'</div>';}
  }
  globalThis.Tree={mount,assess,describe,setup,perform,replay,scope,openProblem,validateModel,ruleFor,children,roots,growth,contradictory,ruleLabels,exampleDiagram:sampleDiagram};
})();
