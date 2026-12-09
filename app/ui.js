(() => {
'use strict';
const all=[...globalThis.BANK,...globalThis.RECALL,...globalThis.COMPOUND,...globalThis.PROOF_BANK];
const byId=new Map(all.map(q=>[q.id,q]));
const $=s=>document.querySelector(s);
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const formulaText=text=>E(Logic.compactNotation(text));
const icons={
logo:'<path d="M3 17 11 3l9 16H6l5-9 4 7"/>',home:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
book:'<path d="M3 5c3-1 6 0 9 2 3-2 6-3 9-2v14c-3-1-6 0-9 2-3-2-6-3-9-2zM12 7v14"/>',proof:'<path d="M7 3H4v17h16M9 7h10M9 12h7M9 17h11"/>',tree:'<rect x="9" y="2" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/><rect x="2" y="17" width="6" height="4" rx="1"/><rect x="16" y="17" width="6" height="4" rx="1"/>',translation:'<path d="M3 4h10M8 3v2M5 8c1 4 4 7 8 8M12 6c-1 5-4 9-9 12M13 21l4-11 4 11M14 18h6"/>',exam:'<rect x="4" y="5" width="16" height="16" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1.5"/><path d="m8 13 3 3 5-6"/>',chart:'<path d="M3 3v17h18M7 15l4-5 3 2 5-7"/>',note:'<path d="M6 3h13v18H6zM3 7h5M3 12h5M3 17h5M11 8h5M11 12h5"/>',star:'<path d="m12 3 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9z"/>',layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',files:'<path d="M7 3h9l4 4v14H7zM16 3v5h4M3 6v12M10 12h7M10 16h5"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',chev:'<path d="m9 5 7 7-7 7"/>',drop:'<path d="m6 9 6 6 6-6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',play:'<path d="m7 4 13 8-13 8z"/>',spark:'<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',check:'<path d="m3 12 6 6L21 5"/>',archive:'<path d="M4 9h16v11H4zM3 4h18v5H3zM9 13h6"/>',flag:'<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',bulb:'<path d="M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM9 21h6"/>',pen:'<path d="m3 17 12-12 4 4L7 21H3zM14 6l4 4"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 11h18"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'};
function ico(n,size=18){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+(icons[n]||icons.book)+'</svg>';}
const button=(a,t,cls='',param='',ic='')=>'<button type="button" class="'+cls+'" data-act="'+a+'" data-val="'+E(param)+'">'+(ic?ico(ic):'')+t+'</button>';
const iconbtn=(a,t,ic,val='')=>'<button class="iconbtn" title="'+E(t)+'" aria-label="'+E(t)+'" data-act="'+a+'" data-val="'+E(val)+'">'+ico(ic)+'</button>';
const statusName={correct:'정답',incorrect:'오답',partial:'부분 점수',review:'검토 필요',blank:'미응답'};
const originNames={handout:'프린트 수록',recall:'시험 복기',variant:'변형 연습',original:'창작 연습'};
const kind=q=>Study.kinds[q.kind]||q.kind;
const unit=q=>Study.groups[q.unit]||q.unit;
const fmtDate=n=>new Date(n).toLocaleDateString('ko-KR',{month:'long',day:'numeric'});
const localDay=n=>new Date(n).toLocaleDateString('sv-SE');
const num=n=>Number(Number(n).toFixed(1));
const duration=n=>n<60?Math.round(n)+'초':Math.floor(n/60)+'분 '+(Math.round(n)%60)+'초';
const qBy=id=>byId.get(id);
const tag=t=>'<span class="tag">'+E(t)+'</span>';
const label=(q)=>'<span class="lv">LV. '+E(q.level)+'</span>'+tag(kind(q));
const subtitle=(k,title,desc)=>'<header class="pagehead"><div class="over">'+E(k)+'</div><h1>'+E(title)+'</h1><p>'+E(desc)+'</p></header>';
const empty=(title,desc,action='')=>'<div class="empty">'+ico('book',28)+'<h3>'+E(title)+'</h3><p>'+E(desc)+'</p>'+action+'</div>';
const navs=[['home','대시보드','home'],['bank','전체 문제','book'],['proof','자연 연역','proof'],['tree','진리나무','tree'],['translation','번역 연습','translation'],['exam','실전 모의고사','exam'],['history','오답 노트','note'],['star','즐겨찾기','star'],['report','숙련도 리포트','chart'],['rules','규칙 참고서','layers'],['source','강의자료 · 시험 후기','files']];
let state=Study.load(all),page=state.exam?'exam':'home',current=null,originView='home',feedback=null,entered=0,liveToken='',hintShown=0,filter={},limit=24,sourceTab='course',refTab='rules',cardIndex=0,flipped=false,examReview=null,side=false,unitOpen=false,timer=null;
const roomPrefs=Workshop.readPrefs();
let roomMode=roomPrefs.mode,roomListOpen=window.matchMedia('(min-width:801px)').matches;
let solutionOpen=false,saveOK=true,roomScroll=0;
const freshDraft=()=>({value:{},hints:0,spent:0});
function stored(){try{return localStorage.getItem(Study.KEY);}catch{return null;}}
let lastSaved=stored();let syncPending=false;
function adopt(raw){
  if(!raw||raw===lastSaved)return;
  let next;try{next=Study.restore(raw,all);}catch{return;}
  const wasExam=!!state.exam;lastSaved=raw;state=next;entered=0;liveToken='';feedback=null;
  if(next.exam){page='exam';current=next.exam.slots[next.exam.index].id;}
  else if(wasExam){page='exam';examReview=next.exams.length-1;current=null;}
  else if(current){hintShown=0;solutionOpen=false;}
  if(!syncPending){syncPending=true;queueMicrotask(()=>{syncPending=false;render();stars();if(!entered)startClock();});}
}
function persist(){const live=stored();if(live&&live!==lastSaved){adopt(live);return;}saveOK=Study.save(state);if(!saveOK){toast('브라우저가 기록 저장을 허용하지 않습니다. 기록 관리에서 파일로 내보내세요.');const badge=$('.save-state');if(badge)badge.textContent='기록 저장 확인 필요';}else lastSaved=stored();}
window.addEventListener('storage',ev=>{if(ev.key===Study.KEY)adopt(ev.newValue);});
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),3500);}
function dialog(title,html){const d=$('#dialog');d.innerHTML='<div class="sectiontitle"><h2>'+E(title)+'</h2>'+iconbtn('dismiss','닫기','close')+'</div>'+html;if(!d.open)d.showModal();}
function dismiss(){if($('#dialog').open)$('#dialog').close();}
function getD(id){if(state.exam)return state.exam.drafts[id]||(state.exam.drafts[id]=freshDraft());return state.drafts[id]||(state.drafts[id]=freshDraft());}
function accrue(){
  if(entered&&current&&liveToken&&byId.has(current)){const end=state.exam?Math.min(state.exam.end,Date.now()):Date.now();const sec=Math.max(0,(end-entered)/1000);getD(current).spent+=sec;}
  entered=0;liveToken='';
}
function startClock(){if(current&&!document.hidden){entered=Date.now();liveToken=current;}}
function roomQuestions(){return Workshop.pool(all,roomMode,filter,Workshop.completion(state),state);}
function rememberRoom(){
  if(page!=='study'||state.exam)return;
  roomScroll=$('.practice-items')?.scrollTop??roomScroll;
  Workshop.savePrefs(roomMode,{id:current,filters:{...filter},scroll:roomScroll},roomPrefs);
}
function openSlot(id,{freshVisit=true}={}){
  current=id||null;feedback=null;solutionOpen=false;hintShown=0;
  if(!current)return;
  const d=getD(id);
  if(freshVisit&&d.stamp){
    const last=state.attempts.filter(a=>a.id===id&&!a.exam).at(-1);
    if(last&&JSON.stringify(last.answer)===JSON.stringify(d.value)&&(last.prelude||'')===(d.prelude||''))state.drafts[id]=freshDraft();
  }
  state.last=id;startClock();
}
function enterRoom(mode,options,requested){
  if(state.exam)return;
  if(mode!=='tree'&&location.hash==='#tree'){const url=new URL(location.href);url.hash='';history.replaceState(null,'',url.href);}
  rememberRoom();accrue();const pref=roomPrefs.views[mode]||{};
  if(mode==='tree')roomListOpen=true;
  else if(roomMode==='tree'&&innerWidth<=800)roomListOpen=false;
  roomMode=mode;page='study';side=false;
  filter={...(options===undefined?pref.filters:options)};
  roomScroll=options===undefined?Number(pref.scroll)||0:0;
  const pool=roomQuestions();
  const pick=[requested,pref.id,state.last].find(id=>pool.some(q=>q.id===id))||pool[0]?.id;
  openSlot(pick);Workshop.savePrefs(mode,{id:current,filters:{...filter},scroll:roomScroll},roomPrefs);
  persist();render();window.scrollTo(0,0);
}
function go(dest,options){
  if(state.exam&&dest!=='exam'){toast('시험이 끝난 뒤 학습 메뉴를 열 수 있습니다.');return;}
  if(Workshop.isMode(dest)){enterRoom(dest,options);return;}
  rememberRoom();
  accrue();persist();current=null;side=false;feedback=null;hintShown=0;limit=24;filter={...options};page=dest;render();window.scrollTo(0,0);
}
function study(id){
  if(state.exam||!qBy(id))return;
  if(page!=='study'||!roomQuestions().some(q=>q.id===id)){
    originView=page;enterRoom(Workshop.methodOf(qBy(id)),{},id);return;
  }
  if(current===id){if(innerWidth<=800){roomListOpen=false;$('.practice-list').open=false;}return;}
  rememberRoom();accrue();openSlot(id);
  if(innerWidth<=800)roomListOpen=false;
  persist();render();revealSelected();rememberRoom();window.scrollTo(0,0);
}
function revealSelected(){
  const items=$('.practice-items'),active=$('.practice-item[aria-current="true"]');
  if(!items||!active||!$('.practice-list')?.open)return;
  const a=active.getBoundingClientRect(),r=items.getBoundingClientRect();
  if(a.top<r.top)items.scrollTop+=a.top-r.top;
  else if(a.bottom>r.bottom)items.scrollTop+=a.bottom-r.bottom;
}
function shell(content){
  const locked=!!state.exam;
  function section(links){return links.map(([id,name,ic])=>'<button class="nav '+(page===id?'active':'')+'" data-act="nav" data-val="'+id+'" '+(locked&&id!=='exam'?'disabled':'')+'>'+ico(ic)+'<span>'+name+'</span></button>').join('');}
  const units=Object.entries(Study.groups).filter(([n])=>Number(n)>=8&&Number(n)<=16).map(([n,t])=>button('unit',n+' · '+t,'unitnav',n)).join('');
  const brand='<div class="brand"><span class="brandmark">'+ico('logo',29)+'</span><div>논리연습실<small>LOGIC STUDIO</small></div></div>';
  const title=page==='study'?'문제 풀이':navs.find(n=>n[0]===page)?.[1]||'학습 공간';
  const day=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
  $('#app').innerHTML='<div class="frame"><aside id="side" class="sidebar '+(side?'open':'')+'">'+brand+'<div class="course"><span class="coursedot"></span><div>논리학 기말고사<small>핸드아웃 8–16 · 언어 추리</small></div></div><nav><div class="navlabel">학습 공간</div>'+section(navs.slice(0,6))+'<div class="navlabel">나의 학습</div>'+section(navs.slice(6,9))+'<div class="navlabel">자료실</div>'+section(navs.slice(9))+(locked?'':button('units','단원 바로가기 '+ico('drop',14),'unit-toggle')+(unitOpen?'<div class="unitlist">'+units+'</div>':''))+'</nav><div class="sidefoot">'+(locked?'':button('backup','학습 기록 관리','nav','', 'archive'))+'</div></aside>'+(side?'<button class="scrim" data-act="menu" aria-label="메뉴 닫기"></button>':'')+'<div class="mainwrap"><div class="topbar"><div class="crumb">'+iconbtn('menu','메뉴 열기','menu')+'<span>내 학습 공간</span>'+ico('chev',12)+'<b>'+E(title)+'</b></div><div class="topright"><span>'+ico('calendar',16)+day+'</span>'+iconbtn('theme',state.theme==='light'?'다크 모드':'라이트 모드',state.theme==='light'?'moon':'sun')+'</div></div><main id="main" tabindex="-1">'+content+'</main></div></div>';
}
function render(){document.documentElement.dataset.theme=state.theme;document.title=(page==='study'?qBy(current)?.title||'문제 풀이':navs.find(n=>n[0]===page)?.[1]||'학습 공간')+' · 논리연습실';
  if(state.exam){renderLiveExam();return;}
  if(page==='study'){renderStudy();return;}
  if(page==='home')home();else if(['history','star'].includes(page))library();else if(page==='report')report();else if(page==='rules')rules();else if(page==='source')sources();else if(page==='exam')examHome();
}
function diagram(){
  return '<svg class="hero-art" viewBox="0 0 300 180" aria-hidden="true"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#95dbbc" opacity=".13"/></pattern></defs><rect width="300" height="180" fill="url(#grid)"/><g fill="none" stroke="#8cceb0" stroke-width="1.4"><path d="M112 42h56v48m0 0h-70v42m70-42h65v42"/><circle cx="168" cy="90" r="4" fill="#c9e574"/></g><g fill="#244d43" stroke="#789d7c"><rect x="51" y="23" rx="8" width="86" height="38"/><rect x="64" y="128" rx="7" width="68" height="34"/><rect x="200" y="128" rx="7" width="68" height="34"/></g><g fill="#d8ecc5" text-anchor="middle" font-family="Georgia,serif" font-size="20"><text x="94" y="48">P ∨ Q</text><text x="98" y="151">P</text><text x="234" y="151">Q</text></g></svg>';
}
function home(){
  const rec=Study.recommend(state,all),today=localDay(Date.now()),tod=state.attempts.filter(a=>localDay(a.time)===today);
  const week=Array.from({length:7},(_,i)=>{const day=new Date();day.setDate(day.getDate()-6+i);const n=state.attempts.filter(a=>localDay(a.time)===localDay(+day)).length;return {day,n};});
  const max=Math.max(3,...week.map(d=>d.n));
  const bars=week.map(({day,n},i)=>'<div class="weekday" title="'+fmtDate(day)+' · '+n+'회"><b>'+n+'</b><div class="bartrack"><i style="height:'+((n/max)*100)+'%"></i></div><small class="'+(i===6?'now':'')+'">'+'일월화수목금토'[day.getDay()]+'</small></div>').join('');
  const opts=[['proof','자연 연역','가정에서 결론까지, 한 행씩','proof','mint'],['tree','진리나무','가지 분해와 반례 모델','tree','blue'],['translation','번역 연습','자연어를 정확한 논리식으로','translation','amber']];
  const cards=opts.map(([id,title,desc,ic,color])=>'<button data-act="nav" data-val="'+id+'" class="modecard"><span class="modeicon '+color+'">'+ico(ic,24)+'</span><b>'+title+'</b><span>'+desc+'</span><small>'+all.filter(q=>q.kind===id).length+'문제 '+ico('chev',13)+'</small></button>').join('');
  const focus=[['13','자연 연역'],['15','동일성과 기술구'],['14','진리나무'],['11','술어논리 번역']].map(([n,t])=>{const p=Study.unitProgress(state,all.filter(q=>q.unit==n));return '<button class="meterrow" data-act="unit" data-val="'+n+'" title="측정 개념 '+p.measured+' / '+p.concepts+'"><b>'+t+'</b><span class="meter"><i style="width:'+p.score+'%"></i></span><small>'+(p.rows.length?p.score+'%':'진단 전')+'</small></button>';}).join('');
  shell(subtitle('STUDY DASHBOARD','오늘의 학습','한 문제씩 풀면서, 혼자 증명을 설계하는 힘을 길러 보세요.')+
  '<div class="dashgrid"><section class="hero"><div class="heroin"><div class="heroeyebrow">'+ico('spark',16)+' 오늘의 추천 문제</div><h2>'+E(rec.title)+'</h2><p>'+E(rec.concept)+'<span>·</span>LEVEL '+rec.level+'</p>'+button('open','문제 풀기','primary lime',rec.id,'play')+'</div>'+diagram()+'</section><section class="panel weekly"><div class="sectiontitle"><h2>이번 주 학습</h2>'+ico('chart',18)+'</div><div class="bigstat">'+week.reduce((n,d)=>n+d.n,0)+'<small>회 제출</small></div><div class="bars">'+bars+'</div></section></div>'+
  '<div class="sectiontitle gap"><div><div class="over">PRACTICE</div><h2>유형별 연습</h2></div>'+button('nav','전체 문제 보기','textbtn','bank')+'</div><div class="modegrid">'+cards+'</div>'+
  '<div class="bottomgrid"><section class="panel"><div class="sectiontitle"><h2>집중 학습 단원</h2>'+button('nav','리포트','textbtn','report')+'</div>'+focus+'</section><section class="panel"><div class="sectiontitle"><h2>오늘의 기록</h2>'+ico('clock')+'</div><div class="todaystats"><div><strong>'+tod.length+'</strong><span>제출 횟수</span></div><div><strong>'+new Set(tod.filter(a=>a.status==='correct').map(a=>a.id)).size+'</strong><span>맞힌 문제</span></div><div><strong>'+Math.round(tod.reduce((n,a)=>n+a.seconds,0)/60)+'</strong><span>풀이 시간(분)</span></div></div>'+(state.last?button('open','마지막 문제 다시 열기','textbtn',state.last):'<p class="muted">풀이를 제출하면 이곳에 기록됩니다.</p>')+'</section></div>');
}
function pickOpts(entries,sel,first){return '<option value="">'+first+'</option>'+entries.map(([v,n])=>'<option value="'+E(v)+'" '+(String(sel)===String(v)?'selected':'')+'>'+E(n)+'</option>').join('');}
function select(key,entries,placeholder){return '<select aria-label="'+placeholder+'" data-filter="'+key+'">'+pickOpts(entries,filter[key],placeholder)+'</select>';}
function filtered(){
  const last=new Map(state.attempts.map(a=>[a.id,a])),historyFlag=q=>filter.set==='all'?last.has(q.id):filter.set==='review'?last.get(q.id)?.status==='review':['incorrect','partial'].includes(last.get(q.id)?.status);
  return all.filter(q=>(!['proof','tree','translation'].includes(page)||q.kind===page)&&(page!=='star'||state.bookmarks.includes(q.id))&&(page!=='history'||historyFlag(q))&&(!filter.unit||String(q.unit)===filter.unit)&&(!filter.level||String(q.level)===filter.level)&&(!filter.origin||q.origin===filter.origin)&&(!filter.kind||q.kind===filter.kind)&&(!filter.search||[q.title,q.concept,q.source,q.prompt].join(' ').toLowerCase().includes(filter.search.toLowerCase())));
}
function rowsFor(qs){return qs.slice(0,limit).map(q=>{const a=state.attempts.filter(a=>a.id===q.id).at(-1);return '<article class="qrow"><button data-act="open" data-val="'+E(q.id)+'" class="rowmain"><span class="rowglyph">'+ico(icons[q.kind]?q.kind:'pen')+'</span><span><small>'+E(kind(q))+' · '+E(originNames[q.origin]||'강의 연습')+' · LV. '+q.level+'</small><b>'+E(q.title)+'</b><em>'+E(q.concept)+' · '+E(q.source)+'</em>'+(page==='history'&&a?'<span class="why">'+formulaText(a.reason)+'</span>':'')+'</span></button><div class="rowend">'+(a?tag(statusName[a.status]):'')+iconbtn('bookmark',state.bookmarks.includes(q.id)?'즐겨찾기 해제':'즐겨찾기', 'star',q.id)+'</div></article>';}).join('');}
function results(){const qs=filtered();return '<div class="sectiontitle"><b>문제 '+qs.length+'개</b></div>'+(qs.length?rowsFor(qs)+(qs.length>limit?button('more','더 보기 ('+(qs.length-limit)+'개 남음)','secondary more'):''):empty(page==='history'?'복습할 오답이 없습니다':page==='star'?'즐겨찾기한 문제가 없습니다':'조건에 맞는 문제가 없습니다',page==='star'?'문제 옆 별을 눌러 다시 풀 문제를 모아 보세요.':'문제 목록이나 다른 단원을 확인해 보세요.'));}
function library(){
  const labels={bank:['QUESTION LIBRARY','전체 문제','강의 단원, 출처, 난이도를 골라 연습하세요.'],proof:['PROOF WORKSHOP','자연 연역','행을 추가하고 가정을 해제하면서 직접 증명을 구성하세요.'],tree:['TABLEAU WORKSHOP','진리나무','열린 가지의 해석까지 확인하며 논증을 판단하세요.'],translation:['TRANSLATION','번역 연습','술어의 자리와 양화 범위를 정하고 구조를 비교하세요.'],history:['REVIEW','오답 노트','가장 최근의 채점에서 놓친 문제와 그 이유를 다시 확인하세요.'],star:['BOOKMARKS','즐겨찾기','나중에 다시 보고 싶은 문제를 모아 두는 곳입니다.']};
  const qs=filtered(),rec=Study.recommend(state,all,qs);
  shell(subtitle(...labels[page])+'<div class="toolbar"><label class="search">'+ico('search')+'<input id="qsearch" value="'+E(filter.search||'')+'" placeholder="문제·개념 검색" aria-label="문제 검색"></label>'+select('unit',Object.entries(Study.groups).map(([k,t])=>[k,(/^\d+$/.test(k)?k+' · ':'')+t]),'모든 단원')+select('level',[1,2,3,4,5].map(n=>[n,'LEVEL '+n]),'모든 난이도')+select('origin',Object.entries(originNames),'모든 출처')+(page==='bank'?select('kind',Object.entries(Study.kinds),'모든 유형'):'')+'</div>'+(rec?'<div class="recstrip">'+ico('target')+'<span>현재 조건의 추천 문제 <b>'+E(rec.title)+'</b></span>'+button('open','풀기','smallprimary',rec.id)+'</div>':'')+'<div class="panel qlist" id="results">'+results()+'</div>');
  if(page==='history')document.querySelector('.toolbar').insertAdjacentHTML('beforebegin',tabs([['wrong','다시 풀 오답'],['review','검토 대기'],['all','푼 문제 전체']],filter.set||'wrong','historyset'));
  if(page==='proof'&&!filter.search&&!filter.level&&!filter.unit&&!filter.origin)document.querySelector('.toolbar').insertAdjacentHTML('beforebegin','<details class="path panel"><summary><b>조건문 도입과 보편 도입 · 5단계 연습</b></summary><p>마지막 한 행 채우기에서 출발해 가정 해제와 일반화를 혼자 설계합니다.</p>'+['h13-warm','h13-warm2','h13-131','mix-mentor','h13-nine'].map((id,i)=>button('open','<b>LV. '+(i+1)+'</b> '+E(qBy(id).title),'pathstep',id)).join('')+'</details>');
}
function hintText(q,n,d){
  if(q.translationPrelude&&!d.preCommitted&&n<4)return ['먼저 문장의 논의 영역과 변하는 대상을 구분하세요.','양화사의 순서를 정한 뒤 술어의 논항 위치를 확인하세요.','자연어에 존재와 유일성이 모두 필요한지, 조건문과 연언 중 어느 쪽이 필요한지 확인하세요.'][n-1];
  if(q.kind==='proof'&&q.model?.length&&typeof Proof.hint==='function')return Proof.hint(q,d.value,n);
  if(q.kind==='tree'&&n<4){const next=TreeTutor.hint(workingQuestion(q,d),d.value,n);if(next)return next;}
  return n===4?q.solution:(q.hints?.[n-1]||q.solution);
}
function rightPane(q){
  const d=getD(q.id), prior=state.attempts.some(a=>a.id===q.id);
  if(q.kind==='tree'){
    const hint=hintShown?'<div class="hintstep"><small>힌트 '+hintShown+' / 3</small><p>'+formulaText(hintText(q,hintShown,d))+'</p></div>':'';
    const worked=solutionOpen?'<section class="worked-example"><h3>예시 풀이</h3><p class="solution">'+E(answerText(q))+'</p>'+TreeTutor.illustrate(q,E)+'</section>':'';
    return '<div class="help-actions tree-help-actions"><button type="button" id="treeHint" data-act="'+(hintShown>=3?'hidehints':'hint')+'">'+(hintShown>=3?'힌트 접기':'☼ 다음 단계 힌트')+'</button>'+
      '<button type="button" id="treeSolution" data-act="solution" aria-expanded="'+solutionOpen+'">'+(solutionOpen?'예시 풀이 접기':'예시 풀이 보기 ↗')+'</button>'+
      '<button type="button" id="treeNext" data-act="treenext" '+(roomQuestions().filter(x=>x.id!==current).length?'':'disabled')+'>다음 문제 →</button></div>'+
      '<div id="treeHelp" aria-live="polite">'+hint+worked+'</div>'+
      '<details class="tree-more-tools"><summary>나의 학습 기록</summary>'+button('bookmark',state.bookmarks.includes(q.id)?'즐겨찾기 해제':'즐겨찾기 추가','textbtn',q.id,'star')+(prior?button('prior','내 제출 기록','textbtn',q.id):'<span>아직 제출한 답안이 없습니다.</span>')+'</details>';
  }
  const controls='<div class="practice-toolbar help-actions">'+
    (hintShown<3?button('hint',hintShown?'다음 힌트 ('+(hintShown+1)+'/3)':'힌트 보기','textbtn','','bulb'):'')+
    (hintShown?button('hidehints','힌트 접기','textbtn'):'')+
    button('solution',solutionOpen?'예시 풀이 접기':'예시 풀이 보기','textbtn')+
    (prior?button('prior','내 제출 기록','textbtn',q.id):'')+'</div>';
  const hints=Array.from({length:hintShown},(_,i)=>'<div class="hintstep"><small>힌트 '+(i+1)+'</small><p>'+formulaText(hintText(q,i+1,d))+'</p></div>').join('');
  const solution=solutionOpen?'<section class="worked-example"><h3>예시 풀이</h3><p class="solution">'+E(answerText(q))+'</p></section>':'';
  return controls+hints+solution;
}
function relevantRules(q){
  const map={'7':[19,20],'8':[22,17],'9':[6,22],'10':[21,22],'11':[22,17,15],'12':[21,22],'13':[2,8,6,9,1,4,11],'14':[12,13,21],'15':[10,15,16,18],'16':[14,6,10],'언어 추리':[21,22]};
  return (map[q.unit]||[2,12,19]).map(i=>RULES[i]);
}
function editorBody(q,exam){
  const d=getD(q.id).value||{};
  if(q.kind==='proof'||q.kind==='tree')return '<div id="editor"></div>';
  if(q.kind==='choice')return '<fieldset class="answers"><legend>답 선택</legend>'+q.choices.map((c,i)=>'<label><input type="radio" name="answer" value="'+i+'" '+(d.pick===i?'checked':'')+'><span>'+String.fromCharCode(65+i)+'</span>'+formulaText(c)+'</label>').join('')+'</fieldset>'+button('submit',exam?'답안 기록':'답안 제출','primary');
  const isTranslation=q.kind==='translation', showNotation=isTranslation&&!q.form;
  const keyboard=isTranslation?'<div id="keyboard" class="mathkeys"></div><details class="notation"><summary>키보드 입력 표기</summary><p>@ = ∀　 $ = ∃　 ~ = ¬　 &amp; = ∧　 v = ∨　 -&gt; = →　 &lt;-&gt; = ↔　 != = ≠　 | = ↑</p>'+(showNotation?'<p>(∀x)Fx와 ∀x Fx를 모두 쓸 수 있습니다. 양화 범위가 복합식이면 괄호로 묶으세요.</p>':'')+'</details>':'';
  return '<label class="inputlabel" for="answer">'+(isTranslation?'나의 논리식':'나의 서술 답안')+'</label><textarea id="answer" spellcheck="false" rows="'+(isTranslation?3:5)+'" class="'+(isTranslation?'formula':'')+'" placeholder="'+(isTranslation?'논리식을 입력하세요':'판단과 그 근거를 적으세요.')+'" '+(showNotation?'aria-describedby="predicate-help"':'')+'>'+E(d.text||'')+'</textarea>'+
    (showNotation?predicateNote():'')+keyboard+'<div class="submitrow"><small>Ctrl + Enter로 제출</small>'+button('submit',exam?'답안 기록':q.kind==='essay'?'채점 기준으로 검토':'답안 제출','primary')+'</div>';
}
function predicateNote(){return '<p class="predicate-note" id="predicate-help">술어는 <code>Lab</code>처럼 이어 씁니다. 괄호와 쉼표를 사용해 입력해도 같은 답으로 채점합니다.</p>';}
function relatedMaterial(q){
  const suffix=q.source.match(/사진 (\d\d):(\d\d):(\d\d)/),files=globalThis.MATERIALS||[];
  return suffix?files.find(f=>f.key===suffix.slice(1).join('')):files.filter(f=>f.type==='pdf'&&String(f.unit)===String(q.unit)).sort((a,b)=>Number(a.title.includes('해답'))-Number(b.title.includes('해답')))[0];
}
function treeProblem(q,exam,waiting){
  const task=q.treeTask||'validity', ps=q.premises||[];
  const statement=task==='validity'?ps.join(', ')+'　∴　'+q.goal:
    task==='equivalence'?[...ps,q.goal].join('　/　'):ps.length?ps.join(', '):q.goal;
  const setup={validity:'전제들과 결론의 부정',classification:'문장 자체 또는 그 부정',consistency:'주어진 문장 전체',equivalence:'두 문장의 쌍조건문을 부정한 식',infinite:'문제에 주어진 문장'};
  const file=exam?null:relatedMaterial(q),qs=exam?[]:roomQuestions(),index=qs.findIndex(x=>x.id===q.id);
  const key=typeof q.notation==='string'&&q.prompt.endsWith(q.notation)?q.notation:'';
  const prompt=key?q.prompt.slice(0,-key.length).trim():q.prompt;
  const source=exam?'':file?'<button type="button" class="text-btn" id="treeSource" data-act="file" data-val="'+E(file.key)+'">'+E(q.source)+(file.title.includes('해답')?' · 해답 포함':'')+' ↗</button>':'<small id="treeSource">'+E(q.source)+'</small>';
  return '<article class="panel problem tree-problem"><div class="exercise-top"><div><span class="pill" id="treeKind">'+E(Workshop.treeTasks[task])+'</span>'+
    (exam||index<0?'':'<span class="exercise-number" id="treeNumber">'+(index+1)+' / '+qs.length+'</span>')+'</div>'+
    (exam?'':'<button type="button" class="text-btn" id="treeReset" data-act="resetask">↻ 다시 풀기</button>')+'</div>'+
    '<h2 id="treeTitle">'+E(exam?'진리나무':q.title)+'</h2><div class="goal-card"><small class="question" id="treeQuestion">'+formulaText(prompt)+'</small>'+
    (waiting?'':'<div class="formula" id="treeStatement">'+formulaText(statement)+'</div>')+
    (!exam&&!waiting?'<p id="treeSetup">시작 집합 · '+E(setup[task])+'</p>':'')+source+
    (key?'<details class="notation question-key"><summary>기호 사전</summary><p>'+formulaText(key)+'</p></details>':'')+
    '</div></article><section class="panel writearea tree-writearea">'+editorBody(q,exam)+'</section><div id="feedback" aria-live="polite"></div>';
}
function problem(q,exam){
  q=workingQuestion(q,getD(q.id));
  let extra='';
  const waiting=q.translationPrelude&&!getD(q.id).preCommitted;
  if(q.kind==='tree')return treeProblem(q,exam,waiting);
  if(!waiting&&q.kind==='proof')extra='<div class="argument">'+(q.premises||[]).map((p,i)=>'<div><small>전제 '+(i+1)+'</small><code>'+formulaText(p)+'</code></div>').join('')+(q.goal?'<div class="goal"><small>목표</small><code>'+formulaText(q.goal)+'</code></div>':'')+'</div>';
  const hasKey=typeof q.notation==='string'&&q.notation.length>0&&q.prompt.endsWith(q.notation);
  const task=hasKey?q.prompt.slice(0,-q.notation.length).trim():q.prompt;
  const key=hasKey?'<details class="notation question-key"><summary>기호 사전</summary><p>'+formulaText(q.notation)+'</p></details>':'';
  return '<article class="panel problem"><div class="problemmeta">'+label(q)+'<span class="spacer"></span>'+
    (exam?'':button('resetask','다시 풀기','textbtn')+iconbtn('bookmark','즐겨찾기 전환','star',q.id))+
    '</div><h2>'+E(exam?kind(q):q.title)+'</h2><p class="question">'+formulaText(task)+'</p>'+key+extra+
    (exam?'':'<details class="problemfoot"><summary>'+E(unit(q))+' · 출처</summary><span>'+E(q.source)+'</span></details>')+
    '</article><section class="panel writearea">'+editorBody(q,exam)+'</section><div id="feedback" aria-live="polite"></div>';
}
function workingQuestion(q,d){if(!q.translationPrelude||!d.preCommitted||!(state.exam||d.useOwnPremise))return q;const ps=[...q.premises];ps[q.translationPrelude.premiseIndex||0]=d.prelude;return {...q,premises:ps};}
function attachEditor(q,exam){
  const d=getD(q.id);
  if(q.translationPrelude){
    const area=document.querySelector('.writearea');
    area.insertAdjacentHTML('afterbegin','<fieldset class="prelude"><legend>1단계 · 기호화 (25%)</legend><p>'+formulaText(q.translationPrelude.prompt)+'</p><label class="inputlabel" for="preanswer">나의 번역</label><textarea id="preanswer" rows="2" aria-describedby="predicate-help">'+E(d.prelude||'')+'</textarea>'+predicateNote()+'<div class="mathkeys" id="prekeys"></div></fieldset>');
    const inp=$('#preanswer');inp.readOnly=!!d.preCommitted;
    inp.oninput=()=>{d.prelude=inp.value;persist();};if(!d.preCommitted){
      Logic.renderKeyboard(inp,$('#prekeys'));area.querySelector('.prelude').insertAdjacentHTML('beforeend','<p class="muted">내가 입력한 기호화를 전제로 이어서 풉니다. 번역과 후속 풀이는 각각 채점됩니다.</p>'+button('precommit','내 번역으로 '+(q.kind==='tree'?'나무':'증명')+' 시작','primary'));
      $('#editor')?.remove();return;
    }else $('#prekeys').textContent='확정된 기호화 답안';
  }
  const changed=v=>{
    if(state.exam&&Date.now()>=state.exam.end){finishExam(true);return;}
    if(!exam&&feedback&&JSON.stringify(d.value)!==JSON.stringify(v)){feedback=null;$('#feedback')?.replaceChildren();}
    const before=d.value?.docs?.[d.value.phase],after=v.docs?.[v.phase];
    const newStep=!exam&&q.kind==='tree'&&hintShown&&(d.value?.phase!==v.phase||before?.selected!==after?.selected||before?.actions?.length!==after?.actions?.length||!!before?.initial!==!!after?.initial);
    d.value=v;persist();
    if(newStep&&$('#helper')){hintShown=0;$('#helper').innerHTML=rightPane(q);}
  };
  if(q.kind==='proof'||q.kind==='tree'){
    const host=$('#editor');(q.kind==='proof'?Proof:Tree).mount(host,workingQuestion(q,d),{exam,draft:d.value,onDraft:changed,onScaffold:()=>{if(!exam){d.hints=Math.max(d.hints,3);persist();}},onMistake:reason=>{if(exam)return;d.mistakes=[...(d.mistakes||[]),{reason:String(reason),time:Date.now()}].slice(-24);persist();},onGrade:g=>{if(exam){toast('답안을 기록했습니다.');return;}if(g.status==='blank'){toast(g.reason);return;}record(q,assessFull(q,d,g));}});
  }else{
    const a=$('#answer');
    if(a){a.oninput=()=>{changed({text:a.value});if(!exam){feedback=null;$('#feedback').replaceChildren();}};a.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();submit();}};
      if(q.kind==='translation')Logic.renderKeyboard(a,$('#keyboard'));
    }
    document.querySelectorAll('input[name=answer]').forEach(el=>el.onchange=()=>{changed({pick:Number(el.value)});if(!exam){feedback=null;$('#feedback').replaceChildren();}});
  }
}
function practicePaging(qs){
  const at=qs.findIndex(x=>x.id===current);
  const stepButton=(n,txt,disable)=>'<button type="button" class="secondary" data-act="wstep" data-val="'+n+'" '+(disable?'disabled':'')+'>'+txt+'</button>';
  return stepButton(-1,'이전 문제',at<=0)+'<small>'+(at<0?'현재 필터에 '+qs.length+'문제':(at+1)+' / '+qs.length)+'</small>'+stepButton(1,'다음 문제',at>=qs.length-1);
}
function renderStudy(keepNavigation=false){
  const q=qBy(current),qs=roomQuestions();
  const paging=q&&q.kind!=='tree'?'<div class="practice-paging">'+practicePaging(qs)+'</div>':'';
  const editor=q?problem(q,false)+'<section class="practice-help" id="helper" aria-label="선택형 도움말">'+rightPane(q)+'</section>'+paging:'';
  const html=Workshop.frame({mode:roomMode,filters:filter,bank:all,state,qs,done:Workshop.completion(state),current,editor,listOpen:roomListOpen,saveOK},{E,ico,button,options:pickOpts,originNames});
  if(keepNavigation&&$('.studio-frame')){
    const template=document.createElement('template');template.innerHTML=html;
    for(const selector of ['.practice-items','.practice-list > summary','.practice-editor','.practice-progress']){
      $(selector).replaceChildren(...template.content.querySelector(selector).childNodes);
    }
    document.querySelectorAll('[data-work-filter]').forEach(el=>el.value=filter[el.dataset.workFilter]||'');
    document.querySelectorAll('[data-act=wlevel]').forEach(el=>{const on=el.dataset.val===(filter.level||'');el.setAttribute('aria-pressed',String(on));el.classList.toggle('selected',on);});
    $('#qsearch').value=filter.search||'';
    $('.extra-filters summary').textContent=template.content.querySelector('.extra-filters summary').textContent;
    $('.extra-filters').open=!!filter.extra;
    document.title=(q?.title||'문제 풀이')+' · 논리연습실';
  }else $('#app').innerHTML=html;
  const list=$('.practice-list'),items=$('.practice-items');list.ontoggle=()=>{if(list.isConnected)roomListOpen=list.open;};
  items.scrollTop=roomScroll;
  const extra=$('.extra-filters');extra.ontoggle=()=>{if(extra.isConnected){filter.extra=extra.open;rememberRoom();}};
  if(!q)return;
  attachEditor(q,false);drawFeedback();stars();
  if(q.kind!=='tree'){
    const matched=relatedMaterial(q);
    if(matched)document.querySelector('.problemfoot')?.insertAdjacentHTML('beforeend',' '+button('file',matched.type==='png'?'후기 사진':matched.title.includes('해답')?'프린트 열기 (해답 포함)':'관련 프린트','textbtn',matched.key));
  }
}
function filterRoom(key,value){
  if(key){filter.extra=!!$('.extra-filters')?.open;filter[key]=value;}else filter={};
  const qs=roomQuestions();
  if(!qs.some(q=>q.id===current)){accrue();openSlot(qs[0]?.id);}
  roomScroll=0;persist();renderStudy(true);rememberRoom();
}
function updateProgress(){
  if(page!=='study')return;
  const done=Workshop.completion(state),total=all.filter(q=>Workshop.matches(q,roomMode));
  const count=total.filter(q=>done.has(q.id)).length,header=$('.practice-progress');
  header.querySelector('strong').textContent=count;header.querySelector('i').style.width=(100*count/total.length)+'%';
  const qs=roomQuestions();
  $('.practice-items').innerHTML=Workshop.questionList(qs,current,done,{E,ico,button});
  $('.practice-list > summary span').innerHTML=qs.length+'문제 '+ico('drop',13);
  if($('.practice-paging'))$('.practice-paging').innerHTML=practicePaging(qs);
  $('#helper').innerHTML=rightPane(qBy(current));
}
function submit(){
  if(!current)return;const q=qBy(current),d=getD(current);
  if(state.exam){if(Date.now()>=state.exam.end){finishExam(true);return;}persist();toast('답안을 기록했습니다.');return;}
  const g=Study.assess(q,d.value);if(g.status==='blank'){toast(g.reason);return;}record(q,g);
}
function record(q,g){
  accrue();const d=getD(q.id),stamp=JSON.stringify([d.value,d.prelude,g.status,d.hints]);
  feedback={...g,id:q.id};
  if(d.stamp!==stamp){
    state.attempts.push({id:q.id,time:Date.now(),seconds:Math.round(d.spent),hints:d.hints,status:g.status,reason:g.reason,fraction:g.fraction,gradeParts:g.gradeParts,answer:JSON.parse(JSON.stringify(d.value||{})),prelude:d.prelude||'',mistakes:(d.mistakes||[]).slice(-8)});
    d.stamp=stamp;d.spent=0;
  }
  persist();startClock();drawFeedback();updateProgress();$('#feedback')?.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function essayRubric(q,ctx,attemptIndex){
 const criteria=Array.isArray(q.rubric)?q.rubric:q.kind==='translation'?['술어·함수와 각 논항의 위치가 문장의 뜻과 일치한다.','양화 순서, 범위, 연결사가 의도한 진리조건을 정확히 준다.','필요한 존재·유일성·동일성 조건을 모두 표현했다.']:['핵심 결론을 정확히 썼다.','결론을 뒷받침하는 정의 또는 반례가 정확하다.'];
 return '<fieldset class="rubric"><legend>내 답안에서 충족한 기준</legend>'+criteria.map((r,i)=>'<label><input type="checkbox" data-rubric="'+i+'">'+formulaText(r)+'</label>').join('')+'</fieldset>'+button(ctx==='exam'?'selfexam':ctx==='archive'?'selfprior':'self','자기평가 기록','secondary',ctx==='archive'?attemptIndex:q.id);
}
function drawFeedback(){
  const el=$('#feedback');if(!feedback||!el)return;
  const q=qBy(feedback.id),g=feedback;
  el.innerHTML='<div class="feedback '+(g.status==='correct'?'success':'')+'"><div class="sectiontitle"><h3>'+E(statusName[g.status])+'</h3>'+
    tag(g.status==='review'?'자기 검토':Math.round(g.fraction*100)+'%')+'</div><p>'+formulaText(g.reason)+'</p>'+
    (g.status==='review'?button('reviewcriteria','채점 기준과 예시로 검토','secondary'):'')+
    (q.kind==='tree'?'':'<div class="actionline">'+button('next','다음 추천 문제','primary')+button('similar','비슷한 문제','secondary')+'</div>')+'</div>';
  if(g.pos!=null&&$('#answer')){$('#answer').focus();$('#answer').setSelectionRange(g.pos,g.pos+1);}
}
function answerText(q){
  const parts=[];
  let explanation=Logic.compactNotation(q.solution);
  if(q.translationPrelude)parts.push('기호화 예시　'+Logic.compactNotation(q.translationPrelude.answers[0]));
  if(q.kind==='translation'){
    const answer=Logic.compactNotation(q.displayAnswer||q.answers[0]);
    parts.push(answer);
    if(!q.form){
      const body=explanation.replace(/^모범 번역[ \t]+/, '');
      if(body===answer)explanation='';
      else if(body.startsWith(answer+'\n'))explanation=body.slice(answer.length).trim();
      else if(body.startsWith(answer+'. '))explanation=body.slice(answer.length+2);
    }
  }
  if(q.kind==='choice')parts.push(Logic.compactNotation(q.choices[q.correct]));
  if(q.kind==='proof'&&q.model?.length)parts.push(q.model.map((r,i)=>(i+1)+'. '+('│ '.repeat(r.depth||0))+Logic.compactNotation(r.formula)+'  '+r.refs+' '+(Proof.labels[r.rule]||r.rule)).join('\n'));
  if(explanation)parts.push(explanation);
  return parts.join('\n\n');
}
function stars(){document.querySelectorAll('button[data-act=bookmark]').forEach(b=>{const active=state.bookmarks.includes(b.dataset.val);b.classList.toggle('marked',active);b.setAttribute('aria-pressed',String(active));if(b.closest('.tree-more-tools'))b.innerHTML=ico('star')+(active?'즐겨찾기 해제':'즐겨찾기 추가');});}
function report(){
  const stats=Object.entries(Study.groups).map(([k,t])=>[k,t,Study.unitProgress(state,all.filter(q=>q.unit==k))]).filter(([k])=>all.some(q=>q.unit==k));
  const concepts=[...new Set(all.map(q=>q.concept))].map(c=>[c,Study.progress(state,all.filter(q=>q.concept===c))]).filter(x=>x[1].rows.length).sort((a,b)=>a[1].score-b[1].score);
  const misses=state.attempts.filter(a=>['partial','incorrect'].includes(a.status)).slice(-8).reverse();
  shell(subtitle('LEARNING ANALYTICS','숙련도 리포트','각 개념의 정답, 힌트 사용, 풀이 시간에 따라 다음 연습 난이도가 달라집니다.')+'<div class="reportgrid"><section class="panel"><h2>단원별 숙련도</h2>'+stats.map(([k,t,p])=>'<button class="meterrow" data-act="unit" data-val="'+k+'"><b>'+E(t)+'</b><span class="meter"><i style="width:'+p.score+'%"></i></span><small>'+(p.rows.length?p.score+'%':'진단 전')+'</small></button>').join('')+'</section><section class="panel"><h2>개념별 학습 상태</h2>'+(concepts.length?concepts.map(([c,p])=>'<div class="conceptrow"><b>'+E(c)+'</b><span>'+p.rows.length+'회 · '+p.score+'%</span></div>').join(''):empty('첫 풀이를 기다리고 있어요','채점이 끝나면 낮은 숙련도의 개념부터 표시합니다.'))+'</section></div><section class="panel gap"><h2>최근에 막힌 지점</h2>'+(misses.length?misses.map(a=>'<div class="auditentry">'+button('open',E(qBy(a.id).title),'textbtn',a.id)+'<p>'+formulaText(a.reason)+'</p><small>'+fmtDate(a.time)+' · 힌트 '+a.hints+'회 · '+duration(a.seconds)+'</small></div>').join(''):'<p class="muted">부분 점수나 오답을 받은 풀이가 생기면 표시됩니다.</p>')+'</section>');
  const errors=Object.entries(state.drafts).flatMap(([id,d])=>(d.mistakes||[]).map(m=>({...m,id}))).sort((a,b)=>b.time-a.time).slice(0,8);
  if(errors.length)$('#main').insertAdjacentHTML('beforeend','<section class="panel gap"><h2>풀이 도중 수정한 규칙 적용</h2>'+errors.map(m=>'<div class="auditentry">'+button('open',E(qBy(m.id).title),'textbtn',m.id)+'<p>'+formulaText(m.reason)+'</p></div>').join('')+'</section>');
}
function ruleList(query=filter.search||''){const needle=query.toLowerCase();const matches=RULES.filter(r=>r.join(' ').toLowerCase().includes(needle));return matches.map(r=>'<details class="ruleitem"><summary><span class="ruletoken">'+E(r[0])+'</span><b>'+E(r[1])+'</b>'+ico('drop',15)+'</summary><p>'+E(r[2])+'</p><pre>'+E(r[3])+'</pre><small>'+E(r[4])+'</small></details>').join('')||empty('검색 결과가 없습니다','규칙 이름이나 기호를 바꿔 보세요.');}
function popupRules(query){
  if(!treeContext())return ruleList(query);
  const matches=TreeTutor.rules.filter(r=>r.join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return matches.map(r=>'<details class="ruleitem"><summary><span class="ruletoken">'+E(r[0])+'</span><b>'+E(r[1])+'</b>'+ico('drop',15)+'</summary><p>'+E(r[2])+'</p><pre>'+E(r[3])+'</pre></details>').join('')||empty('찾은 규칙이 없습니다','규칙 이름이나 기호를 바꿔 보세요.');
}
function treeContext(){return page==='study'&&(roomMode==='tree'||qBy(current)?.kind==='tree');}
function tabs(opts,sel,act){return '<div class="tabs">'+opts.map(([key,t])=>button(act,E(t),sel===key?'on':'',key)).join('')+'</div>';}
function rules(){
  const bar=tabs([['rules','규칙 검색'],['cards','암기 카드'],['summary','시험 직전 요약']],refTab,'reftab');
  let body='';
  if(refTab==='rules')body='<div class="toolbar"><label class="search">'+ico('search')+'<input id="rsearch" value="'+E(filter.search||'')+'" placeholder="규칙 이름·기호·예시 검색"></label></div><div class="panel" id="rulelist">'+ruleList()+'</div>';
  if(refTab==='cards'){const r=RULES[cardIndex];body='<div class="flash panel"><div class="over">RECALL PRACTICE · '+(cardIndex+1)+' / '+RULES.length+'</div><div class="flashsymbol">'+E(r[0])+'</div><h2>'+E(r[1])+'</h2><p>언제, 어떤 조건에서 사용할 수 있나요?</p>'+(flipped?'<div class="flashback"><p>'+E(r[2])+'</p><pre>'+E(r[3])+'</pre></div><div class="actionline">'+button('cardrate','다시 연습','secondary','0')+button('cardrate','기억했어요','primary','1')+'</div>':button('flip','답 확인하기','primary'))+'<p class="muted">'+E(r[4])+'</p></div>';}
  if(refTab==='summary')body='<div class="summarygrid">'+[[2,8,6,9],[22,15,16,18],[12,13,10,14],[19,20,21,17]].map((arr,i)=>'<section class="panel"><div class="over">시험 직전 점검</div><h2>'+['증명 설계','양화와 유일성','나무와 함수 항','표준 형식과 추리'][i]+'</h2>'+arr.map(j=>'<div class="rulemini"><b>'+E(RULES[j][0])+' · '+E(RULES[j][1])+'</b><p>'+E(RULES[j][2])+'</p></div>').join('')+'</section>').join('')+'</div>';
  shell(subtitle('REFERENCE DESK','규칙 참고서','기호를 검색하거나 암기 카드로 규칙의 적용 조건을 떠올려 보세요.')+bar+body);
}
function sources(){
  const bar=tabs([['course','강의 프린트'],['photos','시험 후기 5장'],['audit','해답 검증'],['scope','채점 안내']],sourceTab,'sourcetab');
  let body='';
  if(sourceTab==='course'){
    const files=globalThis.MATERIALS||[],notes=globalThis.SOURCES||[];
    body='<div class="sourcegrid">'+files.filter(f=>f.type==='pdf').map(f=>{const s=notes.find(s=>String(s.unit)===String(f.unit));return '<section class="panel sourcecard"><div class="over">강의 원문 · PDF</div><h3>'+E(f.title)+'</h3><p>'+E(s?.structure||s?.focus||f.note||'원본에 수록된 정의와 예제, 연습문제를 확인할 수 있습니다.')+'</p><div class="actionline">'+button('file','원문 열기','secondary',f.key,'files')+(all.some(q=>q.unit==f.unit)?button('unit','연습 문제','textbtn',f.unit):'')+'</div></section>';}).join('')+'</div>';
  }else if(sourceTab==='photos'){
    body='<div class="sourcegrid">'+PHOTO_NOTES.map(([t,n,id])=>'<section class="panel sourcecard"><div class="over">수강생 시험 후기</div><h3>'+E(t)+'</h3><p>'+E(n)+'</p><div class="actionline">'+button('file','사진 원문 열기','secondary',id,'files')+button('photoproblems',id==='202430'?'유형 변형 문제':'이 후기의 복기 문제','textbtn',id)+'</div></section>').join('')+'</div>'+button('recalls','복기 문제 모아 풀기','primary gap');
  }else if(sourceTab==='scope'){
    body='<section class="panel"><h2>풀이별 채점 기준</h2>'+[
      ['번역','구속 변항 이름, 괄호, 연언·선언의 결합과 순서, 양화사 부정, 동일성 대칭과 등록된 여러 번역을 비교합니다. 문장 논리는 작은 진리표를 전수 검사할 수 있습니다. 술어논리에서는 확인된 반례나 구조상의 차이를 설명하며, 지원 범위에서 동치 여부가 미결이면 검토 대기로 남깁니다. 자연수·가족 등 지정된 해석을 충족하는지 확인할 수 없는 반례는 오답의 근거로 삼지 않습니다.'],
      ['자연 연역','각 행의 식, 참조, 열린 가정, 규칙의 적용 조건을 확인합니다. 목표를 본 증명에서 얻으면 다른 유효한 도출도 만점입니다. 미완성 증명은 등록된 중간 목표와 일치하는 유효한 행으로 부분점수를 계산합니다.'],
      ['진리나무','분해, 이름 사용, 가지 판정과 모델을 차례로 확인합니다. 유한 모델 편집기는 원소 1~6개와 함수별 최대 216개 입력 튜플을 지원합니다. 무한 나무 문제는 해당 문항에 지정된 반복 구조와 모델을 검사합니다.'],
      ['서술형·검토 대기','서술형은 본인이 쓴 답안과 모범 풀이를 기준별로 대조해 자기평가를 기록합니다. 일반 1차 논리 동치 문제는 수동 검토가 필요할 수 있습니다. 오답 노트의 검토 대기에서 다시 열 수 있습니다.'],
      ['50점 모의고사','8문제의 합계는 50점입니다. 복합 문항은 번역 25%, 후속 풀이 75%입니다. 시험 중에는 본인이 확정한 번역으로 후속 풀이를 진행합니다. 검토 대기 점수는 확정 전으로 표시합니다.']
    ].map(([t,s])=>'<article class="auditentry"><h3>'+t+'</h3><p>'+s+'</p></article>').join('')+'</section>';
  }else{
    const fixes=[{unit:'시험 복기',location:'26년 1학기 · 소개자의 유일성',issue:'사진의 식은 같은 쌍의 소개자가 둘이면 동일하다는 조건만 담고 있다.',correction:'각 쌍 y,z에 대해 ∃x Ixyz를 추가한다. 소개 사실이 하나도 없는 비어 있지 않은 영역에서는 사진의 식만 참이다.',check:'존재 조건과 최대 하나 조건을 분리해 반례 확인'},...(globalThis.CORRECTIONS||[])];
    body='<section class="panel"><h2>원문과 대조한 수정 사항</h2>'+fixes.map(c=>'<article class="auditentry"><small>'+E(c.unit)+' · '+E(c.location)+'</small><h3>'+E(c.issue)+'</h3><p>'+E(c.correction)+'</p><p class="muted">'+E(c.check)+'</p></article>').join('')+'</section>';
  }
  const connect=globalThis.MATERIALS.some(f=>f.data)?'':'<div class="recstrip">'+ico('files')+'<span>원문은 <b>내 브라우저에 연결한 자료</b>에서 열립니다.</span>'+button('originals','내 원본 연결','smallprimary')+'</div>';
  shell(subtitle('SOURCE LIBRARY','강의자료 · 시험 후기','문제의 출처와 해석을 확인하고, 가지고 있는 PDF와 후기 사진을 연결하세요.')+bar+connect+body);
}
function examHome(){
  if(examReview!=null&&state.exams[examReview]){
    const ex=state.exams[examReview],pending=ex.results.filter(g=>g.status==='review');
    const score=ex.results.reduce((n,g)=>n+g.points*g.fraction,0);
    shell(subtitle('EXAM REVIEW','모의고사 채점표',fmtDate(ex.time)+' · '+(ex.timeout?'제한 시간 종료':'최종 제출')+' · '+duration(ex.seconds||0))+'<section class="panel examtotal"><div><div class="over">채점 결과</div><strong>'+num(score)+'<small> / 50점</small></strong></div><p>'+(pending.length?pending.length+'문항 검토 대기 · '+pending.reduce((n,g)=>n+g.points,0)+'점 미확정':'모든 문항의 채점이 끝났습니다.')+'</p>'+button('examback','모의고사 목록','secondary')+'</section><div class="gap">'+ex.results.map((g,i)=>{const q=qBy(g.id);return '<details class="panel examresult"><summary><span class="index">'+String(i+1).padStart(2,'0')+'</span><b>'+E(q.title)+'</b>'+tag(statusName[g.status])+'<strong>'+num(g.fraction*g.points)+' / '+g.points+'점</strong></summary><p>'+formulaText(q.prompt)+'</p><div class="answerbox"><small>제출 답안</small><pre>'+E(draftText(q,g.answer,g.prelude))+'</pre></div><p><b>채점 근거</b><br>'+formulaText(g.reason)+'</p><p class="solution">'+E(answerText(q))+'</p>'+(g.status==='review'?essayRubric(q,'exam'):'')+button('open','이 문제 다시 풀기','secondary',q.id)+'</details>';}).join('')+'</div>');
    return;
  }
  shell(subtitle('MOCK EXAM','실전 모의고사','제한 시간 안에 8문제를 풀고, 문항별 점수와 채점 근거를 확인하세요.')+'<div class="examstart panel"><div class="examicon">'+ico('exam',34)+'</div><div><div class="over">기말 유형 조합 · 창작 모의고사</div><h2>50점 실전 연습</h2><p>번역 3문제, 자연 연역 2문제, 진리나무 2문제, 개념·추리 선택형 1문제를 문제은행에서 고릅니다. 풀이 중에는 힌트와 해설이 숨겨지고, 시간이 끝나면 작성한 답안이 제출됩니다.</p><label class="inputlabel" for="minutes">시험 시간</label><div class="actionline"><input id="minutes" type="number" min="1" max="240" value="60" aria-label="시험 시간(분)"><span>분</span>'+button('examstart','모의고사 시작','primary','','play')+'</div><p class="muted">1~240분 · 자동 저장 · 증명과 나무는 부분점수 적용</p></div></div><section class="panel gap"><h2>지난 모의고사</h2>'+(state.exams.length?state.exams.map((e,i)=>button('examresult',fmtDate(e.time)+' · '+num(e.results.reduce((n,a)=>n+a.fraction*a.points,0))+' / 50점','examlink',i)).reverse().join(''):'<p class="muted">시험을 제출하면 여기에 채점표가 남습니다.</p>')+'</section>');
}
function draftText(q,d,p){
  if(!d)return '미응답';
  let t='';
  if(q.kind==='proof')t=(d.rows||[]).map((r,i)=>(i+1)+'. '+('│ '.repeat(Math.min(r.depth||0,20)))+(r.formula||'□')+'  '+(r.refs||'')+' '+(r.rule||'')).join('\n');
  else if(q.kind==='tree')t=typeof Tree.describe==='function'?Tree.describe(d):JSON.stringify(d,null,2);
  else if(q.kind==='choice')t=q.choices[d.pick]||'미응답';else t=d.text||'미응답';return (p?'기호화  '+p+'\n\n':'')+t;
}
function examNav(index){
  const ex=state.exam;if(!ex||index<0||index>=ex.slots.length)return;
  if(Date.now()>=ex.end){finishExam(true);return;}
  accrue();ex.index=index;current=ex.slots[index].id;getD(current);startClock();persist();render();window.scrollTo(0,0);
}
function renderLiveExam(){
  const e=state.exam;if(Date.now()>=e.end){finishExam(true);return;}
  const slot=e.slots[e.index],q=qBy(slot.id);current=q.id;if(!entered)startClock();
  const jump=e.slots.map((s,i)=>button('examslot',String(i+1),'examslot '+(i===e.index?'sel':''),i)).join('');
  shell('<div class="examhead"><div><div class="over">실전 모의고사</div><h1>문제 '+(e.index+1)+' <small>/ 8</small></h1></div><b class="timer">'+ico('clock')+' <span id="countdown"></span></b></div><div class="examgrid"><div>'+problem(q,true)+'<div class="actionline gap">'+(e.index>0?button('examslot','이전 문제','secondary',e.index-1):'')+(e.index<7?button('examslot','다음 문제','primary',e.index+1):button('examconfirm','시험 제출','primary'))+'</div></div><aside class="panel examaside"><h2>문항 이동</h2><div class="slots">'+jump+'</div><p>이 문항의 배점 <b>'+slot.points+'점</b></p><p class="muted">다른 문항으로 이동해도 작성 중인 답은 저장됩니다.</p>'+button('examconfirm','시험 제출','secondary full')+'</aside></div>');attachEditor(q,true);tick();
}
function finishExam(timeout){
  const e=state.exam;if(!e)return;accrue();dismiss();
  const now=Date.now(),results=e.slots.map(slot=>{
    const q=qBy(slot.id),d=e.drafts[q.id]||freshDraft();let g;
    try{g=assessFull(q,d,undefined,true);}catch{g={status:'review',fraction:0,reason:'이 답안은 자동 채점 범위를 벗어나 원문 대조가 필요합니다.'};}
    const a={...g,id:q.id,points:slot.points,seconds:Math.round(d.spent||0),time:now,hints:0,answer:d.value,prelude:d.prelude||''};
    state.attempts.push({...a,exam:true});return a;
  });
  state.exams.push({time:now,seconds:Math.round((Math.min(now,e.end)-e.start)/1000),timeout,results});state.exam=null;examReview=state.exams.length-1;current=null;page='exam';persist();render();window.scrollTo(0,0);
}
function tick(){if(!state.exam)return;const t=Math.ceil((state.exam.end-Date.now())/1000);if(t<=0){finishExam(true);return;}const el=$('#countdown');if(el)el.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function assessFull(q,d,grade,exam=false){
  const g=grade||Study.assess(workingQuestion(q,d),d.value);
  if(!q.translationPrelude)return g;
  const pre=String(d.prelude||'').trim()?Logic.grade(d.prelude,q.translationPrelude.answers,{...q,prompt:q.prompt+' '+q.translationPrelude.prompt}):{status:'blank',fraction:0,reason:'기호화 답안이 비어 있습니다.'};
  const fraction=g.fraction*.75+pre.fraction*.25;
  const status=[pre,g].some(z=>z.status==='review')?'review':fraction===1?'correct':fraction>0?'partial':g.status==='blank'&&pre.status==='blank'?'blank':'incorrect';
  return {status,fraction,gradeParts:{pre,g},reason:'기호화(25%) '+pre.reason+'\n풀이(75%) '+g.reason};
}
function backup(){
  dialog('학습 기록 관리','<p>이 브라우저에 저장된 풀이, 오답, 즐겨찾기와 모의고사 기록을 파일로 옮길 수 있습니다. 다른 브라우저나 컴퓨터로 옮길 때는 먼저 기록을 내보내세요.</p><div class="backupstat">제출 '+state.attempts.length+'회 · 즐겨찾기 '+state.bookmarks.length+'개</div><div class="actionline">'+button('export','기록 내보내기','primary')+button('import','기록 불러오기','secondary')+'</div>');
}
function flipBookmark(id){if(!qBy(id))return;const saved=state.bookmarks.includes(id);state.bookmarks=saved?state.bookmarks.filter(v=>v!==id):[...state.bookmarks,id];persist();if(page==='star')library();if(page==='study'&&filter.status==='star')updateProgress();stars();toast(saved?'즐겨찾기에서 해제했습니다.':'즐겨찾기에 저장했습니다.');}
function pastAnswers(q){
  const body=state.attempts.map((a,i)=>({a,i})).filter(({a})=>a.id===q.id).reverse().map(({a,i})=>
    '<details class="examresult"><summary>'+E(fmtDate(a.time))+' · '+E(statusName[a.status])+(a.exam?' · 모의고사':'')+'</summary>'+
    '<pre>'+E(draftText(q,a.answer,a.prelude))+'</pre><p>'+formulaText(a.reason)+'</p>'+
    (a.status==='review'?'<details><summary>채점 기준과 예시로 검토</summary><pre>'+E(answerText(q))+'</pre>'+essayRubric(q,'archive',i)+'</details>':'')+'</details>'
  ).join('');
  dialog('내 제출 기록',body||'<p>아직 제출한 답안이 없습니다.</p>');
}
function startOver(){
  const id=current;dismiss();accrue();state.drafts[id]=freshDraft();openSlot(id,{freshVisit:false});persist();render();
  $('.writearea input:not([readonly]),.writearea textarea:not([readonly])')?.focus({preventScroll:true});
  toast('빈 답안으로 다시 시작합니다.');
}
function saveFile(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function originalPicker(key=''){
  const f=globalThis.MATERIALS.find(item=>item.key===key);
  const title=f?f.title+' · 원본 연결':'내 원본 연결';
  const intro=f?'이 자료를 열려면 해당 원본을 먼저 연결하세요.':'원본을 연결하면 자료실과 문항의 출처 버튼에서 열 수 있습니다.';
  dialog(title,'<p>'+intro+'</p><p>오프라인 <strong>논리연습실.html</strong>을 선택하면 자료 22개를 한 번에 연결합니다. 개별 강의 PDF와 후기 PNG를 여러 개 선택해도 됩니다. 파일은 이 기기의 브라우저에 저장됩니다.</p><label class="inputlabel" for="original-files">이 기기에서 자료 선택</label><input type="file" id="original-files" accept=".html,.htm,.pdf,.png" multiple><p role="status" id="original-status"></p>');
  const picker=$('#original-files'),status=$('#original-status');
  picker.addEventListener('change',async()=>{
    const files=Array.from(picker.files);if(!files.length)return;
    picker.disabled=true;
    try{
      const result=await LocalOriginals.importFiles(files,msg=>{status.textContent=msg;});
      const summary=result.count+'개 자료를 연결했습니다.'+(result.ignored?' 목록과 일치하지 않는 '+result.ignored+'개를 건너뛰었습니다.':'')+(result.persistent?' 다음 방문에도 이 브라우저에서 열 수 있습니다.':' 브라우저 저장 공간을 사용할 수 없어 현재 탭에서만 열립니다.');
      status.textContent=summary;
      toast(summary);
      if(key&&picker.isConnected&&$('#dialog').open&&!state.exam&&await LocalOriginals.get(key)) await sourceFile(key);
    }catch(e){status.textContent=e.message||'파일 형식을 확인하세요.';}
    finally{picker.disabled=false;picker.value='';}
  });
}
async function sourceFile(key){
  const f=globalThis.MATERIALS.find(item=>item.key===key);if(!f)return;
  const blob=await LocalOriginals.get(key);
  if(state.exam)return;
  if(!blob){originalPicker(key);return;}
  const url=URL.createObjectURL(blob),d=$('#dialog');
  const viewer=f.type==='pdf'?'<iframe title="강의 PDF 원문" src="'+url+'"></iframe>':'<img src="'+url+'" alt="'+E(f.title)+'">';
  dialog(f.title,'<div class="viewer">'+viewer+'</div><a class="secondary" href="'+url+'" download="'+E(f.title)+'.'+E(f.type)+'">원본 저장</a>');
  d.classList.add('wide');
  d.addEventListener('close',()=>{d.classList.remove('wide');d.querySelector('.viewer')?.replaceChildren();URL.revokeObjectURL(url);},{once:true});
}
let pendingImport=null;
$('#importFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>24*1024*1024)throw Error('24MB 이하의 기록 파일을 선택하세요.');pendingImport=Study.restore(await f.text(),all);dialog('기록을 불러올까요?','<p>현재 기록을 파일에 담긴 제출 '+pendingImport.attempts.length+'회, 즐겨찾기 '+pendingImport.bookmarks.length+'개의 기록으로 교체합니다.</p><div class="actionline">'+button('confirmimport','기록 교체','primary')+button('dismiss','취소','secondary')+'</div>');}catch(err){toast(err.message);}});
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,v=b.dataset.val;
  if(state.exam&&Date.now()>=state.exam.end){finishExam(true);return;}
  if(a==='nav'){dismiss();if(v==='exam')examReview=null;go(v);}
  if(a==='studiomenu'){
    dialog('학습 메뉴','<div class="studio-menu">'+navs.filter(([id])=>!Workshop.isMode(id)).map(([id,title,ic])=>button('nav',title,'secondary',id,ic)).join('')+button('backup','학습 기록 관리','secondary','','archive')+'</div>');
  }
  if(a==='rulepopup'){dialog(treeContext()?'진리나무 규칙 안내':'규칙 안내','<label class="search">'+ico('search')+'<input type="search" id="popup-search" aria-label="규칙 검색" placeholder="규칙 이름·기호 검색"></label><div id="popup-rules">'+popupRules('')+'</div>');$('#popup-search').focus();}
  if(a==='wclear')filterRoom();
  if(a==='wlevel')filterRoom('level',v);
  if(a==='wstep'){const qs=roomQuestions(),i=qs.findIndex(q=>q.id===current),n=Number(v);const next=qs[i<0?0:i+n];if(next)study(next.id);}
  if(a==='treenext'&&page==='study'&&!state.exam){
    const qs=roomQuestions(),i=qs.findIndex(q=>q.id===current);
    if(qs.length)study(qs[(i+1)%qs.length].id);
  }
  if(a==='historyset'){filter.set=v;limit=24;render();}
  if(a==='menu'){side=!side;document.querySelector('.sidebar')?.classList.toggle('open',side);if(side){const scr=document.createElement('button');scr.className='scrim';scr.dataset.act='menu';scr.setAttribute('aria-label','메뉴 닫기');$('.frame').append(scr);}else document.querySelectorAll('.scrim').forEach(el=>el.remove());}
  if(a==='theme'){state.theme=state.theme==='light'?'dark':'light';document.documentElement.dataset.theme=state.theme;persist();const title=state.theme==='light'?'다크 모드':'라이트 모드';b.innerHTML=ico(state.theme==='light'?'moon':'sun')+(b.closest('.studio-tools')?title:'');b.setAttribute('aria-label',title);b.title=title;}
  if(a==='units'){unitOpen=!unitOpen;render();}
  if(a==='unit')go('bank',{unit:v});
  if(a==='recalls')go('bank',{origin:'recall'});
  if(a==='photoproblems')go('bank',v==='202430'?{origin:'variant',search:'25년 2학기'}:{origin:'recall',search:'사진 '+v.slice(0,2)+':'+v.slice(2,4)+':'+v.slice(4)});
  if(a==='open')study(v);
  if(a==='back')go(originView);
  if(a==='submit')submit();
  if(a==='precommit'&&current){const d=getD(current);if(!d.prelude?.trim()){toast('먼저 기호화 답안을 입력하세요.');return;}try{const f=Logic.parse(d.prelude);if(Logic.free(f).size)throw Error('전제로 사용하려면 자유 변항을 모두 구속하세요.');}catch(e){toast(e.message);$('#preanswer').focus();return;}d.preCommitted=true;d.useOwnPremise=true;persist();render();}
  if(a==='bookmark')flipBookmark(v);
  if(a==='more'){limit+=30;$('#results').innerHTML=results();stars();}
  if((a==='hint'||a==='hidehints'||a==='solution')&&current&&!state.exam){
    const d=getD(current);if(a==='hint'){hintShown=Math.min(3,hintShown+1);d.hints=Math.max(d.hints,hintShown);}
    if(a==='hidehints')hintShown=0;
    if(a==='solution'){solutionOpen=!solutionOpen;if(solutionOpen)d.hints=4;}
    if(qBy(current).kind==='tree'){if(a==='hint')solutionOpen=false;if(a==='solution')hintShown=0;}
    persist();$('#helper').innerHTML=rightPane(qBy(current));
  }
  if(a==='prior'&&current&&!state.exam)pastAnswers(qBy(current));
  if(a==='reviewcriteria'&&feedback){const q=qBy(current);b.insertAdjacentHTML('afterend','<div class="worked-example"><h3>예시 풀이와 자기평가</h3><pre>'+E(answerText(q))+'</pre>'+essayRubric(q,'study')+'</div>');b.remove();}
  if((a==='resetask'||a==='retry')&&current&&!state.exam)dialog('이 문제를 처음부터 다시 풀까요?','<p>지금 작성 중인 답안이 지워집니다. 이전 제출은 내 제출 기록에서 볼 수 있습니다.</p><div class="actionline">'+button('resettrial','빈 답안으로 시작','primary')+button('dismiss','계속 풀기','secondary')+'</div>');
  if(a==='resettrial'&&current&&!state.exam)startOver();
  if((a==='next'||a==='similar')&&current){const q=qBy(current);let pool=roomQuestions().filter(x=>x.id!==current);if(a==='similar'){pool=all.filter(x=>x.id!==current&&x.concept===q.concept);if(!pool.length)pool=all.filter(x=>x.id!==current&&x.kind===q.kind&&x.unit===q.unit);if(!pool.length)pool=all.filter(x=>x.id!==current&&x.kind===q.kind);}const n=Study.recommend(state,all,pool,current);if(n)study(n.id);else toast('현재 조건에서 풀 수 있는 다른 문제가 없습니다.');}
  if(a==='self'||a==='selfexam'||a==='selfprior'){
    const archive=a==='selfprior'?state.attempts[Number(v)]:null;
    const q=qBy(archive?.id||v),checks=[...(b.closest('details.examresult,.feedback')||document).querySelectorAll('[data-rubric]')];
    const met=checks.filter(z=>z.checked).length,ratio=met/Math.max(1,checks.length);
    const prior=archive||(a==='self'?feedback:state.exams[examReview].results.find(r=>r.id===v));
    let fraction=ratio,reason='자기평가 · '+met+' / '+checks.length+'개 기준 충족';
    if(prior?.gradeParts){
      const {pre,g:rest}=prior.gradeParts;fraction=(pre.status==='review'?ratio:pre.fraction)*.25+(rest.status==='review'?ratio:rest.fraction)*.75;
      reason+=' · 기호화 25%, 후속 풀이 75%로 합산. '+prior.reason;
    }
    const g={status:fraction===1?'correct':fraction?'partial':'incorrect',fraction,reason};
    if(archive){Object.assign(archive,g);const ex=archive.exam&&state.exams.find(e=>e.time===archive.time);const slot=ex&&ex.results.find(r=>r.id===q.id);if(slot)Object.assign(slot,g);if(feedback?.status==='review'&&feedback.id===q.id)feedback=null;persist();render();pastAnswers(q);}
    else if(a==='self'){const att=state.attempts.filter(z=>z.id===v&&!z.exam).at(-1);if(att?.status==='review'){Object.assign(att,g);feedback={...g,id:q.id};getD(v).stamp=JSON.stringify([getD(v).value,getD(v).prelude,g.status,getD(v).hints]);persist();drawFeedback();updateProgress();}else record(q,g);}
    else{const ex=state.exams[examReview];Object.assign(ex.results.find(r=>r.id===v),g);const att=state.attempts.find(z=>z.id===v&&z.time===ex.time&&z.exam);if(att)Object.assign(att,g);persist();render();}
  }
  if(a==='reftab'){refTab=v;filter={};render();}
  if(a==='sourcetab'){sourceTab=v;render();}
  if(a==='file')sourceFile(v);
  if(a==='originals')originalPicker();
  if(a==='flip'){flipped=true;render();}
  if(a==='cardrate'){state.cards['r'+cardIndex]=Date.now()+(v==='1'?3*86400000:0);const prev=cardIndex;cardIndex=Array.from({length:RULES.length},(_,i)=>(prev+1+i)%RULES.length).filter(i=>i!==prev).sort((i,j)=>(state.cards['r'+i]||0)-(state.cards['r'+j]||0))[0];flipped=false;persist();render();}
  if(a==='examstart'){const n=Number($('#minutes').value);if(!Number.isInteger(n)||n<1||n>240){toast('1~240 사이의 정수 시간을 입력하세요.');return;}accrue();state.exam=Study.makeExam(all,n);persist();render();window.scrollTo(0,0);}
  if(a==='examslot')examNav(Number(v));
  if(a==='examconfirm')dialog('시험을 제출할까요?','<p>현재까지 작성한 8개 문항의 답안을 채점합니다.</p><div class="actionline">'+button('examfinish','최종 제출','primary')+button('dismiss','계속 풀기','secondary')+'</div>');
  if(a==='examfinish')finishExam(false);
  if(a==='examresult'){examReview=Number(v);render();}
  if(a==='examback'){examReview=null;render();}
  if(a==='backup')backup();
  if(a==='dismiss')dismiss();
  if(a==='export'){accrue();startClock();persist();saveFile(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'논리연습실-'+localDay(Date.now())+'.json');toast('학습 기록을 내보냈습니다.');}
  if(a==='import')$('#importFile').click();
  if(a==='confirmimport'&&pendingImport){accrue();state=pendingImport;pendingImport=null;current=null;examReview=null;page=state.exam?'exam':'home';persist();dismiss();render();toast('학습 기록을 불러왔습니다.');}
  stars();
});
document.addEventListener('change',ev=>{if(ev.target.dataset.workFilter){filterRoom(ev.target.dataset.workFilter,ev.target.value);return;}const k=ev.target.dataset.filter;if(k){filter[k]=ev.target.value;limit=24;render();stars();}});
document.addEventListener('input',ev=>{
  if(ev.target.id==='qsearch'){
    if(page==='study'){if(!ev.isComposing)filterRoom('search',ev.target.value);return;}
    filter.search=ev.target.value;limit=24;$('#results').innerHTML=results();document.querySelector('.recstrip')?.remove();stars();
  }
  if(ev.target.id==='popup-search')$('#popup-rules').innerHTML=popupRules(ev.target.value);
  if(ev.target.id==='rsearch'){filter.search=ev.target.value;$('#rulelist').innerHTML=ruleList();}
});
document.addEventListener('compositionend',ev=>{if(ev.target.id==='qsearch'&&page==='study'&&filter.search!==ev.target.value)filterRoom('search',ev.target.value);});
document.addEventListener('keydown',ev=>{
  if(page!=='study'||state.exam||$('#dialog').open||ev.altKey||ev.ctrlKey||ev.metaKey)return;
  if(ev.key==='/'&&!ev.target.closest('input,textarea,select,[contenteditable=true]')){ev.preventDefault();roomListOpen=true;$('.practice-list').open=true;const search=$('#qsearch'),extra=search.closest('details.extra-filters');if(extra)extra.open=true;search.focus();return;}
  const active=ev.target.closest('.method-tabs button,.practice-items .practice-item');if(!active)return;
  const set=[...active.parentElement.querySelectorAll('button')],index=set.indexOf(active),keys={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1};
  const next=ev.key==='Home'?0:ev.key==='End'?set.length-1:keys[ev.key]!==undefined?(index+keys[ev.key]+set.length)%set.length:-1;
  if(next>=0){ev.preventDefault();set[next].focus();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){rememberRoom();accrue();persist();}else{tick();if(!entered)startClock();}});
window.addEventListener('pagehide',()=>{rememberRoom();accrue();persist();});
window.addEventListener('hashchange',()=>{if(location.hash==='#tree'&&!state.exam&&(page!=='study'||roomMode!=='tree'))enterRoom('tree');});
setInterval(tick,500);
if(state.exam)render();else enterRoom(location.hash==='#tree'?'tree':!roomPrefs.views[roomMode]&&qBy(state.last)?Workshop.methodOf(qBy(state.last)):roomMode);
stars();if(state.loadError)toast('저장 기록을 읽지 못했습니다. '+state.loadError);
})();
