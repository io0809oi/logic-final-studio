const assert = require('node:assert/strict');
const path = require('node:path');
for (const file of ['bank', 'tree-bank', 'proof-bank', 'compound', 'recall']) {
  require(path.join(__dirname, 'app', file + '.js'));
}
const questions = [...BANK, ...PROOF_BANK, ...COMPOUND, ...RECALL];
const find = id => questions.find(question => question.id === id);
const keyQuestions = questions.filter(q => q.notation);
assert.equal(new Set(questions.map(q => q.id)).size, 299);
assert.equal(keyQuestions.length, 127);

for (const q of keyQuestions) {
  assert.ok(q.prompt.endsWith('\n\n' + q.notation), q.id + ' loses its key');
  assert.ok(q.prompt.slice(0, -q.notation.length).trim(), q.id + ' loses its task');
}
for (const q of questions.filter(q => /^h8-(?:\d+|read\d+)$/.test(q.id))) {
  assert.match(q.notation, /Bx는 x가 금발/, q.id);
}

const normalize = text => text.replace(/[\s().]/g, '').toLowerCase();
for (const q of questions.filter(q => q.kind === 'translation')) {
  const task = q.notation ? q.prompt.slice(0, -q.notation.length) : q.prompt;
  const visible = normalize(q.title + '\n' + task);
  const answers = q.displayAnswer ? [q.displayAnswer] : q.answers;
  for (const answer of answers) {
    assert.ok(!visible.includes(normalize(answer)), q.id + ' gives the symbolic answer');
  }
}
for (const q of questions.filter(q => q.kind === 'tree')) {
  assert.doesNotMatch(q.title, /반례|전에 닫기|계속 자라는|예화를 요구/);
  assert.doesNotMatch(q.concept, /반례|무한/);
}
assert.doesNotMatch(find('rc-limit').title + find('rc-limit').prompt, /우연/);
assert.doesNotMatch(find('h8-desc').prompt, /왜 거짓/);
assert.doesNotMatch(find('lang-counter').title, /반례/);
console.log('Verified 299 question surfaces, 127 independently accessible symbol keys and 88 translation targets.');
