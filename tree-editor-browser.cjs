// Run with Chrome and Playwright installed. Optionally pass a site URL or a
// local index.html, followed by nine, entry, branch, fol, bank, or bankfull.
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
let playwright;
try { playwright=require('playwright'); }
catch { playwright=require(path.join(path.dirname(process.execPath),'..','node_modules','playwright')); }
const {chromium}=playwright;
const [siteArgument,group='all']=process.argv.slice(2);
const target=new URL(siteArgument && /^(https?|file):/i.test(siteArgument) ? siteArgument : pathToFileURL(siteArgument ? path.resolve(siteArgument) : path.join(__dirname,'index.html')).href);
target.hash='tree';
const failures=[];
let cases=0;

async function run(browser){
  const page=await browser.newPage({viewport:{width:1400,height:960}});
  const jsErrors=[];
  page.on('pageerror',e=>jsErrors.push(e.message));
  page.setDefaultTimeout(3500);
  await page.goto(target.href,{waitUntil:'domcontentloaded',timeout:40000});
  await page.locator('#treeCanvas').waitFor();
  const field=id=>page.locator('#'+id);
  const feedback=()=>field('treeFeedback').innerText();
  const rows=()=>field('treeCanvas').locator('.tree-formula').count();
  const options=()=>field('treeLine').locator('option').evaluateAll(items=>items.map(o=>o.value));
  const diagram=()=>field('treeCanvas').locator('.tree-segment').evaluateAll(items=>items.map(el=>Array.from(el.querySelectorAll('.tree-formula b'),b=>b.textContent)));
  const pathRows=()=>field('treePath').locator('.tree-path-line').evaluateAll(items=>items.map(el=>Array.from(el.children,s=>s.textContent.trim())));
  async function chose(branch){await field('treeBranch').selectOption(String(branch));}
  async function check(name,fn){
    try{ await fn(); ++cases; console.log('PASS '+name); }
    catch(e){ failures.push(name); console.error('FAIL '+name+': '+e.message); }
  }
  // Custom premises only supply a question. All work afterwards uses the regular
  // editor's select, input, submit and undo controls; no engine action is injected.
  async function mount(premises){
    await page.evaluate(ps=>{
      const host=document.getElementById('editor');
      Tree.mount(host,{treeTask:'consistency',premises:ps});
    },premises);
    const alert=page.locator('#editor [role=alert]');
    if(await alert.count())throw Error(await alert.innerText());
    await field('treeCanvas').waitFor();
  }
  async function pasteText(id,data){
    await field(id).fill('');
    await field(id).evaluate((input,t)=>{
      const clip=new DataTransfer();
      clip.setData('text/plain',t);
      input.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clip}));
    },data);
  }
  async function apply(row,rule,left,right='',extra={}){
    await field('treeLine').selectOption(String(row)); await field('treeRule').selectOption(rule);
    if(extra.term)await field('treeTerm').fill(extra.term);
    if(extra.other)await field('treeOther').selectOption(String(extra.other));
    if(left.includes('\n'))await pasteText('treeLeft',left); else await field('treeLeft').fill(left);
    if(right && await field('treeRight').isEnabled())await field('treeRight').fill(right);
    if(extra.enter)await field('treeLeft').press('Enter');
    else await field('treeExpand').locator('button[type=submit]').click();
  }
  async function equalDiagram(wanted){
    const actual=await diagram();assert.deepEqual(actual,wanted,'actual diagram '+JSON.stringify(actual)+'; feedback '+await feedback());
  }
  if(['all','bank'].includes(group)){
    await check('real bank AND 14-15, NOR 14-14, undo and reload saved working branch',async()=>{
      for(const [id,negative,rule,left,expected] of [
        ['tree-14-15',false,'and','@x Fx; $x ~Fx',['(∀x)Fx','(∃x)~Fx']],
        ['tree-14-14',true,'nor','~@x Fx; ~$x ~Fx',['~(∀x)Fx','~(∃x)~Fx']]
      ]){
        await page.locator('[data-act=open][data-val="'+id+'"]').click();
        if(negative)await page.locator('[data-tt-phase=negative]').click();
        await apply(1,rule,left);
        const first=await diagram();
        assert.deepEqual(first[0].slice(1),expected,await feedback());
        await page.reload({waitUntil:'domcontentloaded'});
        await field('treeCanvas').waitFor();
        assert.deepEqual(await diagram(),first,'resume saved worksheet');
        assert.ok(!(await options()).includes('1'));
        await field('treeUndo').click();assert.equal(await rows(),1);
        assert.ok((await options()).includes('1'));
      }
    });
  }
  const matrix=[
    ['and','P&Q','((P∧Q))',[['P','Q']]],
    ['nor','~(P v Q)','¬((P∨Q))',[['~P','~Q']]],
    ['nimp','~(P->Q)','¬((P→Q))',[['P','~Q']]],
    ['nn','~~P','¬¬P',[['P']]],
    ['or','PvQ','((P∨Q))',[['P'],['Q']]],
    ['imp','P->Q','((P→Q))',[['~P'],['Q']]],
    ['nand','~(P&Q)','¬((P∧Q))',[['~P'],['~Q']]],
    ['iff','P<->Q','((P↔Q))',[['P','Q'],['~P','~Q']]],
    ['niff','~(P<->Q)','¬((P↔Q))',[['P','~Q'],['~P','Q']]],
  ];
  if(['all','nine'].includes(group))for(const [rule,ascii,unicode,groups] of matrix){
    for(const [source,isUnicode] of [[ascii,false],[unicode,true]])await check(rule+' · '+source,async()=>{
      await mount([source]);const root=(await diagram())[0];
      const groupText=items=>items.map(s=>isUnicode?s.replaceAll('~','¬'):s).join(isUnicode?'； ':'; ');
      await apply(1,rule,groupText(groups[0]),groups[1]?groupText(groups[1]):'',{enter:isUnicode});
      await equalDiagram(groups.length===1?[[...root,...groups[0]]]:[root,...groups]);
      assert.equal((await options()).includes('1'),false);
      assert.match((await pathRows()).find(([n])=>n==='1')[2],/✓/);
    });
  }
  if(['all','entry'].includes(group)){
    for(const [label,source,rule,left,right,result] of [
      ['comma AND','P&Q','and','P, Q','',[['(P & Q)','P','Q']]],
      ['comma NOR','~(P v Q)','nor','~P, ~Q','',[['~(P ∨ Q)','~P','~Q']]],
      ['fullwidth comma on each side of IFF','P<->Q','iff','P，Q','~P，~Q',[['(P ⇔ Q)'],['P','Q'],['~P','~Q']]],
      ['parenthesized formula groups on each side of IFF','P<->Q','iff','(P, Q)','(~P, ~Q)',[['(P ⇔ Q)'],['P','Q'],['~P','~Q']]],
      ['parenthesized formula groups on each side of negated IFF','~(P<->Q)','niff','(P, ~Q)','(~P, Q)',[['~(P ⇔ Q)'],['P','~Q'],['~P','Q']]],
      ['pasted multiple rows','P&Q','and','P\nQ','',[['(P & Q)','P','Q']]],
      ['pasted one wrapped function and the second formula on a new line','R(f(a,b),c)&Q','and','R(f(a,\nb),c),\nQ','',[['(Rf(a,b)c & Q)','Rf(a,b)c','Q']]],
      ['pasted line wrapping after a connective does not end the formula','(P->Q)&R','and','P->\nQ\nR','',[['((P → Q) & R)','(P → Q)','R']]],
      ['preserve predicate and function argument commas','R(a,b) & S(f(a,b),c)','and','R(a,b), S(f(a,b),c)','',[['(Rab & Sf(a,b)c)','Rab','Sf(a,b)c']]],
      ['preserve shorthand predicate commas inside two formulas','R(a,b) & S(c,d)','and','Ra,b, Sc,d','',[['(Rab & Scd)','Rab','Scd']]]
    ])await check(label,async()=>{await mount([source]);await apply(1,rule,left,right);await equalDiagram(result);});
    await check('intentional wrong fork, wrong polarity and incomplete input do not consume the row',async()=>{
      await mount(['~(P v Q)']);
      await apply(1,'nor','~P','~Q');
      assert.equal(await rows(),1,await feedback());assert.match(await feedback(),/같은 가지|분기|오른쪽/);
      await field('treeRight').fill('');
      await apply(1,'nor','P;~Q');
      assert.equal(await rows(),1);assert.ok((await options()).includes('1'));
      await apply(1,'nor','~P');
      assert.equal(await rows(),1);assert.ok((await options()).includes('1'));
      await apply(1,'nor','~Q;~P');
      await equalDiagram([['~(P ∨ Q)','~Q','~P']]);
    });
  }
  if(['all','branch'].includes(group)){
    await check('after a fork decompose shared ancestor independently on its two branches; descendant fork, wrong references and undo',async()=>{
      await mount(['P&Q','(U v V) v R','~P']); await apply(2,'or','U v V','R');
      await chose(3); await apply(1,'and','P;Q');
      await equalDiagram([['(P & Q)','((U ∨ V) ∨ R)','~P'],['(U ∨ V)'],['R','P','Q']]);
      assert.ok(!(await options()).includes('1'));
      await chose(2);assert.ok((await options()).includes('1'));await apply(4,'or','U','V');
      await chose(4);await apply(1,'and','Q;P');
      assert.ok(!(await options()).includes('1'));
      await chose(5);assert.ok((await options()).includes('1'));assert.ok(!(await options()).includes('4'));
      await field('treeCloseRefs').fill('3,11');await field('treeCloseForm').locator('button[type=submit]').click();
      assert.ok(!(await field('treeCanvas').locator('[data-branch="5"]').innerText()).includes('닫힘'));
      assert.match(await feedback(),/가지|경로|위에 없/);await field('treeUndo').click();
      await chose(4);assert.ok((await options()).includes('1'));
      await chose(3);assert.ok(!(await options()).includes('1'));
    });
  }
  if(['all','fol'].includes(group)){
    await check('numeric name 0 in universal instance and comma-separated consequences',async()=>{
      await mount(['∀x(Px ∧ Gf(x))','0=0']);
      await apply(1,'all','P0 & Gf(0)','',{term:'0'});
      assert.equal(await rows(),3,await feedback());
      await apply(3,'and','P0, Gf(0)');assert.equal(await rows(),5,await feedback());
      const drawn=(await diagram())[0].slice(-2);
      assert.deepEqual(drawn,['P 0','Gf(0)']);
      await field('treeOpen').click();
      assert.doesNotMatch(await field('treeCanvas').locator('.branch-tag').innerText(),/열림/);
      assert.match(await feedback(),/보편|대체|아직 사용/);
    });
    await check('ASCII v inside a binary function does not turn the outer AND into a fork',async()=>{
      await mount(['Rv(a,b)g(c,d) & T']);
      await apply(1,'and','R(v(a,b),g(c,d)), T');
      assert.equal(await rows(),3,await feedback());
      assert.deepEqual((await diagram())[0].slice(-2),['Rv(a,b)g(c,d)','T']);
    });
    await check('outer connective check on nested quantifiers, functions and equality, fresh names, substitution and closure',async()=>{
      await mount(['~(@x(Ff(x)&x=a) v R(a,b))','a=b','~Ff(b)']);
      const root=(await diagram())[0];await apply(1,'nand','~@x(Ff(x)&x=a)','~Rab');
      assert.equal(await rows(),3);assert.match(await feedback(),/바깥|연결사/);
      await apply(1,'nor','~@x(Ff(x)&x=a);~R(a,b)');
      await equalDiagram([[...root,'~(∀x)(Ff(x) & x=a)','~Rab']]);
      await apply(4,'nall','$y~(Ff(y) & y=a)');
      await apply(6,'ex','~(Ff(a) & a=a)','',{term:'a'});
      assert.equal(await rows(),6);assert.match(await feedback(),/새 이름/);
      await apply(6,'ex','~(Ff(c) & c=a)','',{term:'c'});await apply(7,'nand','~Ff(c)','c!=a');
      assert.deepEqual((await diagram()).slice(1),[['~Ff(c)'],['~c=a']]);
      await chose(3);await apply(2,'eq','~c=b','',{other:9});
      assert.equal((await diagram()).at(-1).at(-1),'~c=b');
      assert.ok((await options()).includes('2'),'same equality can be reused');
    });
    await check('universal with nested function term, negated existential, equality replacement and closure',async()=>{
      await mount(['~$x~R(x,a)','a=b','~R(f(g(a)),b)']);
      await apply(1,'nex','@x~~R(x,a)');await apply(4,'all','~~R(f(g(a)),a)','',{term:'f(g(a))'});
      await apply(5,'nn','R(f(g(a)),a)');await apply(2,'eq','R(f(g(a)),b)','',{other:6});
      assert.equal((await rows()),7,await feedback());
      await field('treeCloseRefs').fill('3,7');await field('treeCloseForm').locator('button[type=submit]').click();
      assert.match(await field('treeCanvas').locator('[data-branch="1"]').innerText(),/닫힘/);
    });
    for(const [formula,rule,le,ri,expected] of [
      ['P ↑ Q','stroke','~P','~Q',[['~P'],['~Q']]],
      ['~(P ↑ Q)','nstroke','P; Q','',[['P','Q']]],
    ])await check('Sheffer '+rule,async()=>{await mount([formula]);const root=(await diagram())[0];await apply(1,rule,le,ri);await equalDiagram(ri?[root,...expected]:[[...root,...expected[0]]]);});
  }
  if(['all','bankfull'].includes(group))await check('every stored exercise through worksheet controls',async()=>{
    const counts=await page.evaluate(()=>{
      const questions=[...BANK,...RECALL,...COMPOUND,...PROOF_BANK].filter(q=>q.kind==='tree');
      const result={problems:questions.length,expand:0,open:0,close:0};
      const host=document.getElementById('editor'),at=id=>host.querySelector('#'+id);
      const count=()=>at('treeCanvas').querySelectorAll('.tree-formula').length;
      const printed=s=>Logic.print(Logic.parse(s));
      const field=(id,value)=>{
        const el=at(id);
        if(!el||el.disabled)throw Error(id+' is missing or disabled');
        el.value=String(value);
        if(el.value!==String(value))throw Error(id+' lacks option '+value);
        el.dispatchEvent(new Event(el.matches('select')?'change':'input',{bubbles:true}));
      };
      for(const q of questions){
        for(const [phase,doc] of Object.entries(TREE_EXAMPLES[q.id].docs)){
          // Only the printed premises are supplied. The full list of
          // expansions is entered one action at a time via the native form.
          Tree.mount(host,q,{draft:{phase,docs:{[phase]:{initial:doc.initial,actions:[]}}}});
          for(const [i,step] of doc.actions.entries()){
            if(step.kind==='model')continue;
            try{
              if(at('treeBranch').value!==String(step.branch))field('treeBranch',step.branch);
              if(step.kind==='expand'){
                const before=count();
                field('treeLine',step.row);field('treeRule',step.rule);
                if(step.term)field('treeTerm',step.term);
                if(step.other)field('treeOther',step.other);
                field('treeLeft',step.groups[0].join('; '));
                if(step.groups[1])field('treeRight',step.groups[1].join('; '));
                at('treeExpand').querySelector('[type=submit]').click();
                const expected=step.groups.flat().map(printed);
                if(count()!==before+expected.length)throw Error(at('treeFeedback').textContent);
                const rendered=[...at('treeCanvas').querySelectorAll('.tree-formula')].filter(r=>Number(r.firstElementChild.textContent)>before).sort((a,b)=>Number(a.firstElementChild.textContent)-Number(b.firstElementChild.textContent)).map(r=>r.querySelector('b').textContent);
                if(JSON.stringify(rendered)!==JSON.stringify(expected))throw Error('Generated '+JSON.stringify(rendered)+' expected '+JSON.stringify(expected));
              }else{
                if(step.kind==='close'){
                  field('treeCloseRefs',[step.row,step.other].filter(Boolean).join(','));
                  at('treeCloseForm').querySelector('[type=submit]').click();
                }else at('treeOpen').click();
                const tag=at('treeCanvas').querySelector('[data-branch="'+step.branch+'"]');
                if(!tag?.textContent.includes(step.kind==='close'?'닫힘':'열림'))throw Error(at('treeFeedback').textContent);
              }
              result[step.kind]++;
            }catch(e){throw Error(q.id+' / '+phase+' / step '+(i+1)+' '+JSON.stringify(step)+' — '+e.message);}
          }
        }
      }
      return result;
    });
    assert.deepEqual(counts,{problems:63,expand:433,open:22,close:77});
    console.log('   '+counts.problems+' bank items, '+counts.expand+' decompositions with exact generated formulas, '+counts.open+' open declarations, '+counts.close+' verified closures');
  });
  assert.deepEqual(jsErrors,[]);
  console.log(cases+' passing, '+failures.length+' failing cases.');
  if(failures.length)throw Error(failures.join(', '));
}
(async()=>{
  const opts=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}: {channel:'chrome'};
  const browser=await chromium.launch({headless:true,...opts});
  try{await run(browser);}finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
