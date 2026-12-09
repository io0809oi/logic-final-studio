/* Handouts 9, 13, 15 and 16. The parser preserves the position in the student's input. */
globalThis.Logic = (() => {
  'use strict';
  const binary = new Set(['and','or','imp','iff','nand']);
  const opener = {'(':')','[':']','{':'}'};
  const variable = s => /^[uvwxyz]\d*$/.test(s);
  const letters = /^[a-z]\d*$/;
  const upper = /^[A-Z]\d*$/;
  const tokens = {'<->':'↔','<=>':'↔','->':'→','=>':'→','!=':'≠','⇔':'↔','≡':'↔','⇒':'→','~':'¬','!':'¬','∼':'¬','&':'∧','^':'∧','•':'∧','@':'∀','$':'∃','|':'↑','⊃':'→','＄':'∃'};
  const subs='₀₁₂₃₄₅₆₇₈₉';
  function syntax(pos,message) {
    const err = new Error((pos+1)+'번째 위치 · '+message);
    err.pos=pos; return err;
  }
  function tokenize(raw) {
    if (typeof raw!=='string' || raw.length>2500) throw syntax(0,'논리식은 2,500자 이내로 입력하세요.');
    let source='',offset=0;
    const positions=[];
    for(const glyph of raw){
      const start=offset;offset+=glyph.length;
      if(/[\u200b-\u200d\u2060\u2061\ufeff]/u.test(glyph))continue;
      let plain=glyph;
      if(/[\uff01-\uff5e]/u.test(glyph))plain=glyph.normalize('NFKC');
      else if(/[\u2100-\u214f\u{1d400}-\u{1d7ff}]/u.test(glyph)){
        const letter=glyph.normalize('NFKC');
        if(/^[A-Za-z0-9]$/.test(letter))plain=letter;
      }
      source+=plain;
      for(let j=0;j<plain.length;j++)positions.push(start);
    }
    const out=[];
    const re=/\s+|<->|<=>|->|=>|!=|[A-Za-z][0-9₀-₉]*|[0-9]+|./gu;
    for (const m of source.matchAll(re)) {
      if (/^\s+$/.test(m[0])) continue;
      const s=m[0].replace(/[₀-₉]/g,c=>String(subs.indexOf(c)));
      out.push({s:tokens[s]||s,pos:positions[m.index],subscript:/[₀-₉]/.test(m[0]),digitsAt:positions[m.index+1]});
    }
    out.push({s:'',pos:raw.length}); return out;
  }
  function reader(raw,vocabulary) {
    const t=tokenize(raw); let i=0;
    // A plain digit immediately after a symbol can also be a symbol index.
    // Only resolve it as a numeric argument when the exercise declares that reading.
    if(vocabulary)for(let j=t.length-2;j>=0;j--){
      const token=t[j],match=/^([A-Z])([0-9]+)$/.exec(token.s);
      if(!match||token.subscript||Object.hasOwn(vocabulary.predicates,token.s)||!vocabulary.predicates[match[1]]||!vocabulary.numbers.has(match[2]))continue;
      t.splice(j,1,{s:match[1],pos:token.pos},{s:match[2],pos:token.digitsAt});
    }
    const at=(n=0)=>t[i+n]?.s??'';
    const fail=m=>{throw syntax(t[i]?.pos??raw.length,m);};
    const take=()=>t[i++].s;
    function expect(c,msg) { if(at()!==c) fail(msg||('‘'+c+'’가 필요합니다.')); take(); }
    function startsIdentity(offset=0) {
      let j=offset;
      if(letters.test(at(j))||/^\d+$/.test(at(j)))j++;
      else if(at(j)!=='(')return false;
      if(at(j)==='(') {
        let d=0;
        do{const c=at(j++);if(!c)return false;if(c==='(')d++;if(c===')')d--;}while(d);
      }
      return at(j)==='='||at(j)==='≠';
    }
    function startsFormula(offset) {
      // In Pv(Q & R), v is disjunction. In Rv(a,b), v(a,b) is a term.
      // Parentheses can also enclose the left term of an identity.
      while(at(offset)==='(') {
        if(startsIdentity(offset))return true;
        offset++;
      }
      const first=at(offset);
      return upper.test(first)||['¬','∀','∃','⊥','[','{'].includes(first)||startsIdentity(offset);
    }
    function term() {
      if(at()==='('){take();const nested=term();expect(')');return nested;}
      const pos=t[i].pos;
      if (!letters.test(at()) && !/^\d+$/.test(at())) fail('이름·변항·함수 항이 와야 합니다.');
      const name=take(), args=[];
      if (at()==='(') {
        take(); if (at()===')') fail('함수의 논항이 비어 있습니다.');
        args.push(term()); while(at()===',') {take(); args.push(term());}
        expect(')','함수의 논항 뒤에 쉼표나 닫는 괄호가 필요합니다.');
      }
      const result={name,args};
      Object.defineProperty(result,'pos',{value:pos});
      return result;
    }
    function binder() {
      const k=take()==='∀'?'all':'ex';
      if(!variable(at())) fail('양화사 뒤에는 변항 u, v, w, x, y, z 또는 첨자 변항을 쓰세요.');
      return {k,v:take()};
    }
    function unary() {
      if(at()==='¬') {take(); return {k:'not',a:unary()};}
      if(at()==='⊥') {take(); return {k:'bot'};}
      if(at()==='∀'||at()==='∃') {
        const q=binder(); if(at()==='.')take(); return {...q,a:unary()};
      }
      if (Object.hasOwn(opener,at())&&!startsIdentity()) {
        const close=opener[take()];
        if((at()==='∀'||at()==='∃')&&at(2)===close) {
          const q=binder();expect(close);return {...q,a:unary()};
        }
        const f=expr(0);expect(close,'열린 괄호에 대응하는 ‘'+close+'’가 필요합니다.');return f;
      }
      if(upper.test(at())) {
        const name=take(),args=[];
        const wrapped=at()==='(';
        let afterComma=false;
        if(wrapped)take();
        while(letters.test(at())||/^\d+$/.test(at())||(wrapped&&at()==='(')) {
          if(!wrapped&&!afterComma&&at()==='v'&&startsFormula(1))break;
          args.push(term());
          afterComma=false;
          if(at()===','){
            take();afterComma=true;
            if(!letters.test(at())&&!/^\d+$/.test(at())&&!(wrapped&&at()==='('))fail('쉼표 뒤에 술어의 다음 논항이 필요합니다.');
          }
        }
        if(wrapped){if(!args.length)fail('술어의 논항이 비어 있습니다.');expect(')','술어의 논항 뒤에 닫는 괄호가 필요합니다.');}
        return {k:'atom',name,args};
      }
      if(letters.test(at()) || /^\d+$/.test(at()) || startsIdentity()) {
        const a=term(),s=at();
        if(s!=='='&&s!=='≠') fail('항만으로는 문장이 되지 않습니다. 동일성 기호나 술어를 확인하세요.');
        take();const eq={k:'eq',a,b:term()};return s==='='?eq:{k:'not',a:eq};
      }
      fail('술어, 부정 기호, 양화사 또는 여는 괄호로 식을 시작하세요.');
    }
    const ops={'↔':['iff',1],'→':['imp',2],'∨':['or',3],v:['or',3],'↑':['nand',3],'∧':['and',4]};
    function expr(min) {
      let f=unary();
      while(Object.hasOwn(ops,at())&&ops[at()][1]>=min) {
        const [k,n]=ops[take()];f={k,a:f,b:expr(k==='imp'?n:n+1)};
      }
      return f;
    }
    return {formula(){const f=expr(0);if(at())fail('앞 식과 이 기호 사이의 연결사 또는 괄호를 확인하세요.');return f;},term(){const x=term();if(at())fail('하나의 항만 입력하세요.');return x;}};
  }
  function visit(f,cb,tcb,scope=[]) {
    cb?.(f,scope);
    const walkTerm=t=>{tcb?.(t,scope);t.args.forEach(walkTerm);};
    if(f.k==='atom') f.args.forEach(walkTerm);
    else if(f.k==='eq') {walkTerm(f.a);walkTerm(f.b);}
    else if(f.k==='all'||f.k==='ex')visit(f.a,cb,tcb,[...scope,f.v]);
    else if(f.k==='not')visit(f.a,cb,tcb,scope);
    else if(binary.has(f.k)){visit(f.a,cb,tcb,scope);visit(f.b,cb,tcb,scope);}
  }
  function signature(f) {
    const sig={predicates:{},functions:{},constants:[]};
    function add(map,key,n) {
      if (Object.hasOwn(map,key)&&map[key]!==n) throw new Error(key+'의 항수가 '+map[key]+'자리와 '+n+'자리로 섞였습니다.');
      map[key]=n;
    }
    visit(f,(x)=>{if(x.k==='atom')add(sig.predicates,x.name,x.args.length);},(x,scope)=>{
      if(x.args.length)add(sig.functions,x.name,x.args.length);
      else if(!scope.includes(x.name)&&!variable(x.name)&&!sig.constants.includes(x.name))sig.constants.push(x.name);
    });return sig;
  }
  function checkedFormula(s,vocabulary){const f=reader(s,vocabulary).formula();signature(f);return f;}
  function parse(s){return checkedFormula(s);}
  function parseInContext(raw,formulas){
    const vocabulary={predicates:{},numbers:new Set()};
    for(const formula of formulas){
      const sig=signature(formula);Object.assign(vocabulary.predicates,sig.predicates);
      for(const constant of sig.constants)if(/^\d+$/.test(constant))vocabulary.numbers.add(constant);
    }
    return checkedFormula(raw,vocabulary);
  }
  const term=s=>reader(s).term();
  function names(f){const r=new Set();visit(f,null,(t,scope)=>{if(!t.args.length&&!scope.includes(t.name))r.add(t.name);});return r;}
  const free=f=>new Set([...names(f)].filter(variable));
  function printTerm(t){return t.name+(t.args.length?'('+t.args.map(printTerm).join(',')+')':'');}
  function printPredicate(name,args){
    return name+args.map(t=>(/^\d/.test(t.name)?' ':'')+printTerm(t)).join('');
  }
  // Formula fragments in instructions and feedback keep their surrounding prose
  // and connective style. Only rewrite a complete, parseable predicate call.
  function compactNotation(text){
    if(typeof text!=='string'||!text.includes('('))return text;
    const re=/[A-Z][0-9₀-₉]*\(/g;
    let output='',cursor=0,match;
    while((match=re.exec(text))){
      if(match.index>0&&/[A-Z]/.test(text[match.index-1]))continue;
      let end=re.lastIndex,level=1;
      for(;end<text.length&&level;end++){
        if(text[end]==='(')level++;else if(text[end]===')')level--;
        else if(!/[a-z0-9₀-₉, \t]/.test(text[end]))break;
      }
      if(level!==0)continue;
      const fragment=text.slice(match.index,end);
      try{
        const f=parse(fragment);if(f.k!=='atom'||!f.args.length)continue;
        output+=text.slice(cursor,match.index)+printPredicate(f.name,f.args);
        re.lastIndex=cursor=end;
      }catch{/* The parenthesis belongs to another part of the sentence. */}
    }
    return cursor?output+text.slice(cursor):text;
  }
  const signs={and:' & ',or:' ∨ ',imp:' → ',iff:' ⇔ ',nand:' ↑ '};
  function print(f) {
    if(f.k==='atom') return printPredicate(f.name,f.args);
    if(f.k==='eq')return printTerm(f.a)+'='+printTerm(f.b);
    if(f.k==='bot')return '⊥';
    if(f.k==='not')return '~'+print(f.a);
    if(f.k==='all'||f.k==='ex')return '('+(f.k==='all'?'∀':'∃')+f.v+')'+print(f.a);
    return '('+print(f.a)+signs[f.k]+print(f.b)+')';
  }
  function termKey(t,scope=[]) {
    const depth=t.args.length?-1:scope.lastIndexOf(t.name);
    return depth>=0?'#'+(scope.length-1-depth):[t.name,...t.args.map(z=>termKey(z,scope))];
  }
  function treeKey(f,scope=[]) {
    if(f.k==='atom')return ['atom',f.name,...f.args.map(t=>termKey(t,scope))];
    if(f.k==='eq')return ['eq',termKey(f.a,scope),termKey(f.b,scope)];
    if(f.k==='all'||f.k==='ex')return [f.k,treeKey(f.a,[...scope,f.v])];
    if(binary.has(f.k))return [f.k,treeKey(f.a,scope),treeKey(f.b,scope)];
    return f.k==='not'?['not',treeKey(f.a,scope)]:['bot'];
  }
  const same=(a,b)=>Boolean(a&&b&&JSON.stringify(treeKey(a))===JSON.stringify(treeKey(b)));
  function mapTerms(f,fn) {
    if(f.k==='atom')return {...f,args:f.args.map(fn)};
    if(f.k==='eq')return {...f,a:fn(f.a),b:fn(f.b)};
    return f;
  }
  function termLeaves(t){return t.args.length?t.args.flatMap(termLeaves):[t.name];}
  function subst(f,v,replacement) {
    const repNames=termLeaves(replacement);
    const used=new Set([v,...repNames]);
    visit(f,(n)=>{if(n.v)used.add(n.v);},(t)=>used.add(t.name));
    function walk(n,old,rep) {
      if(n.k==='all'||n.k==='ex') {
        if(n.v===old)return n;
        if(!names(n.a).has(old))return n;
        let body=n.a,bound=n.v;
        if(termLeaves(rep).includes(bound)) {
          let i=1;while(used.has('z'+i))i++;
          const fresh='z'+i;used.add(fresh);
          body=walk(body,bound,{name:fresh,args:[]});bound=fresh;
        }
        return {...n,v:bound,a:walk(body,old,rep)};
      }
      if(binary.has(n.k))return {...n,a:walk(n.a,old,rep),b:walk(n.b,old,rep)};
      if(n.k==='not')return {...n,a:walk(n.a,old,rep)};
      const transform=t=>!t.args.length&&t.name===old?rep:{...t,args:t.args.map(transform)};
      return mapTerms(n,transform);
    }
    return walk(f,v,replacement);
  }
  function normalize(f,neg=false,scope=[],budget={left:9000}) {
    if(--budget.left<0)throw new RangeError('동치 변환 검토 범위 초과');
    const n=(x,pol=neg)=>normalize(x,pol,scope,budget);
    const op=(k,a,b)=>{
      const items=[a,b].flatMap(x=>x[0]===k?x.slice(1):[x]);
      const ordered=[...new Set(items.map(x=>JSON.stringify(x)))].sort().map(s=>JSON.parse(s));
      return ordered.length===1?ordered[0]:[k,...ordered];
    };
    if(f.k==='not')return n(f.a,!neg);
    if(f.k==='bot')return [neg?'T':'F'];
    if(f.k==='eq') {
      const terms=[termKey(f.a,scope),termKey(f.b,scope)].map(x=>JSON.stringify(x)).sort();
      return [neg?'neq':'eq',...terms];
    }
    if(f.k==='atom')return [neg?'negative':'positive',f.name,...f.args.map(t=>termKey(t,scope))];
    if(f.k==='all'||f.k==='ex') {
      if(!names(f.a).has(f.v))return n(f.a);
      const kind=neg?(f.k==='all'?'ex':'all'):f.k;
      return [kind,normalize(f.a,neg,[...scope,f.v],budget)];
    }
    if(f.k==='imp')return op(neg?'and':'or',n(f.a,!neg),n(f.b));
    if(f.k==='iff')return op('and',op('or',n(f.a,true),n(f.b,neg)),op('or',n(f.a,false),n(f.b,!neg)));
    if(f.k==='nand')return op(neg?'and':'or',n(f.a,!neg),n(f.b,!neg));
    return op(neg?(f.k==='and'?'or':'and'):f.k,n(f.a),n(f.b));
  }
  function evaluate(f,m,env={},budget={left:150000}) {
    if(--budget.left<0)throw new RangeError('유한 모델 검토 범위 초과');
    const tv=t=>{
      if(!t.args.length) {
        if(Object.hasOwn(env,t.name))return env[t.name];
        if(!Object.hasOwn(m.constants||{},t.name))throw new Error(t.name+'의 지시 대상이 필요합니다.');
        return m.constants[t.name];
      }
      const key=t.args.map(tv).join(','),table=m.functions?.[t.name];
      if(!table || !Object.hasOwn(table,key))throw new Error(printTerm(t)+'의 함수값이 필요합니다.');
      return table[key];
    };
    const ev=x=>evaluate(x,m,env,budget);
    switch(f.k){
      case 'bot':return false;
      case 'eq':return tv(f.a)===tv(f.b);
      case 'atom':{
        const row=f.args.map(tv);
        if(!Object.hasOwn(m.predicates||{},f.name))throw new Error(f.name+'의 외연이 필요합니다.');
        return m.predicates[f.name].some(tuple=>tuple.length===row.length&&tuple.every((a,i)=>a===row[i]));
      }
      case 'not':return !ev(f.a);
      case 'and':return ev(f.a)&&ev(f.b);
      case 'or':return ev(f.a)||ev(f.b);
      case 'nand':return !(ev(f.a)&&ev(f.b));
      case 'imp':return !ev(f.a)||ev(f.b);
      case 'iff':return ev(f.a)===ev(f.b);
      case 'all':return m.domain.every(d=>evaluate(f.a,m,{...env,[f.v]:d},budget));
      case 'ex':return m.domain.some(d=>evaluate(f.a,m,{...env,[f.v]:d},budget));
    }
  }
  function paraphrase(f) {
    const p=paraphrase;
    switch(f.k){
      case 'atom':return f.args.length?print(f)+'가 성립한다':f.name+'가 참이다';
      case 'eq':return printTerm(f.a)+'와 '+printTerm(f.b)+'가 같은 대상이다';
      case 'bot':return '모순이다';
      case 'not':return '「'+p(f.a)+'」가 거짓이다';
      case 'and':return '「'+p(f.a)+'」와 「'+p(f.b)+'」가 모두 참이다';
      case 'or':return '「'+p(f.a)+'」와 「'+p(f.b)+'」 중 적어도 하나가 참이다';
      case 'imp':return '「'+p(f.a)+'」이면 「'+p(f.b)+'」';
      case 'iff':return '「'+p(f.a)+'」와 「'+p(f.b)+'」의 진리값이 같다';
      case 'nand':return '「'+p(f.a)+'」와 「'+p(f.b)+'」가 동시에 성립하지 않는다';
      case 'all':return '모든 '+f.v+'에 대해 「'+p(f.a)+'」';
      case 'ex':return '어떤 '+f.v+'에 대해 「'+p(f.a)+'」';
    }
  }
  function tuples(dom,n){if(!n)return [[]];return tuples(dom,n-1).flatMap(row=>dom.map(x=>[...row,x]));}
  function familySymbols(sig,context){
    const instruction=[context.prompt,context.translationPrelude?.prompt].filter(Boolean).join('\n');
    // Read the dictionary entry attached to the symbol. Other entries in the same
    // handout can mention family members even when neither formula uses kinship.
    const kin='아버지|어머니|아들|부모|자녀|딸|할아버지|할머니|형제|자매|남매|배우자|조상|후손';
    const definitions=[
      [new RegExp('\\b([a-z]\\d*)\\s*\\(\\s*[u-z]\\d*\\s*\\)\\s*(?:는|은|이란|=)\\s*[^.,;\\n]{0,32}?(?:'+kin+')','g'),sig.functions,1],
      [new RegExp('\\b([A-Z]\\d*)\\s*(?:[u-z]\\d*[u-z]\\d*|\\(\\s*[u-z]\\d*\\s*,\\s*[u-z]\\d*\\s*\\))\\s*(?:는|은|이란|=)\\s*[^.,;\\n]{0,32}?(?:'+kin+')','g'),sig.predicates,2]
    ];
    const used=new Set();
    for(const [pattern,vocab,arity] of definitions){
      for(const match of instruction.matchAll(pattern))if(vocab[match[1]]===arity)used.add(match[1]);
    }
    return [...used];
  }
  function witness(left,right,context={}){
    const sig=signature({k:'and',a:left,b:right});
    const family=familySymbols(sig,context);
    if(family.length)return {restricted:family.join(', ')+'에 지정된 가족관계까지 보장하는 모델이 필요합니다.'};
    const booleans=Object.values(sig.predicates).every(a=>a===0) && !sig.constants.length && !Object.keys(sig.functions).length;
    const prop=booleans && !['all','ex','eq'].some(k=>JSON.stringify(treeKey(left)).includes('"'+k+'"')||JSON.stringify(treeKey(right)).includes('"'+k+'"'));
    let seed=131211;
    function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor((seed/4294967296)*n);}
    const fixedThree=/^h8-/.test(context.id||'');
    const imposedDomain=/자연수|정수|자연수의|수학적 해석/.test(context.prompt||'');
    if(!prop&&imposedDomain)return null;
    const budget={left:300000};
    for(const size of (prop?[1]:fixedThree?[3]:[1,2,3])) {
      const dom=Array.from({length:size},(_,i)=>String(i+1));
      if(Object.values(sig.predicates).some(n=>size**n>90)||Object.values(sig.functions).some(n=>size**n>90))break;
      const fields=[];
      const base={domain:dom,constants:{},predicates:{},functions:{}};
      sig.constants.forEach(n=>{
        if(fixedThree&&['a','e','c'].includes(n))base.constants[n]=dom[['a','e','c'].indexOf(n)];
        else fields.push([size,(m,v)=>{m.constants[n]=dom[v];}]);
      });
      for(const [n,a] of Object.entries(sig.functions)) {
        base.functions[n]={};
        for(const row of tuples(dom,a))fields.push([size,(m,v)=>{m.functions[n][row.join(',')]=dom[v];}]);
      }
      for(const [n,a] of Object.entries(sig.predicates)){
        base.predicates[n]=[];
        for(const row of tuples(dom,a))fields.push([2,(m,v)=>{if(v)m.predicates[n].push(row);}]);
      }
      const total=fields.reduce((prod,[k])=>prod*k,1), exhaustive=total<=(prop?4096:512);
      const trials=exhaustive?total:200;
      for(let i=0;i<trials;i++) {
        let num=i;
        const m=JSON.parse(JSON.stringify(base));
        for(const [radix,put] of fields){
          const v=exhaustive?num%radix:i===0?0:i===1?radix-1:rand(radix);
          if(exhaustive)num=Math.floor(num/radix);put(m,v);
        }
        // The three named individuals are distinct. Models for "taller than" must be genuine strict orders.
        if(fixedThree&&m.predicates.T){
          const has=(a,b)=>m.predicates.T.some(row=>row[0]===a&&row[1]===b);
          if(dom.some(a=>has(a,a)||dom.some(b=>has(a,b)&&dom.some(c=>has(b,c)&&!has(a,c)))))continue;
        }
        const a=evaluate(left,m,{},budget),b=evaluate(right,m,{},budget);
        if(a!==b)return {model:m,actual:a,expected:b};
      }
      if(prop&&exhaustive)return {equivalent:true};
    }
    return null;
  }
  function modelText(m){
    const facts=Object.entries(m.predicates).map(([n,rows])=>n+'={'+rows.map(r=>r.length?'⟨'+r.join(',')+'⟩':'참').join(', ')+'}');
    const fun=Object.entries(m.functions).flatMap(([n,map])=>Object.entries(map).map(([args,v])=>n+'('+args+')='+v));
    return ['D={'+m.domain.join(', ')+'}',...Object.entries(m.constants).map(([n,v])=>n+'='+v),...facts,...fun].join(' · ');
  }
  function difference(f,g) {
    const label={all:'모든 대상에 대한 보편 양화',ex:'증인 하나의 존재를 요구하는 존재 양화',and:'두 조건을 모두 요구하는 연언',or:'하나 이상이면 성립하는 선언',imp:'전건이 참일 때 후건을 요구하는 조건문',iff:'양방향을 요구하는 쌍조건문',not:'뒤 식 전체의 부정'};
    function find(a,b,sa=[],sb=[]){
      if(JSON.stringify(treeKey(a,sa))===JSON.stringify(treeKey(b,sb)))return '';
      if(a.k!==b.k){
        return label[a.k]&&label[b.k]?'범위를 비교해 보세요. 제출식의 '+print(a)+'는 '+label[a.k]+'이고, 기준식의 대응 부분 '+print(b)+'는 '+label[b.k]+'입니다. ':'';
      }
      if(a.k==='atom'){
        if(a.name===b.name&&a.args.length===b.args.length&&a.args.length)return a.name+'의 논항을 순서대로 비교하세요. 제출식에는 '+print(a)+', 기준식에는 '+print(b)+'가 들어갑니다. ';
        return '';
      }
      if(a.k==='all'||a.k==='ex')return find(a.a,b.a,[...sa,a.v],[...sb,b.v]);
      if(a.k==='not')return find(a.a,b.a,sa,sb);
      if(binary.has(a.k))return find(a.a,b.a,sa,sb)||find(a.b,b.b,sa,sb);
      return '';
    }
    return find(f,g);
  }
  function grade(raw,targets,context={}) {
    const result=(status,reason,extra={})=>({status,fraction:status==='correct'?1:0,reason,...extra});
    let answers;
    try{answers=(Array.isArray(targets)?targets:[targets]).map(x=>typeof x==='string'?parse(x):x);}
    catch(e){return result('review','등록된 정답의 표기를 확인해야 합니다.');}
    if(!answers.length)return result('review','비교할 번역 예시가 없습니다.');
    let f;
    try{f=parseInContext(raw,answers);}catch(e){return result('incorrect',e.message,{pos:e.pos});}
    const open=free(f);
    if(open.size&&answers.every(a=>!free(a).size)){
      let pos;
      visit(f,null,(t,scope)=>{if(pos===undefined&&!t.args.length&&open.has(t.name)&&!scope.includes(t.name))pos=t.pos;});
      return result('incorrect',((pos??0)+1)+'번째 위치 · '+[...open].join(', ')+'가 자유 변항으로 남았습니다. 양화사의 범위는 바로 뒤의 가장 짧은 적형식입니다. '+paraphrase(f),{kind:'scope',pos});
    }
    if(answers.some(a=>same(f,a)))return result('correct','논리식의 구조와 구속 변항이 일치합니다.');
    try{
      const canonical=JSON.stringify(normalize(f));
      if(answers.some(a=>canonical===JSON.stringify(normalize(a))))return result('correct','양화사 부정·연결사 변환·항의 순서를 고려하면 두 식이 동치입니다.');
    }catch(e){if(!(e instanceof RangeError))throw e;}
    if(open.size||answers.some(a=>free(a).size))return result('review','자유 변항을 포함하는 다른 번역은 직접 대조하세요.');
    let first=null;
    for(const a of answers){
      let check;
      try{check=witness(f,a,context);}catch(e){return result(e instanceof RangeError?'review':'incorrect',e.message);}
      if(check?.equivalent)return result('correct','가능한 모든 진리값 배정에서 두 식의 값이 같습니다.');
      if(check?.restricted)return result('review',check.restricted+' 등록된 번역과 확인 가능한 동치 변환의 범위를 벗어나므로 수동으로 검토하세요. 내 식의 뜻은 '+paraphrase(f)+'입니다.');
      if(!check)return result('review','지원하는 동치 변환과 유한 모델 탐색으로 판정하지 못했습니다. 내 식의 뜻은 '+paraphrase(f)+'입니다.');
      first=first||check;
    }
    const val=b=>b?'참':'거짓';
    return result('incorrect',difference(f,answers[0])+'이 답은 '+paraphrase(f)+'라는 뜻입니다. '+modelText(first.model)+'인 해석에서 내 답은 '+val(first.actual)+', 기준 번역은 '+val(first.expected)+'입니다.',{countermodel:first.model,kind:'meaning'});
  }
  function renderKeyboard(input,container){
    container.replaceChildren();
    for(const [symbol,insert] of [['∀','∀'],['∃','∃'],['~','~'],['&','&'],['∨','∨'],['→','→'],['⇔','⇔'],['=','='],['≠','≠'],['(', '('],[')',')'],['↑','↑']]){
      const b=document.createElement('button');b.type='button';b.textContent=symbol;b.setAttribute('aria-label',symbol+' 입력');
      b.addEventListener('mousedown',e=>e.preventDefault());
      b.addEventListener('click',()=>{const el=typeof input==='function'?input():input;if(!el||el.readOnly)return;el.focus();el.setRangeText(insert,el.selectionStart,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}));});container.append(b);
    }
  }
  return {parse,parseInContext,term,print,printTerm,compactNotation,same,free,names,subst,signature,visit,termLeaves,treeKey,variable,evaluate,grade,modelText,paraphrase,renderKeyboard};
})();
