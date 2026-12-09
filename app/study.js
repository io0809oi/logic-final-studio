const Study = (() => {
  const KEY='logic-study-v1';
  const fresh=()=>({version:1,theme:'light',attempts:[],bookmarks:[],drafts:{},exam:null,exams:[],cards:{},last:null});
  const kinds={translation:'기호화',proof:'자연 연역',tree:'진리나무',choice:'개념 확인',essay:'서술형'};
  const groups={'7':'연결사의 완전성','8':'술어논리의 기초','9':'술어논리 구문론','10':'술어논리 의미론','11':'술어논리 번역','12':'관계의 성질','13':'자연 연역','14':'진리나무','15':'동일성과 기술구','16':'함수 기호','언어 추리':'언어 추리','보충':'보충 연습'};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const statuses=new Set(['correct','partial','incorrect','review','blank']);
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  function restore(raw,bank){
    const data=typeof raw==='string'?JSON.parse(raw):raw;
    const ids=new Set(bank.map(q=>q.id)), obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
    if(!obj(data)||data.version!==1||!Array.isArray(data.attempts)||!Array.isArray(data.bookmarks))throw Error('이 앱에서 내보낸 학습 기록 파일을 선택하세요.');
    const okGrade=a=>obj(a)&&statuses.has(a.status)&&Number.isFinite(a.fraction)&&a.fraction>=0&&a.fraction<=1&&typeof a.reason==='string';
    const okAttempt=a=>okGrade(a)&&ids.has(a.id)&&Number.isFinite(a.time)&&Number.isFinite(a.seconds)&&a.seconds>=0&&Number.isInteger(a.hints)&&a.hints>=0&&a.hints<=4;
    if(data.attempts.some(a=>!okAttempt(a)))throw Error('문제나 점수 형식을 확인할 수 없는 기록이 있습니다.');
    const out=fresh();out.attempts=data.attempts;out.bookmarks=[...new Set(data.bookmarks.filter(id=>ids.has(id)))];
    out.theme=data.theme==='dark'?'dark':'light';out.last=ids.has(data.last)?data.last:null;
    for(const [id,v] of Object.entries(data.drafts||{}))if(ids.has(id)&&obj(v)&&Number.isFinite(v.spent)&&Number.isInteger(v.hints)&&v.hints>=0&&v.hints<=4)out.drafts[id]=v;
    for(const [k,v] of Object.entries(data.cards||{}))if(/^r\d+$/.test(k)&&Number.isFinite(v))out.cards[k]=v;
    const validValue=(id,v)=>{
      if(!obj(v))return false;
      const q=bank.find(q=>q.id===id);
      if(v.rows!==undefined&&(!Array.isArray(v.rows)||v.rows.length>240||v.rows.some(r=>!obj(r)||typeof r.formula!=='string'||typeof r.rule!=='string'||!Number.isInteger(r.depth)||r.depth<0||r.depth>20)))return false;
      if(v.docs!==undefined&&(!obj(v.docs)||Object.values(v.docs).some(d=>!obj(d)||(d.actions!==undefined&&!Array.isArray(d.actions))||(d.buffer?.roots!==undefined&&!Array.isArray(d.buffer.roots)))))return false;
      if(q?.kind==='choice'&&v.pick!==undefined&&(!Number.isInteger(v.pick)||v.pick<0||v.pick>=q.choices.length))return false;
      return v.text===undefined||typeof v.text==='string';
    };
    const okDraft=(id,d)=>obj(d)&&Number.isFinite(d.spent)&&d.spent>=0&&Number.isInteger(d.hints)&&d.hints>=0&&d.hints<=4&&validValue(id,d.value)&&(d.mistakes===undefined||(Array.isArray(d.mistakes)&&d.mistakes.every(m=>obj(m)&&typeof m.reason==='string'&&Number.isFinite(m.time))));
    if(data.attempts.some(a=>a.answer!=null&&!validValue(a.id,a.answer)))throw Error('제출 답안의 형식을 확인할 수 없습니다.');
    if(Object.entries(data.drafts||{}).some(([id,d])=>ids.has(id)&&!okDraft(id,d)))throw Error('저장된 풀이의 형식을 확인할 수 없습니다.');
    const examOK=e=>obj(e)&&Array.isArray(e.slots)&&e.slots.length===8&&e.slots.every(s=>obj(s)&&ids.has(s.id)&&Number.isFinite(s.points)&&s.points>0)&&new Set(e.slots.map(s=>s.id)).size===8&&e.slots.reduce((n,s)=>n+s.points,0)===50&&obj(e.drafts)&&Object.entries(e.drafts).every(([id,d])=>ids.has(id)&&okDraft(id,d))&&Number.isInteger(e.index)&&e.index>=0&&e.index<8&&Number.isFinite(e.start)&&Number.isFinite(e.end)&&e.end>e.start;
    if(data.exam&&!examOK(data.exam))throw Error('진행 중인 모의고사 기록을 확인할 수 없습니다.');
    out.exam=data.exam||null;
    if(Array.isArray(data.exams))out.exams=data.exams.filter(e=>obj(e)&&Number.isFinite(e.time)&&Array.isArray(e.results)&&e.results.every(a=>okGrade(a)&&ids.has(a.id)&&Number.isFinite(a.points)&&(a.answer==null||validValue(a.id,a.answer))));
    return out;
  }
  function load(bank){try{const raw=localStorage.getItem(KEY);return raw?restore(raw,bank):fresh();}catch(e){const s=fresh();s.loadError=e.message;return s;}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
  function progress(s,questions){
    const ids=new Set(questions.map(q=>q.id)), rows=s.attempts.filter(a=>ids.has(a.id)&&a.status!=='review'&&a.status!=='blank');
    let score=0,streak=0,misses=0;const solved=new Map();
    for(const a of rows){
      const q=questions.find(q=>q.id===a.id),slow=a.seconds>(q.kind==='tree'?750:q.kind==='proof'?550:230);
      if(a.status==='correct'){streak++;misses=0;const last=solved.get(a.id),repeat=last!=null&&a.time-last<86400000?.22:1;solved.set(a.id,a.time);score=clamp(score+(19+q.level*2)*(1-a.hints*.16)*(slow?.88:1)*repeat,0,100);}
      else{streak=0;misses++;score=clamp(score-(1-a.fraction)*16+a.fraction*2,0,100);}
    }
    return {score:Math.round(score),rows,streak,misses};
  }
  function preferred(q){return q.kind==='proof'?9:q.kind==='translation'||q.kind==='tree'?6:0;}
  function unitProgress(s,qs){
    const concepts=[...new Set(qs.map(q=>q.concept))];
    const scores=concepts.map(c=>progress(s,qs.filter(q=>q.concept===c)));
    return {score:scores.length?Math.round(scores.reduce((n,p)=>n+p.score,0)/scores.length):0,rows:scores.flatMap(p=>p.rows),measured:scores.filter(p=>p.rows.length).length,concepts:concepts.length};
  }
  const prerequisites={
    '조건문 도입과 보편 도입':['보편 양화 규칙','조건문 범위'],'중첩 보조 증명':['조건문 도입과 보편 도입','조건문 범위'],
    '함수 항과 양화 규칙':['보편 양화 규칙','함수 항 번역'],'존재 제거와 증인':['보편 양화 규칙','모델과 대체예'],
    '한정 기술구':['수량과 동일성','존재와 유일성'],'러셀의 한정 기술구':['수량과 동일성'],'존재와 유일성':['수량과 동일성'],
    '다중 양화사':['양화와 관계 번역','구문과 범위'],'삼항 관계의 논항 순서':['양화와 관계 번역'],
    '동일성 진리나무':['동일성 추론','모델과 대체예'],'파생 규칙':['조건문 범위','보편 양화 규칙'],
    '문장의 논리적 성격':['모델과 대체예'],'관계 추리':['관계의 성질','양화와 관계 번역']
  };
  function recommend(s,bank,base=bank,avoid=null){
    if(!base.length)return null;
    const last=s.attempts.filter(a=>a.status!=='review'&&a.status!=='blank').at(-1);
    const prev=last&&bank.find(q=>q.id===last.id);
    const concepts=new Map();
    for(const q of bank){if(!concepts.has(q.concept))concepts.set(q.concept,[]);concepts.get(q.concept).push(q);}
    const stats=new Map([...concepts].map(([key,qs])=>[key,progress(s,qs)]));
    let run=0;for(let i=s.attempts.length-1;i>=0&&prev;i--){if(!concepts.get(prev.concept).some(q=>q.id===s.attempts[i].id))break;run++;}
    const scored=base.map((q,i)=>{
      const p=stats.get(q.concept), recent=s.attempts.filter(a=>a.id===q.id),lastTry=recent.at(-1);
      let target=1+Math.floor(p.score/23);
      if(prev&&last.status!=='correct'&&q.concept===prev.concept)target=p.misses>=2?Math.max(1,prev.level-1):prev.level;
      const similar=prev&&last.status!=='correct'?(q.concept===prev.concept?42:q.unit===prev.unit?18:q.kind===prev.kind?9:0):0;
      const easy=prev&&stats.get(prev.concept)?.misses>=2&&q.level<prev.level&&(q.unit===prev.unit||q.kind===prev.kind)?30:0;
      const remedial=prev&&stats.get(prev.concept)?.misses>=2&&q.level<=Math.max(1,prev.level-1)&&prerequisites[prev.concept]?.includes(q.concept)?78:0;
      const advance=prev&&run<4&&last.status==='correct'&&last.hints<2&&q.concept===prev.concept&&q.level>=prev.level&&q.level<=Math.max(target,prev.level+1)&&q.id!==prev.id&&!recent.length?37:0;
      const rating=50-10*Math.abs(q.level-target)+preferred(q)+similar+easy+remedial+advance-p.score*.38-(lastTry?.status==='correct'?33:0)-Math.min(recent.length,5)*4-(q.id===avoid&&base.length>1?110:0)-(last?.id===q.id&&base.length>1?30:0)-i*.0001;
      return {q,rating};
    });
    return scored.sort((a,b)=>b.rating-a.rating)[0].q;
  }
  function assess(q,d){
    const blank={status:'blank',fraction:0,reason:'작성한 답안이 없습니다.'};
    if(d==null||d===''||(typeof d==='object'&&!Object.keys(d).length))return blank;
    if(q.kind==='proof')return Proof.assess(q,d);
    if(q.kind==='tree')return Tree.assess(q,d);
    if(q.kind==='choice'){
      if(!Number.isInteger(d.pick))return blank;
      const ok=d.pick===q.correct;
      return {status:ok?'correct':'incorrect',fraction:ok?1:0,reason:ok?'선택한 답이 조건을 모두 만족합니다.':'선택한 보기를 문제의 조건에 다시 대입해 보세요. 근거는 예시 풀이에서 확인할 수 있습니다.'};
    }
    const raw=String(d.text||'').trim();if(!raw)return blank;
    if(q.kind==='essay')return {status:'review',fraction:0,reason:'서술형은 채점 기준별로 답안의 근거를 직접 대조하세요.'};
    if(q.form){
      let f;try{f=Logic.parse(raw);}catch(e){return {status:'incorrect',fraction:0,reason:e.message,pos:e.pos};}
      const atom=n=>n.k==='atom'&&!n.args.length;
      const nand=n=>atom(n)||(n.k==='nand'&&nand(n.a)&&nand(n.b));
      const clause=n=>atom(n)||(n.k==='not'&&atom(n.a))||(n.k==='or'&&clause(n.a)&&clause(n.b));
      const cnf=n=>clause(n)||(n.k==='and'&&cnf(n.a)&&cnf(n.b));
      if(!(q.form==='nand'?nand(f):cnf(f)))return {status:'incorrect',fraction:0,reason:q.form==='nand'?'이 문제에서는 문장 문자와 NAND(|, ↑)만 사용할 수 있습니다.':'각 절은 리터럴의 선언이어야 하며 절 사이는 연언으로 연결합니다.'};
    }
    return Logic.grade(raw,q.answers,q);
  }
  function makeExam(bank,minutes,now=Date.now()){
    const specs=[['translation',6,'quant'],['translation',6,'identity'],['proof',8,'compound'],['tree',8,'compound'],['proof',6,'hard'],['tree',6,'class'],['choice',4,'reason'],['translation',6,'form']];
    const chosen=[];
    for(const [kind,points,focus] of specs){
      const pool=bank.filter(q=>q.kind===kind&&!chosen.some(s=>s.id===q.id));
      if(!pool.length)throw Error('모의고사를 구성할 서로 다른 문제가 부족합니다.');
      const match=q=>({quant:['11','16'].includes(q.unit),identity:q.unit==='15',compound:!!q.translationPrelude,hard:q.level===5,class:q.treeTask==='classification',reason:q.unit==='언어 추리'||q.concept==='관계 추리',form:!!q.form})[focus];
      const ranked=pool.map(q=>({q,n:Math.random()*3+(match(q)?14:0)+(q.level>=3?3:0)+(q.level===5?1:0)-(chosen.some(s=>s.concept===q.concept)?3:0)})).sort((a,b)=>b.n-a.n);
      const q=ranked[0].q;chosen.push({id:q.id,points,concept:q.concept});
    }
    return {slots:chosen,index:0,start:now,end:now+minutes*60000,drafts:{},times:{}};
  }
  return {KEY,fresh,restore,load,save,progress,unitProgress,recommend,assess,makeExam,kinds,groups,own};
})();
