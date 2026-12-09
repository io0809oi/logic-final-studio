/* The method rail and question list stay available while the student writes. */
const Workshop = (() => {
  const modes = [
    ['proof', '자연 연역', 'proof'],
    ['tree', '진리나무', 'tree'],
    ['translation', '번역 연습', 'translation'],
    ['theory', '개념·언어 추리', 'pen'],
    ['bank', '전체 문제', 'book'],
  ];
  const preferencesKey = 'logic-final-workshop-navigation-v1';
  const treeTasks={validity:'논증의 타당성',classification:'문장의 논리적 성격',consistency:'문장 집합의 일관성',equivalence:'두 문장의 동치',infinite:'나무의 종료 여부'};
  const isMode = key => modes.some(([id]) => id === key);
  const methodOf = q => ['choice', 'essay'].includes(q.kind) ? 'theory' : q.kind;
  const matches = (q, mode) => mode === 'bank' || methodOf(q) === mode;
  function readPrefs() {
    try {
      const p = JSON.parse(sessionStorage.getItem(preferencesKey));
      if (p && typeof p === 'object' && isMode(p.mode) && p.views && typeof p.views==='object') return p;
    } catch {}
    return {mode: 'proof', views: {}};
  }
  function savePrefs(mode, view, prefs) {
    prefs.mode = mode;
    prefs.views[mode] = view;
    try { sessionStorage.setItem(preferencesKey, JSON.stringify(prefs)); } catch {}
  }
  function completion(state) { return new Set(state.attempts.filter(a => a.status === 'correct').map(a => a.id)); }
  function pool(bank, mode, f, done, state) {
    const query = (f.search || '').trim().toLocaleLowerCase();
    return bank.filter(q => matches(q, mode) &&
      (!f.unit || String(q.unit) === f.unit) && (!f.level || String(q.level) === f.level) &&
      (!f.origin || q.origin === f.origin) && (!f.kind || q.kind === f.kind) &&
      (mode!=='tree'||!f.treeTask||(q.treeTask||'validity')===f.treeTask) &&
      (!f.status || (f.status === 'done' ? done.has(q.id) : f.status === 'star' ? state.bookmarks.includes(q.id) : !done.has(q.id))) &&
      (!query || [q.title, q.prompt, q.concept, q.source, Study.kinds[q.kind]].join(' ').toLocaleLowerCase().includes(query))
    );
  }
  function questionList(qs,current,done,{E,ico,button}){
    return qs.map((q,i)=>'<button type="button" class="practice-item problem-item" data-act="open" data-val="'+E(q.id)+'" aria-current="'+(current===q.id)+'">'+
      '<span class="item-index problem-index">'+String(i+1).padStart(2,'0')+'</span><span class="item-copy"><b class="problem-name">'+E(q.title)+'</b><small class="problem-meta">'+E(Study.groups[q.unit]||q.unit)+' · '+(q.kind==='tree'?E(treeTasks[q.treeTask||'validity']):'LV. '+q.level)+'</small></span>'+
      (done.has(q.id)?'<span class="item-status" aria-label="완료">'+ico('check',14)+'</span>':'')+'</button>').join('')||
      '<div class="empty"><h3>조건에 맞는 문제가 없습니다</h3>'+button('wclear','검색과 필터 초기화','secondary')+'</div>';
  }
  function frame(args, helpers) {
    const {mode, filters:f, bank, state, qs, done, current, editor, listOpen, saveOK} = args;
    const {E, ico, button, options, originNames} = helpers;
    const modeName = modes.find(([key]) => key === mode)[1];
    const methodBank = bank.filter(q => matches(q, mode));
    const passed = methodBank.filter(q => done.has(q.id)).length;
    const methodButtons = modes.map(([id,title,icon]) =>
      '<button type="button" class="nav '+(id===mode?'active':'')+'" data-act="nav" data-val="'+id+'" aria-current="'+(id===mode?'page':'false')+'">'+
        ico(icon)+'<span>'+title+'</span><small>'+bank.filter(q=>matches(q,id)).length+'</small></button>'
    ).join('');
    const tree=mode==='tree';
    const select=(key,label,entries,first)=>'<label><span>'+label+'</span><select '+(key==='treeTask'?'id="treeFilter" ':'')+'data-work-filter="'+key+'" aria-label="'+label+'">'+options(entries,f[key],first)+'</select></label>';
    const units=Object.entries(Study.groups).filter(([n])=>methodBank.some(q=>String(q.unit)===n)).map(([n,t])=>[n,(/^\d+$/.test(n)?n+' · ':'')+t]);
    const lv=(n,name)=>'<button type="button" data-act="wlevel" data-val="'+n+'" aria-pressed="'+((f.level||'')===n)+'" class="'+((f.level||'')===n?'selected':'')+'">'+name+'</button>';
    const search='<label class="search">'+ico('search',16)+'<input id="qsearch" type="search" value="'+E(f.search||'')+'" placeholder="문제 검색" aria-label="연습 문제 검색"></label>';
    const basicFilters=search+select('unit','단원',units,'모든 단원')+'<div class="practice-levels" role="group" aria-label="난이도">'+lv('','전체')+[1,2,3,4,5].map(n=>lv(String(n),'L'+n)).join('')+'</div>';
    const extraFilters=select('origin','출처',Object.entries(originNames),'모든 출처')+select('status','풀이 상태',[['todo','미완료'],['done','완료'],['star','즐겨찾기']],'모든 상태')+
      (mode==='bank'||mode==='theory'?select('kind','문제 유형',Object.entries(Study.kinds).filter(([k])=>methodBank.some(q=>q.kind===k)),'모든 유형'):'');
    const applied=f.origin||f.status||f.kind||(tree&&(f.search||f.level||f.unit));
    const extras='<details class="extra-filters" '+(f.extra?'open':'')+'><summary>'+(tree?'추가 검색':'출처·풀이 상태')+(applied?' · 적용 중':'')+'</summary>'+(tree?basicFilters:'')+extraFilters+'</details>';
    const primaryFilters=tree?select('treeTask','문제 유형',Object.entries(treeTasks).map(([id,title])=>[id,title+' · '+methodBank.filter(q=>(q.treeTask||'validity')===id).length+'문제']),'전체 문제'):basicFilters;
    const filters='<div class="practice-filters'+(tree?' filter-group':'')+'">'+primaryFilters+extras+'</div>';
    const items=questionList(qs,current,done,helpers);
    const noItems='<div class="empty"><h3>조건에 맞는 문제가 없습니다</h3>'+button('wclear','검색과 필터 초기화','secondary')+'</div>';
    const status=saveOK?'이 브라우저에 자동 저장':'기록 저장 확인 필요';
    const meter='<span class="meter progress"><i style="width:'+(passed/methodBank.length*100)+'%"></i></span>';
    const heading=tree?'<header class="tree-breadcrumb"><span>학습 공간 <span class="slash">/</span> 진리나무</span><span class="local-badge save-state">'+status+'</span></header>'+
      '<section class="intro studio-heading"><div><h1>진리나무 연습</h1><p>문장을 분해하고, 열린 가지에서 반례를 찾아보세요.</p></div><div class="progress-stat practice-progress"><b><strong>'+passed+'</strong><span> / '+methodBank.length+'</span></b><small>완료한 문제</small>'+meter+'</div></section>':
      '<header class="studio-heading"><div><small>학습 공간 / 기말고사</small><h1>'+modeName+(mode==='proof'?' 연습':'')+'</h1></div>'+
      '<div class="practice-progress"><span class="save-state">'+status+'</span><div><strong>'+passed+'</strong> / '+methodBank.length+' 완료</div>'+meter+'</div></header>';
    return '<div class="studio-frame'+(tree?' tree-room':'')+'"><aside class="studio-top"><div class="studio-brand"><span class="brandmark">⊢</span><strong>기말고사 연습실</strong></div>'+
      '<nav class="method-tabs" aria-label="연습 유형">'+methodButtons+'</nav><div class="studio-tools">'+
      button('rulepopup',mode==='tree'?'진리나무 규칙 안내':'규칙 안내','textbtn','','layers')+button('studiomenu','학습 메뉴','secondary','','menu')+
      button('theme',state.theme==='dark'?'라이트 모드':'다크 모드','textbtn','',state.theme==='dark'?'sun':'moon')+'</div></aside>'+
      '<main id="main" class="studio-main" tabindex="-1">'+heading+
      '<div class="practice-shell'+(tree?' workspace':'')+'"><details class="practice-list'+(tree?' problem-panel':'')+'" '+(listOpen?'open':'')+'><summary class="panel-heading"><b>'+(tree?'진리나무 문제':'연습 문제')+'</b><span>'+qs.length+'문제 '+ico('drop',13)+'</span></summary>'+
      filters+'<div class="practice-items" '+(tree?'id="treeList" ':'')+'aria-label="문제 목록">'+(items||noItems)+'</div></details>'+
      '<section class="practice-editor'+(tree?' editor-panel':'')+'" aria-label="문제 풀이">'+(current?editor:noItems)+'</section></div></main></div>';
  }
  return {modes,treeTasks,isMode,methodOf,matches,readPrefs,savePrefs,completion,pool,frame,questionList};
})();
