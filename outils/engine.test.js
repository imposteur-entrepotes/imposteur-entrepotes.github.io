const assert = require('assert');
globalThis.window = globalThis;
require('../essai/words.js'); require('../essai/avatar.js'); const G = require('../essai/game.js');
let now = 1000;
const mk = (i) => ({ id: 'p' + i, secret: 's' + i, name: 'Joueur' + i, avatar: Avatar.random() });
const act = (id, type, extra = {}) => ({ type, id, secret: 's' + id.slice(1), nonce: ++now, ...extra });
const eng = new G.Engine(G.createRoom('ABCD', mk(0)), WORD_CATEGORIES);
for (let i = 1; i < 5; i++) eng.handle({ type: 'join', ...mk(i), nonce: 1 }, now);
for (let i = 1; i < 5; i++) eng.handle(act('p' + i, 'ready', { ready: true }), now);
eng.handle(act('p0', 'settings', { settings: { rounds: 3, clueTime: 15 } }), now);
assert.equal(eng.state.settings.clueRounds, 2);
eng.handle(act('p0', 'start'), now);
assert.equal(eng.state.phase, 'clues');
function playClues() {
  let guard = 0;
  while (eng.state.phase === 'clues' && guard++ < 50) { const id = eng.speaker(); eng.handle(act(id, 'clue', { text: 'mot' + guard }), now); }
}
// manche 1 : tout le monde vote l'undercover
playClues();
assert.equal(eng.state.clues.length, 10);
assert.equal(eng.state.phase, 'vote');
let roles = eng.secret.roles;
const uc = Object.keys(roles).find((k) => roles[k] === 'undercover');
const mw = Object.keys(roles).find((k) => roles[k] === 'mrwhite');
for (const id of eng.state.order) eng.handle(act(id, 'vote', { target: id === uc ? mw : uc }), now);
assert.equal(eng.state.phase, 'vote', 'le vote ne se clôt pas tout seul');
eng.handle(act('p1', 'closeVote'), now);
assert.equal(eng.state.phase, 'vote', 'seul l hote clôt');
eng.handle(act('p0', 'closeVote'), now);
assert.equal(eng.state.phase, 'reveal');
assert.equal(eng.state.history[0].clues.length, 10);
const g = eng.state.outcome.gains;
assert.equal(g[uc], 0); assert.equal(g[mw], 3);
for (const id of Object.keys(roles)) if (roles[id] === 'civil') assert.equal(g[id], 2);
assert.equal(eng.state.players.length, 5);
// arrivée en cours de partie
eng.handle({ type: 'join', ...mk(5), nonce: 1 }, now);
assert.ok(!eng.state.order.includes('p5'));
eng.handle(act('p0', 'next'), now);
assert.equal(eng.state.round, 2); assert.ok(eng.state.order.includes('p5'));
assert.notEqual(eng.secret.roles[eng.state.order[0]], 'mrwhite');
// manche 2 : tout le monde vote Mr White, qui devine juste
playClues();
roles = eng.secret.roles;
const mw2 = Object.keys(roles).find((k) => roles[k] === 'mrwhite');
const other = eng.state.order.find((id) => id !== mw2);
for (const id of eng.state.order) eng.handle(act(id, 'vote', { target: id === mw2 ? other : mw2 }), now);
eng.handle(act('p0', 'closeVote'), now);
assert.equal(eng.state.phase, 'guess');
eng.handle(act(mw2, 'guess', { text: eng.secret.words.civil.toUpperCase() }), now);
assert.equal(eng.state.phase, 'reveal');
assert.equal(eng.state.outcome.gains[mw2], 3);
eng.handle(act('p0', 'next'), now);
// manche 3 : chrono expiré puis vote clos par l'hôte
now += 16000; eng.tick(now);
assert.equal(eng.state.clues[0].text, null);
playClues();
eng.handle(act(eng.state.order[0], 'vote', { target: eng.state.order[1] }), now);
eng.handle(act('p0', 'closeVote'), now);
assert.ok(['reveal', 'guess'].includes(eng.state.phase));
if (eng.state.phase === 'guess') { now += 61000; eng.tick(now); }
assert.equal(eng.state.phase, 'reveal');
eng.handle(act('p0', 'next'), now);
assert.equal(eng.state.phase, 'best');
// vote du mot de la partie : pas pour ses propres indices
const cands = eng.bestCandidates();
const own = cands.find((c) => c.id === 'p1');
assert.equal(eng.handle(act('p1', 'bestVote', { key: own.key }), now), true);
assert.ok(!eng.state.best.voted.p1, 'son propre indice est refusé');
const target = cands.find((c) => c.id === 'p2');
const scoreP2 = eng.state.scores.p2;
for (const id of ['p0', 'p1', 'p3']) eng.handle(act(id, 'bestVote', { key: target.key }), now);
eng.handle(act('p0', 'finish'), now);
assert.equal(eng.state.phase, 'end');
assert.equal(eng.state.scores.p2, scoreP2 + 3);
assert.equal(eng.state.best.result.winners[0].text, target.text);
assert.equal(eng.state.archive[0].bestWords[0].votes, 3);
console.log('scores', eng.state.scores);
eng.handle(act('p0', 'lobby'), now);
assert.equal(eng.state.phase, 'lobby');
// départ d'un joueur pendant son tour
eng.handle(act('p0', 'start'), now);
for (let i = 1; i < 6; i++) eng.handle(act('p' + i, 'ready', { ready: true }), now);
eng.handle(act('p0', 'start'), now);
assert.equal(eng.state.phase, 'clues');
const cur = eng.state.order[eng.state.turn] === 'p0' ? eng.state.order[1] : eng.state.order[0];
if (eng.state.order[eng.state.turn] === 'p0') eng.handle(act('p0', 'clue', { text: 'x' }), now);
const before = eng.state.order[eng.state.turn];
eng.handle(act(before, 'leave'), now);
assert.ok(!eng.state.order.includes(before));
playClues();
assert.equal(eng.state.phase, 'vote');
// faire rejouer pendant le vote, puis pause du chrono
eng.handle(act('p0', 'vote', { target: eng.state.order.find((id) => id !== 'p0') }), now);
const redoId = eng.state.order[1];
const cluesBefore = eng.state.clues.length;
eng.handle(act('p0', 'redo', { target: redoId }), now);
assert.equal(eng.state.phase, 'clues');
assert.equal(eng.speaker(), redoId);
assert.equal(eng.state.clues.length, cluesBefore - 1);
eng.handle(act('p0', 'pause', { paused: true }), now);
assert.equal(eng.handle(act(redoId, 'clue', { text: 'refait' }), now), true);
assert.equal(eng.state.phase, 'clues', 'pas d indice en pause');
now += 60000; eng.tick(now);
assert.equal(eng.state.phase, 'clues', 'le chrono est figé');
eng.handle(act('p0', 'pause', { paused: false }), now);
eng.handle(act(redoId, 'clue', { text: 'refait' }), now);
assert.equal(eng.state.phase, 'vote');
assert.equal(eng.state.clues.length, cluesBefore);
assert.deepEqual(eng.state.voted, {}, 'votes remis à zéro');
// annulation : retour au salon, rien dans l archive
const archived = eng.state.archive.length;
eng.handle(act('p0', 'cancel'), now);
assert.equal(eng.state.phase, 'lobby');
assert.equal(eng.state.archive.length, archived);
// les thèmes tournent sans se répéter
eng.handle(act('p0', 'settings', { settings: { categories: ['gaming', 'nature', 'bouffe'] } }), now);
const seenCats = [];
for (let i = 0; i < 9; i++) { eng.secret.catQueue = i ? eng.secret.catQueue : []; seenCats.push(eng.pickPair().category); }
for (let i = 0; i < 9; i += 3) assert.equal(new Set(seenCats.slice(i, i + 3)).size, 3, seenCats.join(','));
for (let i = 1; i < 9; i++) assert.notEqual(seenCats[i], seenCats[i - 1]);
assert.ok(G.guessMatches('Pain au Chocolats', 'Pain au chocolat'));
assert.ok(G.guessMatches('fondu', 'Fondue'));
assert.ok(!G.guessMatches('the', 'Café'));
console.log('OK');
