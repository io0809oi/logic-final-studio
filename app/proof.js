/* Natural deduction in the notation and rule system of handouts 4, 5, 13, 15, 16. */
globalThis.Proof = (() => {
  'use strict';
  const L=Logic, S=L.same;
  const base=['Reit','∧I','∧E','∨I','∨E','→I','→E','¬I','¬E','↔I','↔E','∀I','∀E','∃I','∃E','=I','=E','⊥I'];
  const derived=['DN','MT','CA','CP','W','AC','CR','AR','DR','DM','C','QN'];
  const labels={Prem:'P · 전제',Ass:'A · 가정',Reit:'R · 반복','∧I':'&I · 연언 도입','∧E':'&E · 연언 제거','∨I':'∨I · 선언 도입','∨E':'∨E · 선언 제거','→I':'→I · 조건문 도입','→E':'→E · 조건문 제거','¬I':'~I · 부정 도입','¬E':'~E · 부정 제거','↔I':'⇔I · 쌍조건문 도입','↔E':'⇔E · 쌍조건문 제거','∀I':'∀I · 보편 도입','∀E':'∀E · 보편 제거','∃I':'∃I · 존재 도입','∃E':'∃E · 존재 제거','=I':'=I · 동일성 도입','=E':'=E · 동일성 제거','⊥I':'⊥ · 모순 표시',DN:'DN · 이중 부정 도입',MT:'MT · 후건 부정',CA:'CA · 연쇄 논법',CP:'CP · 대우',W:'W · 약화',AC:'AC · 경우에 의한 논증',CR:'CR · 교환',AR:'AR · 결합',DR:'DR · 분배',DM:'DM · 드 모르간',C:'C · 조건문 변형',QN:'QN · 양화사 부정'};
  const descriptions={
    Reit:'접근 가능한 행 하나의 식을 그대로 반복하세요.',
    '∧I':'두 참조 행의 식을 두 연언지로 연결하세요.','∧E':'참조한 연언문의 왼쪽 또는 오른쪽 연언지 하나를 취하세요.',
    '∨I':'참조한 식이 새 선언문의 두 선언지 중 하나여야 합니다.','∨E':'선언문과 한 선언지에 모순되는 식을 참조해 다른 선언지를 얻으세요.',
    '→I':'전건을 가정한 보조 증명을 닫고, 가정부터 후건까지 범위로 참조하세요.','→E':'조건문과 그 전건을 참조하면 후건이 나옵니다.',
    '¬I':'부정할 식을 가정한 보조 증명에서 모순되는 두 식을 도출하세요. 범위의 마지막 행은 모순쌍 중 하나 또는 ⊥이어야 합니다.',
    '¬E':'강의의 ~E는 이중 부정 제거입니다. ~~X에서 X를 얻습니다.',
    '↔I':'양방향 조건문 두 행 또는 방향이 반대인 보조 증명 두 구간을 참조하세요.','↔E':'쌍조건문 하나에서 양방향 중 한 방향의 조건문을 도출하세요.',
    '∀E':'보편 양화문에서 자유롭게 되는 동일한 변항들을 같은 닫힌 항으로 대체하세요.',
    '∃I':'결론의 존재 양화문에 한 닫힌 항을 일관되게 넣으면 참조한 식이 되어야 합니다.',
    '∀I':'임의의 이름 하나의 모든 출현을 변항으로 바꾸세요. 그 이름은 전제나 열린 가정에 없어야 합니다.',
    '∃E':'존재 양화문과 새 이름 대체예를 가정한 보조 증명 구간을 참조하세요. 결론에는 그 이름이 남을 수 없습니다.',
    '=I':'같은 닫힌 항을 등호 양쪽에 쓰세요. 참조 행은 필요 없습니다.','=E':'동일성 문장과 원래 식을 참조하세요. 같은 대상으로 확인된 항의 한 곳 이상을 다른 항으로 바꾸세요.',
    '⊥I':'어떤 식과 그 식의 부정을 참조하세요.',
    DN:'X에서 ~~X를 도입하세요.',MT:'X→Y와 ~Y, 또는 X→~Y와 Y에서 ~X를 도출하세요.',CA:'X→Y와 Y→Z에서 X→Z를 도출하세요.',
    CP:'X→Y에서 ~Y→~X를 도출하세요.',W:'Y에서 X→Y를 도출하세요.',AC:'선언문과 양쪽 경우의 조건문을 인용하세요. 두 보조 증명이 같은 결론에 이르면 구간 두 개와 선언문을 직접 참조해도 됩니다.',
    CR:'같은 연언문 또는 선언문에서 두 항의 순서만 바꾸세요.',AR:'같은 연결사가 세 식을 잇는 결합 구조에서 괄호 위치를 바꾸세요.',
    DR:'연언과 선언 사이에 분배 또는 묶기를 한 번 적용하세요.',DM:'~(X&Y)와 ~X∨~Y, 또는 ~(X∨Y)와 ~X&~Y를 서로 바꾸세요.',
    C:'X→Y와 ~X∨Y, 또는 ~(X→Y)와 X&~Y를 서로 바꾸세요.',QN:'양화사를 부정 기호 너머로 옮기면서 ∀와 ∃를 바꾸세요.'
  };
  function rule(r){return ({'A':'Ass','P':'Prem','R':'Reit','반복':'Reit','가정':'Ass','전제':'Prem','⊥':'⊥I'}[r]||String(r||'')).replace(/<->|⇔/g,'↔').replace(/->/g,'→').replace(/&/g,'∧').replace(/^v/,'∨').replace(/~/g,'¬');}
  const N=a=>({k:'not',a}), B=(k,a,b)=>({k,a,b});
  const pair=(a,b)=>a?.k==='not'&&S(a.a,b)||b?.k==='not'&&S(b.a,a);
  const asTerm=t=>JSON.stringify(t);
  const termEq=(a,b)=>asTerm(a)===asTerm(b);
  const closed=t=>!L.termLeaves(t).some(L.variable);
  const subpath=(parent,path)=>parent.length<=path.length&&parent.every((n,i)=>n===path[i]);
  const reject=message=>{throw new Error(message);};
  function groundTerms(f){
    const map=new Map();
    L.visit(f,null,t=>{if(closed(t))map.set(L.printTerm(t),t);});
    return [...map.values()];
  }
  function instances(q,instance,mark) {
    const terms=mark?[L.term(mark)]:groundTerms(instance);
    if(!L.names(q.a).has(q.v)) {
      // A vacuous binder has every closed term as a witness.
      if(!S(q.a,instance))return [];
      return mark?terms:[{name:'a',args:[],vacuous:true}];
    }
    return terms.filter(t=>closed(t)&&S(L.subst(q.a,q.v,t),instance));
  }
  function rewriteEq(source,dest,oldTerm,newTerm) {
    if(!closed(oldTerm)||!closed(newTerm))return false;
    let changed=false;
    function terms(a,b,scopeA,scopeB){
      const ka=a.args.length?-1:scopeA.lastIndexOf(a.name), kb=b.args.length?-1:scopeB.lastIndexOf(b.name);
      if(ka>=0||kb>=0)return ka>=0&&kb>=0&&scopeA.length-ka===scopeB.length-kb;
      if(termEq(a,oldTerm)&&termEq(b,newTerm)){changed=true;return true;}
      return a.name===b.name&&a.args.length===b.args.length&&a.args.every((x,i)=>terms(x,b.args[i],scopeA,scopeB));
    }
    function match(a,b,s=[],t=[]){
      if(a.k!==b.k)return false;
      if(a.k==='atom')return a.name===b.name&&a.args.length===b.args.length&&a.args.every((x,i)=>terms(x,b.args[i],s,t));
      if(a.k==='eq')return terms(a.a,b.a,s,t)&&terms(a.b,b.b,s,t);
      if(a.k==='all'||a.k==='ex')return match(a.a,b.a,[...s,a.v],[...t,b.v]);
      if(a.k==='bot')return true;
      return match(a.a,b.a,s,t)&&(!a.b||match(a.b,b.b,s,t));
    }
    return match(source,dest)&&changed;
  }
  // Equivalence rules permit exactly one structural rewrite, including inside a compound formula.
  function rewrites(f,key) {
    const r=[],k=f.k,other=k==='and'?'or':'and';
    if(['and','or'].includes(k)){
      if(key==='CR')r.push(B(k,f.b,f.a));
      if(key==='AR'){
        if(f.b.k===k)r.push(B(k,B(k,f.a,f.b.a),f.b.b));
        if(f.a.k===k)r.push(B(k,f.a.a,B(k,f.a.b,f.b)));
      }
      if(key==='DR'){
        if(f.b.k===other)r.push(B(other,B(k,f.a,f.b.a),B(k,f.a,f.b.b)));
        if(f.a.k===other)r.push(B(other,B(k,f.a.a,f.b),B(k,f.a.b,f.b)));
      }
    }
    if(key==='DM'&&k==='not'&&['and','or'].includes(f.a.k))r.push(B(f.a.k==='and'?'or':'and',N(f.a.a),N(f.a.b)));
    if(key==='C'&&k==='imp')r.push(B('or',N(f.a),f.b));
    if(key==='C'&&k==='not'&&f.a.k==='imp')r.push(B('and',f.a.a,N(f.a.b)));
    if(key==='QN'&&k==='not'&&['all','ex'].includes(f.a.k))r.push({k:f.a.k==='all'?'ex':'all',v:f.a.v,a:N(f.a.a)});
    return r;
  }
  function oneRewrite(a,b,key){
    if(rewrites(a,key).some(x=>S(x,b))||rewrites(b,key).some(x=>S(x,a)))return true;
    if(a.k!==b.k||a.k==='atom'||a.k==='eq'||a.k==='bot')return false;
    if(a.k==='all'||a.k==='ex'){
      // Keep both scopes aligned when checking the chosen subexpression.
      let v='z1';const names=new Set([...L.names(a.a),...L.names(b.a)]);
      while(names.has(v))v+='1';
      return oneRewrite(L.subst(a.a,a.v,{name:v,args:[]}),L.subst(b.a,b.v,{name:v,args:[]}),key);
    }
    if(a.k==='not')return oneRewrite(a.a,b.a,key);
    return S(a.a,b.a)&&oneRewrite(a.b,b.b,key)||S(a.b,b.b)&&oneRewrite(a.a,b.a,key);
  }
  function refsOf(refs) {
    if(Array.isArray(refs))refs=refs.join(',');
    const raw=String(refs??'').trim();if(!raw)return [];
    return raw.split(/\s*,\s*|\s+(?=\d)/).map(s=>{
      const m=/^(\d+)(?:\s*[-–~]\s*(\d+))?$/.exec(s.trim());
      if(!m)reject('참조는 1, 3 또는 2-5처럼 적으세요.');
      return m[2]?[+m[1],+m[2]]:[+m[1]];
    });
  }
  function analyze(question,draft={}) {
    const rows=Array.isArray(draft)?draft:draft?.rows||[];
    if(rows.length>240)reject('한 증명은 240행까지 검사할 수 있습니다.');
    const premise=(question.premises||[]).map(s=>L.parse(s));
    const mode=question.mode==='basic'?'basic':draft?.mode||question.mode||'basic';
    const goal=L.parse(question.goal), meta=[];let stack=[];
    const signatures={predicates:{},functions:{}};
    function mergeSignature(f) {
      const sig=L.signature(f);
      for(const category of ['predicates','functions'])for(const [name,n] of Object.entries(sig[category])){
        const prev=signatures[category][name];
        if(prev!==undefined&&prev!==n)reject(name+'의 항수는 이 문제에서 '+prev+'자리입니다. 이 식에는 '+n+'자리가 있습니다.');
      }
      for(const cat of ['predicates','functions'])Object.assign(signatures[cat],sig[cat]);
    }
    [goal,...premise].forEach(mergeSignature);
    for(const [index,row] of rows.entries()){
      const no=index+1, key=rule(row.rule), depth=Number(row.depth??0);
      const m={no,key,depth,path:[],f:null,ok:false,reason:''};meta.push(m);
      try{
        if(!Number.isInteger(depth)||depth<0||depth>20)reject('보조 증명 깊이는 0~20 사이 정수여야 합니다.');
        if(key==='Ass'){
          if(depth<1||depth>stack.length+1)reject('가정은 현재 증명 안에서 보조 증명을 한 단계 열어야 합니다.');
          stack=stack.slice(0,depth-1);stack.push(no);
        }else{
          if(depth>stack.length)reject('가정 행을 먼저 추가해야 들여쓰기를 늘릴 수 있습니다.');
          stack=stack.slice(0,depth);
        }
        m.path=[...stack]; m.f=L.parse(row.formula||'');mergeSignature(m.f);
        if(L.free(m.f).size)reject('증명 행에는 닫힌 문장이 필요합니다. 자유 변항 '+[...L.free(m.f)].join(', ')+'의 범위를 확인하세요. 임의의 이름은 a~t 중에서 고르세요.');
        if(index<premise.length && (key!=='Prem'||depth!==0||!S(m.f,premise[index])))reject('문제에 주어진 전제 행을 유지하세요.');
        if(key==='Prem'&&index>=premise.length)reject('문제에 없는 전제를 추가할 수 없습니다.');
        if(m.path.some(n=>n!==no&&!meta[n-1].ok))reject('현재 보조 증명의 가정 행을 먼저 고치세요.');
        validateLine(m,row);
        m.ok=true;
      }catch(e){m.reason=e.message;}
    }
    function validateLine(m,row){
      const {no,key,f,path}=m;
      if(![...base,...derived,'Ass','Prem'].includes(key))reject('적용할 규칙을 선택하세요.');
      if(mode==='basic'&&derived.includes(key))reject('기본 규칙 모드에서는 '+key+'를 사용할 수 없습니다.');
      const pieces=refsOf(row.refs);
      const singles=[],ranges=[];
      for(const ref of pieces){
        if(ref.some(n=>n<1||n>=no))reject('참조 번호는 현재 행보다 앞선 행이어야 합니다.');
        const start=meta[ref[0]-1];
        if(ref.length===1){
          if(!start.ok)reject(start.no+'행을 먼저 바로잡으세요.');
          if(!subpath(start.path,path))reject(start.no+'행은 이미 닫힌 보조 증명 안에 있습니다. 보조 증명 전체를 범위로 참조하세요.');
          singles.push(start.f);continue;
        }
        const end=meta[ref[1]-1];
        if(end.no<start.no||start.key!=='Ass')reject('범위는 가정 행에서 시작해 같은 보조 증명 안에서 끝나야 합니다.');
        if(start.path.length!==path.length+1||!subpath(path,start.path)||start.path[start.path.length-1]!==start.no||end.path.length!==start.path.length||!subpath(start.path,end.path))reject('이 위치에서 해제할 수 있는 바로 안쪽 보조 증명의 범위를 참조하세요.');
        if(meta.slice(start.no-1,end.no).some(z=>!z.ok||!subpath(start.path,z.path)))reject('범위 안의 모든 행이 유효하고 같은 보조 증명에 속해야 합니다.');
        if(meta[end.no] && subpath(start.path,meta[end.no].path))reject('보조 증명의 마지막 행까지 범위에 포함하세요.');
        ranges.push({start,end});
      }
      const F=singles, R=ranges, a=F[0], b=F[1];
      const count=(n,r=0)=>{if(F.length!==n||R.length!==r)reject('이 규칙에는 단일 참조 '+n+'개와 보조 증명 범위 '+r+'개가 필요합니다.');};
      const two=fn=>fn(a,b)||fn(b,a);
      const mark=String(row.arbitrary||'').trim().replace(/^\^/,'');
      if(mark && !/^[a-t]\d*$/.test(mark))reject('임의 이름 칸에는 함수 항이나 변항 대신 a~t 중 이름 하나를 쓰세요.');
      const assumptions=[...premise,...path.map(n=>meta[n-1].f).filter(Boolean)];
      if(mark && assumptions.some(x=>L.names(x).has(mark)))reject('표시한 '+mark+'가 전제나 현재 열린 가정에 나타나므로 임의 이름이 아닙니다.');
      let ok=false;
      switch(key){
        case 'Ass':case 'Prem':count(0);ok=true;break;
        case 'Reit':count(1);ok=S(f,a);break;
        case '∧I':count(2);ok=f.k==='and'&&two((x,y)=>S(x,f.a)&&S(y,f.b));break;
        case '∧E':count(1);ok=a.k==='and'&&(S(f,a.a)||S(f,a.b));break;
        case '∨I':count(1);ok=f.k==='or'&&(S(a,f.a)||S(a,f.b));break;
        case '∨E':count(2);ok=two((x,y)=>x.k==='or'&&((pair(x.a,y)&&S(f,x.b))||(pair(x.b,y)&&S(f,x.a))));break;
        case '→E':count(2);ok=two((x,y)=>x.k==='imp'&&S(x.a,y)&&S(x.b,f));break;
        case '→I':count(0,1);ok=f.k==='imp'&&S(R[0].start.f,f.a)&&S(R[0].end.f,f.b);break;
        case '↔E':count(1);ok=a.k==='iff'&&f.k==='imp'&&((S(a.a,f.a)&&S(a.b,f.b))||(S(a.b,f.a)&&S(a.a,f.b)));break;
        case '↔I':{
          let conds=F;
          if(!F.length){count(0,2);conds=R.map(x=>B('imp',x.start.f,x.end.f));}
          else count(2);
          ok=f.k==='iff'&&conds.every(x=>x.k==='imp')&&((S(conds[0],B('imp',f.a,f.b))&&S(conds[1],B('imp',f.b,f.a)))||(S(conds[1],B('imp',f.a,f.b))&&S(conds[0],B('imp',f.b,f.a))));break;
        }
        case '¬E':count(1);ok=a.k==='not'&&a.a.k==='not'&&S(f,a.a.a);break;
        case '⊥I':count(2);ok=f.k==='bot'&&pair(a,b);break;
        case '¬I':{
          count(0,1);const {start,end}=R[0];
          ok=f.k==='not'&&S(f.a,start.f)&&(end.f.k==='bot'||meta.slice(0,end.no-1).some(x=>x.ok&&subpath(x.path,end.path)&&pair(x.f,end.f)));break;
        }
        case '∀E': count(1);ok=a.k==='all'&&instances(a,f).length>0;break;
        case '∃I': count(1);ok=f.k==='ex'&&instances(f,a).length>0;break;
        case '∀I':{
          count(1);if(f.k!=='all')break;
          const options=instances(f,a,mark);
          if(options.length&&options.every(t=>t.args.length))reject('함수 항은 항상 특정 함수값을 가리키므로 ∀I의 임의 이름이 될 수 없습니다.');
          const usable=options.filter(t=>!t.args.length);
          if(usable.length&&!usable.some(t=>t.vacuous||(!L.names(f).has(t.name)&&!assumptions.some(x=>L.names(x).has(t.name)))))reject('일반화할 이름이 전제·열린 가정·결론에 남아 있습니다. 필요한 보조 증명을 해제하고 그 이름의 모든 출현을 일반화하세요.');
          ok=usable.length>0;break;
        }
        case '∃E':{
          count(1,1);if(a.k!=='ex'||!S(f,R[0].end.f))break;
          const witness=instances(a,R[0].start.f);
          if(witness.length&&witness.every(t=>t.args.length))reject('∃E의 가정에는 함수 항 대신 새 이름을 써야 합니다.');
          const fresh=witness.filter(t=>!t.args.length);
          if(fresh.length&&!fresh.some(t=>t.vacuous||(!L.names(a).has(t.name)&&!L.names(f).has(t.name)&&!meta.slice(0,R[0].start.no-1).some(z=>z.f&&L.names(z.f).has(t.name)))))reject('존재 제거의 이름은 가정 전까지 쓰지 않은 새 이름이어야 하며 결론에도 남을 수 없습니다.');
          ok=fresh.length>0;break;
        }
        case '=I':count(0);ok=f.k==='eq'&&closed(f.a)&&termEq(f.a,f.b);break;
        case '=E':count(2);ok=two((x,y)=>x.k==='eq'&&(rewriteEq(y,f,x.a,x.b)||rewriteEq(y,f,x.b,x.a)));break;
        case 'DN':count(1);ok=S(f,N(N(a)));break;
        case 'MT':count(2);ok=two((x,y)=>x.k==='imp'&&pair(y,x.b)&&S(f,N(x.a)));break;
        case 'CA':count(2);ok=two((x,y)=>x.k==='imp'&&y.k==='imp'&&S(x.b,y.a)&&S(f,B('imp',x.a,y.b)));break;
        case 'CP':count(1);ok=a.k==='imp'&&S(f,B('imp',N(a.b),N(a.a)));break;
        case 'W':count(1);ok=f.k==='imp'&&S(f.b,a);break;
        case 'AC':{
          if(R.length){count(1,2);const x=F[0];ok=x.k==='or'&&R.every(z=>S(z.end.f,f))&&
            ((S(R[0].start.f,x.a)&&S(R[1].start.f,x.b))||(S(R[0].start.f,x.b)&&S(R[1].start.f,x.a)));}
          else{count(3);ok=F.some(x=>x.k==='or'&&F.some(y=>S(y,B('imp',x.a,f)))&&F.some(y=>S(y,B('imp',x.b,f))));}
          break;
        }
        default:count(1);ok=oneRewrite(a,f,key);
      }
      if(!ok)reject(descriptions[key]||'식과 규칙을 확인하세요.');
    }
    const last=meta[meta.length-1];
    const complete=meta.length>=premise.length&&last?.ok&&last.depth===0&&S(last.f,goal)&&meta.every(x=>x.ok);
    return {lines:meta,complete:Boolean(complete),goal};
  }
  function assess(q,draft) {
    const rows=(Array.isArray(draft)?draft:draft?.rows||[]).slice();
    while(rows.length>(q.premises?.length||0)&&!['formula','refs','rule','arbitrary'].some(k=>String(rows.at(-1)[k]||'').trim()))rows.pop();
    if(!rows.slice(q.premises?.length||0).some(row=>String(row.formula||'').trim()))return {status:'blank',fraction:0,reason:'전제 다음에 작성한 증명 행이 없습니다.'};
    try{
      const {lines,complete}=analyze(q,{...draft,rows});
      if(complete)return {status:'correct',fraction:1,reason:'모든 행의 규칙과 가정 범위를 확인했고, 본 증명에서 목표를 도출했습니다.'};
      const first=lines.find(x=>!x.ok);
      const milestones=(q.model||[]).filter(r=>!['Ass','Prem','Reit'].includes(rule(r.rule)) && r.formula);
      const steps=milestones.slice(0,-1).map(z=>L.parse(z.formula)).filter((f,i,all)=>!all.slice(0,i).some(x=>S(x,f)));
      const done=steps.filter(f=>lines.some(x=>x.ok&&!['Ass','Prem','Reit'].includes(x.key)&&S(x.f,f))).length;
      const fraction=steps.length?0.6*done/steps.length:0;
      const reason=(first?first.no+'행 · '+first.reason:'보조 증명을 모두 닫고 마지막 본 증명 행에서 목표를 도출하세요.')+(steps.length?' 확인된 중간 목표 '+done+'/'+steps.length+'개(배점의 60%). 완성된 다른 증명도 만점입니다.':'');
      return {status:fraction>0?'partial':'incorrect',fraction,reason};
    }catch(e){return {status:'incorrect',fraction:0,reason:e.message};}
  }
  function initial(q){
    return (q.premises||[]).map(formula=>({formula,rule:'Prem',refs:'',depth:0}));
  }
  function scaffold(q){
    const p=initial(q);
    const normalized=rows=>rows.map(r=>({...r,rule:rule(r.rule),refs:r.refs||'',depth:r.depth||0}));
    if(Array.isArray(q.starter)&&q.starter.length){
      const extra=normalized(q.starter);
      return extra[0].rule==='Prem'?extra:[...p,...extra];
    }
    const model=normalized(q.model||[]).filter(r=>r.rule!=='Prem');
    if(q.level<=2&&model.length){
      const n=q.level===1?Math.max(0,model.length-1):Math.min(Math.floor(model.length/2),3);
      const next=model[n];
      return [...p,...model.slice(0,n),{formula:'',rule:q.level===1?next.rule:'',refs:q.level===1?next.refs:'',depth:next.depth}];
    }
    return p;
  }
  function hint(q,draft,stage) {
    const rows=draft?.rows||initial(q), model=q.model||[];
    if(!model.length)return (q.hints||[])[Math.min(stage-1,(q.hints||[]).length-1)]||'목표 논리식의 주 연결사를 먼저 확인하세요.';
    const showRow=(r,i)=>(i+1)+'. '+('│ '.repeat(Number(r.depth||0)))+r.formula+'   '+(r.refs?r.refs+', ':'')+(labels[rule(r.rule)]||r.rule)+(r.arbitrary?' · 임의 '+r.arbitrary:'');
    if(stage>=4)return model.map(showRow).join('\n')+((q.solution||q.explanation)?'\n\n'+(q.solution||q.explanation):'');
    let i=0;
    try {
      const z=analyze(q,{rows,mode:q.mode});
      while(i<model.length&&i<z.lines.length&&z.lines[i].ok&&S(z.lines[i].f,L.parse(model[i].formula)))i++;
    }catch{}
    i=Math.min(i,model.length-1);const next=model[i];
    if(stage===1)return '모범 풀이의 다음 규칙은 '+(labels[rule(next.rule)]||next.rule)+'입니다. '+(descriptions[rule(next.rule)]||'이 가정에서 무엇을 도출할지 생각해 보세요.');
    if(stage===2)return '모범 풀이에서 다음으로 확보할 식은 '+next.formula+'입니다.'+(next.depth?' 열린 보조 증명 '+next.depth+'단계 안에서 도출합니다.':' 본 증명에 적을 식입니다.');
    return '모범 풀이의 다음 행\n'+showRow(next,i);
  }
  const css=`
    .proof-editor{--pe-line:var(--line,#d8deda);--pe-text:var(--text,inherit);font:inherit;color:inherit;min-width:0;container-type:inline-size}
    .proof-editor button,.proof-editor select,.proof-editor input{font:inherit;color:inherit}
    .proof-editor button{cursor:pointer}.proof-editor button:disabled{opacity:.45;cursor:default}
    .pe-summary,.pe-tools,.pe-keys,.pe-actions,.pe-picker{display:flex;align-items:center;flex-wrap:wrap;gap:.45rem}
    .pe-summary{justify-content:space-between;margin-bottom:.8rem}.pe-summary strong{font-size:1.15rem}
    .pe-summary small{margin-left:auto;font-size:.82rem;color:var(--muted,#617265)}
    .proof-editor select,.pe-mini,.pe-tools button,.pe-keys button,.pe-actions button,.pe-picker button{border:1px solid var(--pe-line);border-radius:.5rem;background:transparent;padding:.45rem .65rem;line-height:1.3}
    .proof-editor option{background:Canvas;color:CanvasText}
    .pe-tools{margin:.65rem 0}.pe-tools small,.pe-legend{opacity:.72}.pe-legend{font-size:.84rem;line-height:1.5;margin:.6rem 0}
    .pe-surface{overflow-x:auto;border:1px solid var(--pe-line);border-radius:.65rem}
    .pe-line{display:grid;grid-template-columns:2.1rem minmax(8rem,2.4fr) minmax(6.3rem,1.15fr) minmax(4.0rem,.62fr) 2.8rem 2rem;align-items:center;gap:.35rem;padding:.45rem .55rem;border-bottom:1px solid var(--pe-line);min-width:31.6rem}
    .pe-line:last-child{border-bottom:0}.pe-line.pe-header{font-size:.76rem;opacity:.74;padding-block:.55rem}
    .pe-num,.pe-code,.pe-line .pe-formula,.pe-keys button{font-family:'Cambria Math','Segoe UI Symbol',Georgia,serif}
    .pe-num{text-align:center;opacity:.7}.pe-line input,.pe-line select{width:100%;box-sizing:border-box;min-width:0}
    .pe-line input{background:transparent;border:1px solid var(--pe-line);border-radius:.35rem;padding:.35rem .45rem;line-height:1.4}.pe-line input:read-only{border-color:transparent}
    .pe-line select{padding:.37rem .2rem;font-size:.8rem}.pe-line select:disabled{opacity:.72}
    .pe-line .pe-formula{font-size:1.12rem}.pe-scope{display:flex;align-items:stretch;min-width:0}
    .pe-scope i{border-left:2px solid currentColor;margin-right:.24rem;opacity:.45;flex:none}
    .pe-scope.assumption input{border-bottom:2px solid currentColor}.pe-line .pe-x{background:transparent;border:0;color:inherit;opacity:.7;padding:.3rem}
    .pe-feedback{font-size:.84rem;line-height:1.5;margin:.2rem .6rem .55rem;border-left:3px solid #b46138;padding:.25rem .6rem}
    .pe-feedback.good{border-color:#339979}.pe-bad{background:rgba(210,100,60,.07)}
    .pe-keys{margin:.7rem 0}.pe-keys button{min-width:2rem;font-size:1.08rem;padding:.22rem .48rem}
    .pe-picker{border:1px solid var(--pe-line);border-radius:.5rem;padding:.5rem;margin-top:.5rem}.pe-picker:empty{display:none}.pe-picker small{width:100%}
    .pe-picker button{font-size:.8rem}.pe-actions{justify-content:flex-end;margin-top:.8rem}
    .pe-actions .pe-submit{background:var(--accent,#185e49);border-color:transparent;color:#fff;font-weight:650}
    .pe-actions .pe-advance{background:var(--accent2,#e0f0e8);color:var(--ink,inherit);border-color:var(--pe-line);font-weight:650}
    .pe-line:focus-within{background:var(--soft,#f3f6f2)}.pe-line.pe-header:focus-within{background:none}
    .pe-guided{display:flex;align-items:center;gap:.5rem;font-size:.84rem;color:var(--muted,#617265);margin:.4rem 0}
    .pe-guided button{margin:0}.pe-guided:empty{display:none}
    .pe-message{font-size:.9rem;line-height:1.6;margin:.5rem 0;white-space:pre-wrap}.pe-focus-note{font-size:.8rem;opacity:.7}
    .pe-control{min-width:0}.pe-control>span{display:none}
    @container(max-width:540px){.pe-line{min-width:0;grid-template-columns:1.4rem minmax(4.5rem,2fr) minmax(4.1rem,1fr) minmax(2.5rem,.6fr) 2rem 1.1rem;gap:.2rem;padding:.42rem .25rem}.pe-line input{padding:.32rem .2rem}.pe-tools small{width:100%}.pe-line .pe-x{padding:.2rem 0}}
    @container(max-width:430px){
      .pe-header.pe-line{display:none}
      .pe-line{grid-template-columns:1.45rem minmax(0,1.25fr) minmax(0,.75fr) minmax(0,.65fr) 1.55rem;gap:.35rem .3rem;padding:.5rem .3rem}
      .pe-num{grid-area:1/1}.pe-scope{grid-area:1/2/2/5}.pe-x{grid-area:1/5}
      .pe-rule{grid-area:2/2}.pe-refs{grid-area:2/3}.pe-mark{grid-area:2/4}
      .pe-control>span{display:block;font-size:.67rem;color:var(--muted,#617265);margin-bottom:.15rem}
      .pe-premise .pe-control,.pe-premise .pe-x{display:none}
      .pe-premise::after{content:'전제';grid-area:1/5;font-size:.66rem;color:var(--muted,#617265);text-align:center}
    }
  `;
  function mount(container,q,opts={}){
    container.replaceChildren();
    const make=(tag,cls='',txt='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=txt;return e;};
    if(!document.getElementById('proof-editor-style')){const style=make('style','',css);style.id='proof-editor-style';document.head.append(style);}
    const root=make('section','proof-editor');container.append(root);
    let saved=opts.draft||{};
    const premCount=q.premises?.length||0;
    const template=opts.exam?[]:scaffold(q);
    const normalize=rows=>rows.map(r=>({formula:r.formula||'',rule:rule(r.rule),depth:Number(r.depth||0),refs:Array.isArray(r.refs)?r.refs.join(','):String(r.refs||''),arbitrary:r.arbitrary||''}));
    // Old versions saved an untouched answer template just by opening a low-level exercise.
    if(!opts.exam&&!saved.editorVersion&&Array.isArray(saved.rows)&&template.length>premCount
      &&saved.nextDepth===(template.at(-1)?.depth||0)&&saved.mode===(q.mode||'basic')
      &&JSON.stringify(normalize(saved.rows).map(comparable))===JSON.stringify(normalize(template).map(comparable)))saved={};
    function comparable(r){return {...r,formula:L.compactNotation(r.formula)};}
    const rows=normalize(Array.isArray(saved.rows)?saved.rows:initial(q));
    let nextDepth=Number.isInteger(saved.nextDepth)?saved.nextDepth:rows.at(-1)?.depth||0;
    let mode=q.mode==='basic'?'basic':saved.mode||q.mode||'basic', focusIx=rows.length-1, report=null;
    const draft=()=>({rows:rows.map(r=>({...r})),nextDepth,mode,editorVersion:2});
    const save=()=>opts.onDraft?.(draft());
    const summary=make('div','pe-summary'),title=make('strong','','나의 증명'),modeSelect=make('select');
    modeSelect.setAttribute('aria-label','허용 규칙');
    for(const [value,s] of [['basic','기본 규칙'],['derived','기본 + 파생규칙']]){
      if(value==='derived'&&q.mode==='basic')continue;
      const o=make('option','',s);o.value=value;modeSelect.append(o);
    }
    modeSelect.value=mode;modeSelect.disabled=Boolean(opts.exam)||q.mode==='basic';
    const depthText=make('small');
    summary.append(title,depthText,modeSelect);root.append(summary);
    const legend=make('p','pe-legend',opts.exam?'수식과 규칙, 근거 줄을 작성하세요. Shift + Enter로 다음 행을 만듭니다.':'수식과 규칙, 근거 줄을 입력한 뒤 Enter로 한 단계를 확인하세요. 이전 행도 눌러 고칠 수 있습니다.');root.append(legend);
    const surface=make('div','pe-surface'),picker=make('div','pe-picker'),tools=make('div','pe-tools'),keys=make('div','pe-keys'),msg=make('div','pe-message'),actions=make('div','pe-actions'),guide=make('div','pe-guided');
    msg.setAttribute('role','status');root.append(surface,picker,keys,tools,actions,msg,guide);
    const button=(s,fn,cls='')=>{const b=make('button',cls,s);b.type='button';b.addEventListener('click',fn);return b;};
    const allInputs=()=>Array.from(surface.querySelectorAll('.pe-formula'));
    const history=[];
    const remember=()=>{history.push({...draft(),focusIx});if(history.length>32)history.shift();undo.disabled=false;};
    const undo=button('↶ 되돌리기',()=>{
      const last=history.pop();if(!last)return;
      rows.splice(0,rows.length,...last.rows);nextDepth=last.nextDepth;mode=last.mode;modeSelect.value=mode;
      redraw();focus(Math.min(last.focusIx,rows.length-1));msg.textContent='직전 편집을 되돌렸습니다.';
      undo.disabled=!history.length;
    });
    undo.disabled=true;
    function focus(index){focusIx=index;const el=allInputs()[index];if(el)el.focus();}
    function redraw(touch=true){
      report=null;msg.textContent='';render();if(touch)save();
    }
    function appendRow(ass=false,track=true){
      if(rows.length>=240){msg.textContent='최대 240행까지 작성할 수 있습니다.';return;}
      const last=rows.at(-1),reuse=last&&rows.length>premCount&&!last.formula&&!last.refs&&!last.rule;
      if(track&&(!reuse||ass||last.depth!==nextDepth))remember();
      if(ass)nextDepth++;
      const r={formula:'',rule:ass?'Ass':'',refs:'',depth:nextDepth,arbitrary:''};
      if(reuse)rows[rows.length-1]=r;else rows.push(r);
      redraw();focus(rows.length-1);
    }
    function deleteRow(ix){
      if(ix<premCount)return;
      remember();
      const no=ix+1;rows.splice(ix,1);
      for(const row of rows)row.refs=row.refs.replace(/\d+/g,number=>Number(number)===no?'?':String(Number(number)>no?Number(number)-1:Number(number)));
      nextDepth=Math.min(nextDepth,rows.at(-1)?.depth||0);
      if(rows.length===premCount)rows.push({formula:'',rule:'',refs:'',depth:0,arbitrary:''});
      focusIx=Math.min(ix,rows.length-1);redraw();
    }
    const add=button('＋ 행 추가',()=>appendRow()),open=button('가정 열기',()=>appendRow(true)),close=button('가정 해제',()=>{
      if(!nextDepth)return;
      remember();nextDepth--;
      const last=rows.at(-1);if(last&&!last.formula&&!last.rule&&!last.refs)last.depth=nextDepth;
      redraw();msg.textContent=nextDepth?'다음 행은 보조 증명 '+nextDepth+'단계에 추가됩니다.':'다음 행은 본 증명에 추가됩니다.';
    });
    const insert=button('선택 행 아래 삽입',()=>{
      if(rows.length>=240)return;
      const index=Math.max(premCount,Math.min(rows.length,focusIx+1));
      remember();
      for(const row of rows)row.refs=row.refs.replace(/\d+/g,number=>String(Number(number)>index?Number(number)+1:Number(number)));
      rows.splice(index,0,{formula:'',rule:'',refs:'',depth:rows[index-1]?.depth||0,arbitrary:''});
      redraw();focus(index);
    });
    tools.append(open,close,add,insert,undo);
    const activeFormula=()=>allInputs()[focusIx]&&!allInputs()[focusIx].readOnly?allInputs()[focusIx]:allInputs().filter(e=>!e.readOnly).at(-1);
    L.renderKeyboard(activeFormula,keys);
    const bottom=button('⊥',()=>{const field=activeFormula();if(!field)return;field.focus();field.setRangeText('⊥',field.selectionStart,field.selectionEnd,'end');field.dispatchEvent(new Event('input',{bubbles:true}));});
    bottom.setAttribute('aria-label','모순 기호 ⊥ 입력');bottom.onmousedown=e=>e.preventDefault();keys.append(bottom);
    const hasStep=list=>list.slice(premCount).some(r=>r.formula||r.rule||r.refs||r.arbitrary||r.depth);
    const filled=()=>hasStep(rows);
    function updateGuide(){
      if(opts.exam||!hasStep(template)){guide.replaceChildren();return;}
      if(filled()){guide.replaceChildren();return;}
      if(guide.childElementCount)return;
      const start=button('빈칸 연습 시작',()=>{
        if(filled())return;remember();rows.splice(0,rows.length,...normalize(template));
        nextDepth=rows.at(-1)?.depth||0;
        redraw();focus(Math.max(premCount,rows.findIndex((r,i)=>i>=premCount&&!r.formula)));opts.onScaffold?.();
        msg.textContent='제공된 단계 다음의 빈칸을 채워 보세요.';
      },'pe-mini');
      guide.append(start,make('span','','풀이 앞부분을 제공하는 힌트입니다.'));
    }
    function showRefs(ix,el) {
      picker.replaceChildren();
      const info=make('small','',(ix+1)+'행의 참조 선택 · 선택한 번호를 다시 누르면 해제합니다.');picker.append(info);
      const toggle=t=>{remember();const parts=String(rows[ix].refs||'').split(',').map(x=>x.trim()).filter(Boolean),j=parts.indexOf(t);if(j<0)parts.push(t);else parts.splice(j,1);rows[ix].refs=parts.join(',');el.value=rows[ix].refs;clearFeedback();save();};
      for(let n=0;n<ix;n++){
        picker.append(button(String(n+1),()=>toggle(String(n+1))));
        const sameDepth=rows[n].depth===rows[ix].depth&&['→I','¬I','∃E'].includes(rule(rows[ix].rule));
        if(rule(rows[n].rule)==='Ass'&&(rows[n].depth===rows[ix].depth+1||sameDepth)){
          let end=n;
          while(end+1<ix&&rows[end+1].depth>=rows[n].depth&&!(rule(rows[end+1].rule)==='Ass'&&rows[end+1].depth===rows[n].depth))end++;
          if(rows[end].depth===rows[n].depth&&(!sameDepth||end===ix-1))picker.append(button((n+1)+'–'+(end+1),()=>toggle((n+1)+'-'+(end+1))));
        }
      }
      picker.append(button('접기',()=>picker.replaceChildren()));
    }
    function clearFeedback(){
      if(report){report=null;surface.querySelectorAll('.pe-feedback').forEach(e=>e.remove());surface.querySelectorAll('.pe-bad').forEach(e=>e.classList.remove('pe-bad'));}
      msg.textContent='';updateGuide();
    }
    // One undo entry per field visit, in addition to structural operations.
    function trackField(el){
      let started=false;
      el.addEventListener('focus',()=>{started=false;});
      el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{
        if(!started){remember();started=true;}
      },true);
    }
    function render(){
      surface.replaceChildren();picker.replaceChildren();
      const header=make('div','pe-line pe-header');
      ['줄','명제','추론 규칙','근거 줄','임의',''].forEach(t=>header.append(make('span','',t)));surface.append(header);
      const control=(className,caption,field)=>{const label=make('label','pe-control '+className);label.append(make('span','',caption),field);return label;};
      rows.forEach((r,ix)=>{
        const locked=ix<premCount,line=make('div','pe-line'+(locked?' pe-premise':''));line.addEventListener('focusin',()=>{focusIx=ix;});
        line.append(make('span','pe-num',String(ix+1)));
        const indent=make('div','pe-scope'+(r.rule==='Ass'?' assumption':''));
        for(let j=0;j<Math.min(20,r.depth);j++)indent.append(make('i'));
        const form=make('input','pe-formula');form.type='text';form.value=locked?L.compactNotation(r.formula||''):r.formula||'';form.setAttribute('aria-label',(ix+1)+'행 논리식');form.readOnly=locked;form.spellcheck=false;form.autocomplete='off';form.placeholder='논리식';
        form.addEventListener('focus',()=>{focusIx=ix;picker.replaceChildren();});
        form.addEventListener('input',()=>{r.formula=form.value;clearFeedback();save();});indent.append(form);line.append(indent);
        const select=make('select');select.setAttribute('aria-label',(ix+1)+'행 규칙');
        const choices=locked?['Prem']:r.rule==='Ass'?['Ass']:['',...base,...(mode==='derived'?derived:[])];
        if(r.rule&&!choices.includes(r.rule))choices.push(r.rule);
        for(const k of choices){const o=make('option','',labels[k]||'규칙 선택');o.value=k;select.append(o);}
        select.value=r.rule;select.disabled=locked||r.rule==='Ass';
        select.addEventListener('change',()=>{r.rule=select.value;clearFeedback();save();});line.append(control('pe-rule','추론 규칙',select));
        const ref=make('input');ref.value=r.refs||'';ref.readOnly=locked||r.rule==='Ass';ref.placeholder=ref.readOnly?'':'줄 번호';ref.setAttribute('aria-label',(ix+1)+'행 참조');
        ref.addEventListener('focus',()=>{if(!ref.readOnly)showRefs(ix,ref);});ref.addEventListener('input',()=>{r.refs=ref.value;clearFeedback();save();});line.append(control('pe-refs','근거 줄',ref));
        const mark=make('input');mark.value=r.arbitrary||'';mark.placeholder=locked?'':'이름';mark.readOnly=locked;mark.title='임의의 이름 (예: a)';mark.setAttribute('aria-label',(ix+1)+'행 임의 이름');
        mark.addEventListener('input',()=>{r.arbitrary=mark.value;clearFeedback();save();});line.append(control('pe-mark','임의 이름',mark));
        if(!locked)[form,select,ref,mark].forEach(trackField);
        const del=button('×',()=>deleteRow(ix),'pe-x');del.disabled=locked;del.setAttribute('aria-label',(ix+1)+'행 삭제');line.append(del);surface.append(line);
        if(report && !opts.exam && !locked){
          const item=report.lines[ix];if(!item.ok)line.classList.add('pe-bad');
          surface.append(make('div','pe-feedback'+(item.ok?' good':''),item.ok?'✓ 규칙과 참조 범위가 맞습니다.':item.reason));
        }
      });
      depthText.textContent=nextDepth?'가정 범위 · 깊이 '+nextDepth:'기본 범위';updateGuide();
      close.disabled=nextDepth<=0;open.disabled=nextDepth>=20;
    }
    function check(){if(opts.exam)return;report=analyze(q,draft());render();const first=report.lines.find((line,i)=>!line.ok&&rows[i].formula.trim());if(first)opts.onMistake?.(first.reason);msg.textContent=report.complete?'모든 행이 유효하며 결론에 도달했습니다.':'행 아래의 검토 결과를 확인하세요.';}
    const submit=()=>{save();const result=assess(q,draft());if(!opts.exam){if(result.status==='blank'){focus(premCount);msg.textContent=result.reason;return;}report=analyze(q,draft());render();msg.textContent=result.reason;}else msg.textContent='현재 답안을 기록했습니다.';opts.onGrade?.(result);};
    function advance(){
      if(opts.exam)return;
      const ix=Math.max(premCount,Math.min(focusIx,rows.length-1)),r=rows[ix];
      if(!r?.formula.trim()){focus(ix);msg.textContent=(ix+1)+'행에 논리식을 입력하세요.';return;}
      const prefix=rows.slice(0,ix+1);
      let checked=analyze(q,{rows:prefix,mode}), autoClose=false;
      if(!checked.lines.at(-1).ok&&ix===rows.length-1&&r.depth>0&&['→I','¬I','∃E'].includes(r.rule)){
        const candidate=prefix.slice();candidate[ix]={...r,depth:r.depth-1};
        const atOuterDepth=analyze(q,{rows:candidate,mode});
        if(atOuterDepth.lines.every(line=>line.ok)){checked=atOuterDepth;autoClose=true;}
      }
      const first=checked.lines.find(line=>!line.ok);
      if(first){opts.onMistake?.(first.reason);focus(first.no-1);msg.textContent=first.no+'행 · '+first.reason;return;}
      if(autoClose){remember();r.depth--;nextDepth=r.depth;}
      if(checked.complete&&ix===rows.length-1){submit();return;}
      if(ix===rows.length-1)appendRow(false,!autoClose);
      else focus(ix+1);
      msg.textContent=(ix+1)+'행을 확인했습니다.'+(autoClose?' 가정을 해제했습니다.':'');
    }
    if(!opts.exam)actions.append(button('단계 확인 & 추가',advance,'pe-advance'),button('행별 검사',check));
    actions.append(button(opts.exam?'답안 기록':'증명 제출',submit,'pe-submit'));
    modeSelect.addEventListener('change',()=>{remember();mode=modeSelect.value;redraw();});
    root.addEventListener('keydown',e=>{
      if(e.isComposing||e.keyCode===229||e.key!=='Enter')return;
      if(e.ctrlKey||e.metaKey){e.preventDefault();if(opts.exam)submit();else check();}
      else if(e.shiftKey){e.preventDefault();appendRow();}
      else if(!opts.exam&&e.target.matches('input:not([readonly])')){e.preventDefault();advance();}
    });
    if(!rows.length||rows.length===premCount)rows.push({formula:'',rule:'',refs:'',arbitrary:'',depth:0});
    render();save();
    return {draft,assess:()=>assess(q,draft()),check};
  }
  return {analyze,assess,mount,hint,initial,labels,descriptions,base,derived};
})();
