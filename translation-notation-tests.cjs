'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const app = path.join(__dirname, 'app');
for (const name of ['logic', 'bank', 'tree-bank', 'proof-bank', 'recall', 'compound', 'study']) {
  vm.runInThisContext(fs.readFileSync(path.join(app, name + '.js'), 'utf8'), { filename: name + '.js' });
}

function sameFormula(typed, expected) {
  const actual = Logic.parse(typed);
  const target = Logic.parse(expected);
  assert.ok(Logic.same(actual, target), typed + ' gives ' + Logic.print(actual) + ' instead of ' + Logic.print(target));
}

function expectStatus(question, typed, status) {
  const grade = Study.assess(question, { text: typed });
  assert.equal(grade.status, status, question.id + ' · ' + typed + ' · ' + grade.reason);
}

function tr(target) {
  return { id: 'notation-regression', kind: 'translation', answers: [target] };
}

test('relation arguments retain their order and arity across input styles', () => {
  const forms = ['Lxy', 'L(x,y)', 'L(xy)', 'L(x y)', 'Lx,y'];
  for (const form of forms) {
    sameFormula(form, 'L(x,y)');
    expectStatus(tr('∀x∃y L(x,y)'), '@x$y' + form, 'correct');
  }
});

test('three argument positions, indexed symbols, and restricted quantifier scope', () => {
  for (const form of ['Ixyz', 'I(x,y,z)', 'I(xyz)', 'I(x y z)', 'Ix,y,z']) {
    sameFormula('(@x)($y)(@z)' + form, '∀x∃y∀z I(x,y,z)');
  }
  sameFormula('L₁x₂y₃', 'L1(x2,y3)');
  sameFormula('∀xL(xy) & Gy', '(∀x L(x,y)) & G(y)');
  assert.deepEqual([...Logic.free(Logic.parse('∀xL(xy) & Gy'))], ['y']);
});

test('multi-argument and nested function terms remain intact in compact predicates', () => {
  for (const [typed, target] of [
    ['Lxf(y)', 'L(x,f(y))'],
    ['Lf(x)m(y)', 'L(f(x),m(y))'],
    ['Rf(x,y)g(z)', 'R(f(x,y),g(z))'],
    ['Hf(g(x,y),h(z))m(a)b', 'H(f(g(x,y),h(z)),m(a),b)'],
    ['∀x(Ff(x) -> $yLxf(y))', '∀x(F(f(x)) → ∃y L(x,f(y)))']
  ]) sameFormula(typed, target);
});

test('display and Korean explanations use compact predicate notation while retaining function parentheses', () => {
  for (const [input, displayed] of [
    ['L(a,b)', 'Lab'], ['Lab', 'Lab'], ['I(a,b,c)', 'Iabc'], ['F(a)', 'Fa'],
    ['L(x,f(y))', 'Lxf(y)'], ['R(f(a,b),g(c,d))', 'Rf(a,b)g(c,d)']
  ]) {
    const formula = Logic.parse(input);
    assert.equal(Logic.print(formula), displayed);
    const paraphrase = Logic.paraphrase(formula);
    assert.ok(paraphrase.includes(displayed), paraphrase + ' should show ' + displayed);
    assert.doesNotMatch(paraphrase, /[A-Z]\(/);
  }
  assert.equal(Logic.printTerm(Logic.term('f(g(x),h(y,z))')), 'f(g(x),h(y,z))');
  const explanation = Logic.paraphrase(Logic.parse('∀x(L(x,a) → ∃y R(f(x,y),y))'));
  assert.ok(explanation.includes('Lxa') && explanation.includes('Rf(x,y)y'), explanation);
});

test('embedded prose changes predicate calls without rewriting grouping, functions, abbreviations, or unrelated text', () => {
  const cases = [
    ['L(a,b)가 성립하면 R(f(a,b),m(c))도 참이다.',
      'Lab가 성립하면 Rf(a,b)m(c)도 참이다.'],
    ['∀x(P(x) → ∃y(L(x,y) & R(f(x,y),y)))', '∀x(Px → ∃y(Lxy & Rf(x,y)y))'],
    ['∀xL(x,a)이며 PvQ(a)이다.', '∀xLxa이며 PvQa이다.'],
    ['(x,y) ∈ R이고 g(f(a,b))=c이다. F(a,b)를 보라.',
      '(x,y) ∈ R이고 g(f(a,b))=c이다. Fab를 보라.'],
    ['CNF(x), NAND(a,b), f(a,b)와 P ↔ (Q → R)를 비교한다.',
      'CNF(x), NAND(a,b), f(a,b)와 P ↔ (Q → R)를 비교한다.'],
    ['L(가, 나)와 R(a, b', 'L(가, 나)와 R(a, b']
  ];
  for (const [source, expected] of cases) {
    const formatted = Logic.compactNotation(source);
    assert.equal(formatted, expected);
    assert.equal(Logic.compactNotation(formatted), expected, 'formatting twice must be stable');
  }
});

test('the keyboard letter v is an argument or disjunction according to its position', () => {
  for (const [typed, target] of [
    ['PvQ', 'P ∨ Q'],
    ['LxyvLyx', 'L(x,y) ∨ L(y,x)'],
    ['∀v∀x(LvxvLxv)', '∀v∀x(L(v,x) ∨ L(x,v))'],
    ['(@x)($v)(Lxv v Lvx)', '∀x∃v(L(x,v) ∨ L(v,x))'],
    ['Lx,v', 'L(x,v)'],
    ['Lx,v v Q', 'L(x,v) ∨ Q'],
    ['Lvxvf(a)=b', 'L(v,x) ∨ f(a)=b'],
    ['Pv v (v=a)', 'P(v) ∨ v=a'],
    ['Rv(a,b)g(c,d)', 'R(v(a,b),g(c,d))'],
    ['Pav(f(a,b),c)', 'P(a,v(f(a,b),c))'],
    ['Pv((a))', 'P(v(a))'],
    ['Pv((a))=b', 'P ∨ a=b'],
    ['Pv((f(a,b))=c)', 'P ∨ f(a,b)=c'],
    ['∀v[Rvf(v,a)v((Qv ∧ Rvv))]', '∀v(R(v,f(v,a)) ∨ (Q(v) ∧ R(v,v)))']
  ]) sameFormula(typed, target);
});

test('tree principal connectives survive mixed notation and nested parentheses', () => {
  for(const [typed,target] of [
    ['[P^Q]', 'P∧Q'],
    ['∼{PvQ}', '¬(P∨Q)'],
    ['!(P⇒Q)', '¬(P→Q)'],
    ['~~P','¬¬P'],
    ['Pv(Q&R)','P∨(Q∧R)'],
    ['P=>Q','P→Q'],
    ['~(P＆Q)','¬(P∧Q)'],
    ['P<=>Q','P↔Q'],
    ['~(P<->Q)','¬(P⇔Q)'],
    ['P|Q','P↑Q'],
    ['~[(@x)(Rxf(a,b)⇒($y)[g(x,y)!=f(a,b)^Py])]',
      '¬∀x(R(x,f(a,b))→∃y(¬(g(x,y)=f(a,b))∧P(y)))']
  ]) sameFormula(typed,target);
  for(const raw of ['~[P & (Q v R]','[P∧Q)','~(P<->)','P & & Q']){
    assert.throws(()=>Logic.parse(raw),e=>Number.isInteger(e.pos)&&e.pos>=0&&e.pos<=raw.length,raw);
  }
});

test('numeric tree instances resolve in the exercise vocabulary; indexed symbols retain their meaning', () => {
  const numeric=Logic.parse('P(0) & L(0,f(a,b))'),indexed=Logic.parse('P₀');
  assert.ok(Logic.same(Logic.parseInContext('P0 & L0f(a,b)',[numeric]),numeric));
  assert.ok(Logic.same(Logic.parseInContext('P₀',[numeric]),indexed));
  assert.ok(Logic.same(Logic.parseInContext('P0',[numeric,indexed]),indexed));
  assert.ok(Logic.same(Logic.parseInContext('P 0',[numeric,indexed]),Logic.parse('P(0)')));
  assert.ok(Logic.same(Logic.parse('P0'),indexed));
});

test('copied mathematical letters, full-width Latin and punctuation, and invisible spaces', () => {
  const target = '∀x∃y L(x,y)';
  for (const typed of [
    '∀𝑥∃𝑦𝐿𝑥𝑦',
    '∀ｘ∃ｙＬ（ｘ，ｙ）',
    '（∀𝑥）（∃𝑦）𝐿（𝑥 𝑦）',
    '@x$yL\u200bx\u200cy',
    '∀x\u2060∃yL\ufeffx\u200dy'
  ]) {
    sameFormula(typed, target);
    expectStatus(tr(target), typed, 'correct');
  }
  sameFormula('𝑳𝒙𝒚v𝑳𝒚𝒙', 'L(x,y) ∨ L(y,x)');
});

test('syntax errors after pasted characters point into the original input', () => {
  const input = '∀𝑥∃𝑦𝐿（𝑥，）';
  assert.throws(() => Logic.parse(input), error => {
    assert.ok(Number.isInteger(error.pos), error.message);
    const original = input[error.pos];
    assert.ok(['，', '）'].includes(original), 'unexpected original character at error: ' + original + ' · ' + error.message);
    return true;
  });
});

test('incorrect arity, argument order, binding, and quantifier order still fail', () => {
  for (const [typed, expected] of [
    ['Lba', 'L(a,b)'],
    ['Lab', 'L(a)'],
    ['Iacb', 'I(a,b,c)'],
    ['∃y∀xLxy', '∀x∃yL(x,y)'],
    ['∀xLxy', '∀x∃yL(x,y)'],
    ['∀x∃yLxy & Gy', '∀x∃y(L(x,y) & G(y))'],
    ['R(f(a,b),c)', 'R(f(a),b,c)'],
    ['L(a a)', 'L(a,b)']
  ]) expectStatus(tr(expected), typed, 'incorrect');

  for (const invalid of ['L(x,,y)', 'L(x,)', 'L(,y)', 'Lx,,y', 'Lab,vQ', 'Lx,v(∀y)Py', 'I(a,b', 'L(x; y)']) {
    assert.throws(() => Logic.parse(invalid), undefined, invalid);
  }
});

test('long names are not silently treated as aliases of single-letter symbols', () => {
  for (const [typed, expected] of [
    ['∀x∀yLoves(x,y)', '∀x∀yLxy'],
    ['∀xCat(x)', '∀xCx'],
    ['∀x∀yLOVE(x,y)', '∀x∀yLxy'],
    ['Lab(c)', 'L(a,b,c)'],
    ['Lf(a,b)', 'L(f(a),b)'],
    ['Lc(a)', 'Lca']
  ]) {
    assert.notEqual(Logic.grade(typed, [expected]).status, 'correct', typed + ' should differ from ' + expected);
  }
});

test('the printed H16 answer with numerical name 0 earns credit', () => {
  const q = BANK.find(question => question.id === 'h16-num1');
  assert.ok(q);
  const unambiguous = Logic.print(Logic.parse('O(0)'));
  assert.equal(unambiguous, 'O 0');
  sameFormula(unambiguous, 'O(0)');
  assert.equal(Logic.parse('P₀').args.length, 0);
  assert.equal(Logic.parse('P0').name, 'P0');
  sameFormula('P₀', 'P0');
  expectStatus(q, '~O0 & Os(0)', 'correct');
  expectStatus(q, '~O(0) & O(s(0))', 'correct');
  assert.notEqual(Study.assess(q, { text: '~O₀ & Os(0)' }).status, 'correct');
  assert.notEqual(Logic.grade('~O0 & Os(0)', ['~O0 & ~O(s(0))'], q).status, 'correct');
});

const notation = { and: '&', or: '∨', imp: '→', iff: '↔', nand: '↑' };
function spell(f, explicit) {
  if (f.k === 'atom') {
    if (!f.args.length) return f.name;
    const args = f.args.map(Logic.printTerm);
    return f.name + (explicit ? '(' + args.join(',') + ')' : args.join(''));
  }
  if (f.k === 'eq') return Logic.printTerm(f.a) + '=' + Logic.printTerm(f.b);
  if (f.k === 'bot') return '⊥';
  if (f.k === 'not') return '~' + spell(f.a, explicit);
  if (f.k === 'all' || f.k === 'ex') return '(' + (f.k === 'all' ? '∀' : '∃') + f.v + ')' + spell(f.a, explicit);
  return '(' + spell(f.a, explicit) + notation[f.k] + spell(f.b, explicit) + ')';
}

test('all bank translations and compound translations grade equally in both classical styles', () => {
  const questions = [...BANK, ...PROOF_BANK, ...RECALL, ...COMPOUND];
  const preludeKinds = new Set();
  let targets = 0;
  for (const q of questions) {
    const pre = q.translationPrelude;
    if (q.kind !== 'translation' && !pre) continue;
    if (pre) preludeKinds.add(q.kind);
    const answers = pre ? pre.answers : q.form === 'nand' ? [q.displayAnswer || q.answers[0]] : q.answers;
    for (const answer of answers) {
      const ast = Logic.parse(answer);
      sameFormula(Logic.print(ast), answer);
      for (const explicit of [false, true]) {
        const input = spell(ast, explicit);
        // Compact O0 can also spell an indexed proposition without a signature.
        // The real exercise declares 0 as a name and O as a unary predicate.
        if (explicit || q.id !== 'h16-num1') sameFormula(input, answer);
        if (pre) assert.equal(Logic.grade(input, pre.answers, q).status, 'correct', q.id + ' · ' + input);
        else expectStatus(q, input, 'correct');
      }
      targets++;
    }
  }
  assert.ok(targets > 90, 'expected full course bank coverage');
  assert.deepEqual(preludeKinds, new Set(['tree', 'proof']));
});
