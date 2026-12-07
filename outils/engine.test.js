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
assert.ok(!Object.values(roles).includes('mrwhite'));
const uc = Object.keys(roles).find((k) => roles[k] === 'undercover');
const civ = Object.keys(roles).find((k) => roles[k] === 'civil');
for (const id of eng.state.order) eng.handle(act(id, 'vote', { target: id === uc ? civ : uc }), now);
assert.equal(eng.state.phase, 'vote', 'le vote ne se clôt pas tout seul');
eng.handle(act('p1', 'closeVote'), now);
assert.equal(eng.state.phase, 'vote', 'seul l hote clôt');
eng.handle(act('p0', 'closeVote'), now);
assert.equal(eng.state.phase, 'reveal');
assert.equal(eng.state.history[0].clues.length, 10);
const g = eng.state.outcome.gains;
assert.equal(g[uc], 0);
for (const id of Object.keys(roles)) if (roles[id] === 'civil') assert.equal(g[id], 2);
assert.equal(eng.state.players.length, 5);
// arrivée en cours de partie
eng.handle({ type: 'join', ...mk(5), nonce: 1 }, now);
assert.ok(!eng.state.order.includes('p5'));
eng.handle(act('p0', 'next'), now);
assert.equal(eng.state.round, 2); assert.ok(eng.state.order.includes('p5'));
// barème modifié en cours de partie
eng.handle(act('p1', 'points', { points: { impostorHidden: 9 } }), now);
assert.equal(G.pointsOf(eng.state.settings).impostorHidden, 3, 'seul l hote change le barème');
eng.handle(act('p0', 'points', { points: { impostorHidden: 5, civilFound: 99 } }), now);
assert.equal(G.pointsOf(eng.state.settings).civilFound, G.POINTS_MAX);
eng.handle(act('p0', 'points', { points: { civilFound: 2 } }), now);
assert.equal(G.pointsOf(eng.state.settings).impostorHidden, 5);
// manche 2 : personne ne trouve, l'undercover marque
playClues();
roles = eng.secret.roles;
const uc2 = Object.keys(roles).find((k) => roles[k] === 'undercover');
const civ2 = eng.state.order.filter((id) => roles[id] === 'civil');
for (const id of eng.state.order) eng.handle(act(id, 'vote', { target: id === civ2[0] ? civ2[1] : civ2[0] }), now);
eng.handle(act('p0', 'closeVote'), now);
assert.equal(eng.state.phase, 'reveal');
assert.equal(eng.state.outcome.gains[uc2], 5);
eng.handle(act('p0', 'next'), now);
// manche 3 : chrono expiré puis vote clos par l'hôte
now += 16000; eng.tick(now);
assert.equal(eng.state.clues[0].text, null);
playClues();
eng.handle(act(eng.state.order[0], 'vote', { target: eng.state.order[1] }), now);
eng.handle(act('p0', 'closeVote'), now);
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
eng.handle(act('p0', 'points', { points: { bestWordVote: 2 } }), now);
for (const id of ['p0', 'p1', 'p3']) eng.handle(act(id, 'bestVote', { key: target.key }), now);
eng.handle(act('p0', 'finish'), now);
assert.equal(eng.state.phase, 'end');
assert.equal(eng.state.scores.p2, scoreP2 + 6);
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
assert.equal(G.maxUndercovers(3), 1); assert.equal(G.maxUndercovers(5), 2); assert.equal(G.maxUndercovers(8), 3);
console.log('OK');
// mot de la manche, puis sans vote
{
  const e2 = new G.Engine(G.createRoom('WXYZ', mk(0)), WORD_CATEGORIES);
  for (let i = 1; i < 4; i++) { e2.handle({ type: 'join', ...mk(i), nonce: 1 }, now); e2.handle(act('p' + i, 'ready', { ready: true }), now); }
  e2.handle(act('p0', 'settings', { settings: { rounds: 3, bestWord: 'round', private: true } }), now);
  assert.equal(e2.state.settings.private, true);
  e2.handle(act('p0', 'start'), now);
  const play = () => { let g = 0; while (e2.state.phase === 'clues' && g++ < 50) e2.handle(act(e2.speaker(), 'clue', { text: 'w' + g }), now); };
  play();
  e2.handle(act('p0', 'closeVote'), now);
  e2.handle(act('p0', 'next'), now);
  assert.equal(e2.state.phase, 'best');
  assert.ok(e2.bestCandidates().every((c) => c.round === 1));
  const c = e2.bestCandidates().find((x) => x.id === 'p1');
  e2.handle(act('p2', 'bestVote', { key: c.key }), now);
  e2.handle(act('p0', 'finish'), now);
  assert.equal(e2.state.phase, 'clues');
  assert.equal(e2.state.round, 2);
  assert.equal(e2.state.history[0].best[0].id, 'p1');
  e2.handle(act('p0', 'settings', { settings: { bestWord: 'off' } }), now);
  play(); e2.handle(act('p0', 'closeVote'), now); e2.handle(act('p0', 'next'), now);
  play(); e2.handle(act('p0', 'closeVote'), now); e2.handle(act('p0', 'next'), now);
  assert.equal(e2.state.phase, 'end');
  assert.equal(e2.state.archive[0].bestWords.length, 1);
}
console.log('OK modes');
