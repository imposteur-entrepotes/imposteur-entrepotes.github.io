// Moteur de partie : tourne uniquement chez l'hôte, qui fait foi.
// Les autres navigateurs envoient des actions et affichent l'état publié.
// Une partie = plusieurs manches ; chaque manche a sa paire de mots, ses rôles, ses indices et un vote.
(function (root) {
  const MIN_PLAYERS = 3;
  const MAX_PLAYERS = 16;
  const CLUE_MAX = 40;
  const OFFLINE_AFTER = 30000;
  const GUESS_TIME = 60000;
  const POINTS = { civilFound: 2, impostorHidden: 3, mrWhiteGuess: 3, bestWordVote: 1 };
  const POINTS_MAX = 10;

  // Barème choisi par l'hôte ; les salles plus anciennes n'en ont pas.
  function pointsOf(settings) {
    return { ...POINTS, ...(settings && settings.points) };
  }
  const ROUND_CHOICES = [3, 5, 8, 10, 15];
  const MAX_ARCHIVE = 12;

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normalize(word) {
    return String(word || "").toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");
  }

  function distance(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return dp[a.length][b.length];
  }

  // Tolère un pluriel et, sur les mots longs, une faute de frappe.
  function guessMatches(guess, word) {
    const g = normalize(guess), w = normalize(word);
    if (!g) return false;
    if (g === w || g === w + "s" || g + "s" === w) return true;
    return w.length >= 6 && distance(g, w) <= 1;
  }

  function cleanText(text, max) {
    return String(text || "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  }

  // Assez de civils pour que la manche ait du sens : au moins 2, et plus nombreux que les imposteurs.
  function maxUndercovers(playerCount, mrWhite) {
    const mw = mrWhite ? 1 : 0;
    const fits = (u) => playerCount - u - mw >= 2 && playerCount - u - mw > u + mw;
    let u = mrWhite ? 0 : 1;
    while (fits(u + 1)) u++;
    return u;
  }

  function minUndercovers(settings) {
    return settings && settings.mrWhite ? 0 : 1;
  }

  const LEVELS = ["facile", "moyen", "difficile"];
  const VOTE_MODES = ["secret", "live"];
  const BEST_MODES = ["game", "round", "off"];

  // Les salles créées avant les niveaux de difficulté n'ont pas de réglage : tout est permis.
  function levelsOf(settings) {
    return settings && Array.isArray(settings.levels) ? settings.levels : LEVELS;
  }

  function pairsOf(cat, levels) {
    const list = [];
    for (const level of levels) (cat[level] || []).forEach((pair, i) => list.push({ key: cat.id + ":" + level + ":" + i, pair }));
    return list;
  }

  function setupProblem(state, words) {
    const n = state.players.length;
    const s = state.settings;
    if (n < MIN_PLAYERS) return `Il faut au moins ${MIN_PLAYERS} joueurs.`;
    const max = maxUndercovers(n, s.mrWhite);
    if (s.undercovers > max) return `Avec ${n} joueurs, ${max} undercover${max > 1 ? "s" : ""} maximum${s.mrWhite ? " en plus de Mr White" : ""}.`;
    if (!s.categories.length) return "Choisis au moins un thème.";
    if (!levelsOf(s).length) return "Choisis au moins un niveau de difficulté.";
    if (words && !words.some((c) => s.categories.includes(c.id) && pairsOf(c, levelsOf(s)).length)) return "Aucune paire de mots pour ces thèmes à ces niveaux.";
    const notReady = state.players.filter((p) => p.id !== state.hostId && !p.ready);
    if (notReady.length) return notReady.length === 1 ? `${notReady[0].name} n'est pas prêt.` : `${notReady.length} joueurs ne sont pas prêts.`;
    return null;
  }

  function createRoom(code, host) {
    return {
      state: {
        code,
        hostId: host.id,
        phase: "lobby",
        deal: 0,
        settings: { undercovers: 1, mrWhite: false, categories: ["gaming", "anime", "quotidien", "geo", "nature"], levels: ["facile", "moyen"], voteMode: "secret", bestWord: "game", private: false, clueTime: 30, clueRounds: 2, rounds: 5 },
        players: [{ id: host.id, name: host.name, avatar: host.avatar, ready: true, online: true }],
        scores: {},
        acks: {},
        round: 0,
        category: null,
        order: [],
        turn: 0,
        sub: 0,
        turnLeft: null,
        clues: [],
        voted: {},
        outcome: null,
        history: [],
        archive: [],
        notice: null
      },
      secret: { keys: { [host.id]: host.secret }, roles: {}, words: null, votes: {}, lastSeen: {}, deadline: null, usedPairs: [] }
    };
  }

  class Engine {
    constructor(room, words) {
      this.state = room.state;
      this.secret = room.secret;
      this.words = words;
    }

    snapshot() {
      return { state: this.state, secret: this.secret };
    }

    notify(text) {
      this.state.notice = { text, n: (this.state.notice ? this.state.notice.n : 0) + 1 };
    }

    player(id) {
      return this.state.players.find((p) => p.id === id);
    }

    inRound(id) {
      return this.state.order.includes(id);
    }

    // Retourne true si l'état public a changé.
    handle(action, now) {
      const st = this.state;
      const sec = this.secret;
      if (!action || typeof action.id !== "string" || typeof action.secret !== "string") return false;
      const known = sec.keys[action.id];
      if (known && known !== action.secret) return false;

      if (action.type === "hb") {
        if (!known) return false;
        sec.lastSeen[action.id] = now;
        const p = this.player(action.id);
        if (p && !p.online) { p.online = true; return true; }
        return false;
      }

      if (typeof action.nonce === "number" && (st.acks[action.id] || 0) >= action.nonce) return false;

      let changed = false;
      if (action.type === "join") changed = this.join(action, now);
      else if (known) {
        sec.lastSeen[action.id] = now;
        changed = this.apply(action, now);
      }
      if (typeof action.nonce === "number" && sec.keys[action.id]) {
        st.acks[action.id] = action.nonce;
        changed = true;
      }
      return changed;
    }

    join(action, now) {
      const st = this.state;
      const existing = this.player(action.id);
      const name = cleanText(action.name, 18) || "Anonyme";
      const avatar = root.Avatar ? root.Avatar.sanitize(action.avatar) : action.avatar;
      this.secret.lastSeen[action.id] = now;
      if (existing) {
        existing.name = name;
        existing.avatar = avatar;
        existing.online = true;
        return true;
      }
      if (st.players.length >= MAX_PLAYERS) return false;
      this.secret.keys[action.id] = action.secret;
      // En pleine partie, le nouveau venu joue à partir de la manche suivante.
      st.players.push({ id: action.id, name, avatar, ready: st.phase !== "lobby", online: true });
      if (st.phase !== "lobby") {
        st.scores[action.id] = st.scores[action.id] || 0;
        this.notify(`${name} rejoint la partie et jouera à la prochaine manche.`);
      }
      return true;
    }

    apply(action, now) {
      const st = this.state;
      const me = this.player(action.id);
      if (!me) return false;
      const isHost = action.id === st.hostId;

      switch (action.type) {
        case "profile":
          me.name = cleanText(action.name, 18) || me.name;
          if (root.Avatar) me.avatar = root.Avatar.sanitize(action.avatar);
          return true;
        case "ready":
          if (st.phase !== "lobby") return false;
          me.ready = !!action.ready;
          return true;
        case "leave":
          return this.removePlayer(action.id, now);
        case "settings":
          // En partie, les changements valent pour la suite : prochain tour, prochaine manche, prochain tirage.
          if (!isHost || !action.settings || typeof action.settings !== "object") return false;
          return this.updateSettings(action.settings);
        case "points":
          if (!isHost) return false;
          return this.updatePoints(action.points);
        case "kick":
          if (!isHost || action.target === st.hostId) return false;
          return this.removePlayer(action.target, now);
        case "start":
          if (!isHost || st.phase !== "lobby") return false;
          return this.start(now);
        case "clue":
          if (st.paused) return false;
          return this.submitClue(action, now);
        case "vote":
          if (st.paused) return false;
          return this.castVote(action);
        case "closeVote":
          if (!isHost || st.phase !== "vote" || st.paused) return false;
          this.resolveVote(now);
          return true;
        case "next":
          if (!isHost || st.phase !== "reveal" || st.paused) return false;
          return this.nextRound(now);
        case "finish":
          if (!isHost || st.phase === "lobby" || st.phase === "end") return false;
          if (st.phase === "best") this.resolveBest();
          else this.endGame();
          return true;
        case "skipTurn":
          if (!isHost || st.phase !== "clues" || st.paused) return false;
          return this.endTurn(now, null);
        case "pause":
          if (!isHost || st.phase === "lobby" || st.phase === "end") return false;
          return action.paused ? this.pause(now) : this.resume(now);
        case "redo":
          if (!isHost) return false;
          return this.redoClue(action.target, now);
        case "cancel":
          if (!isHost || st.phase === "lobby") return false;
          st.scores = {};
          st.history = [];
          this.backToLobby();
          this.notify("L'hôte a annulé la partie.");
          return true;
        case "guess":
          if (st.paused) return false;
          return this.submitGuess(action);
        case "reroll":
          if (!isHost || !["clues", "vote"].includes(st.phase)) return false;
          return this.rerollWords(now);
        case "bestVote":
          return this.castBestVote(action);
        case "lobby":
          if (!isHost || st.phase !== "end") return false;
          this.backToLobby();
          return true;
        default:
          return false;
      }
    }

    updateSettings(input) {
      const s = this.state.settings;
      const ids = this.words.map((c) => c.id);
      if (Array.isArray(input.categories)) s.categories = input.categories.filter((c) => ids.includes(c));
      if (typeof input.mrWhite === "boolean") s.mrWhite = input.mrWhite;
      if (Number.isInteger(input.undercovers)) s.undercovers = Math.min(6, input.undercovers);
      s.undercovers = Math.max(minUndercovers(s), s.undercovers);
      if ([0, 15, 20, 30, 45, 60, 90, 120].includes(input.clueTime)) s.clueTime = input.clueTime;
      if (Number.isInteger(input.clueRounds)) s.clueRounds = Math.max(1, Math.min(4, input.clueRounds));
      if (ROUND_CHOICES.includes(input.rounds)) s.rounds = input.rounds;
      if (Array.isArray(input.levels)) s.levels = LEVELS.filter((l) => input.levels.includes(l));
      if (VOTE_MODES.includes(input.voteMode)) s.voteMode = input.voteMode;
      if (BEST_MODES.includes(input.bestWord)) s.bestWord = input.bestWord;
      if (typeof input.private === "boolean") s.private = input.private;
      this.syncLiveVotes();
      return true;
    }

    // En vote « en direct », chacun voit qui vote pour qui au fil de l'eau.
    syncLiveVotes() {
      const st = this.state;
      st.liveVotes = st.settings.voteMode === "live" && st.phase === "vote" ? { ...this.secret.votes } : null;
    }

    resetVotes() {
      this.state.voted = {};
      this.secret.votes = {};
      this.syncLiveVotes();
    }

    // Modifiable en pleine partie : s'applique aux prochains décomptes.
    updatePoints(input) {
      if (!input || typeof input !== "object") return false;
      const pts = pointsOf(this.state.settings);
      for (const key of Object.keys(POINTS)) {
        if (Number.isInteger(input[key])) pts[key] = Math.max(0, Math.min(POINTS_MAX, input[key]));
      }
      this.state.settings.points = pts;
      return true;
    }

    removePlayer(id, now) {
      const st = this.state;
      const idx = st.players.findIndex((p) => p.id === id);
      if (idx < 0 || id === st.hostId) return false;
      const [gone] = st.players.splice(idx, 1);
      delete this.secret.keys[id];
      delete st.acks[id];
      this.notify(`${gone.name} a quitté la partie.`);
      if (st.phase === "best") {
        delete this.secret.bestVotes[id];
        delete st.best.voted[id];
        return true;
      }
      if (!this.inRound(id)) return true;
      const turnId = st.order[st.turn];
      st.order = st.order.filter((p) => p !== id);
      delete st.voted[id];
      delete this.secret.votes[id];
      for (const [voter, target] of Object.entries(this.secret.votes)) {
        if (target === id) { delete this.secret.votes[voter]; delete st.voted[voter]; }
      }
      this.syncLiveVotes();
      if (st.order.length < 2) { this.finishGame(); return true; }
      if (st.phase === "clues") {
        const replaying = st.replay && st.replay.id === id;
        if (replaying) st.replay = null;
        // Si c'est le joueur parti qui parlait, le suivant a glissé à l'index courant.
        if (turnId === undefined) st.turn = st.order.length;
        else if (turnId !== id) st.turn = st.order.indexOf(turnId);
        if (replaying || (turnId === id && !st.replay)) this.advance(now);
      } else if (st.phase === "guess" && st.guess && st.guess.id === id) {
        this.scoreRound();
      }
      return true;
    }

    // Les thèmes tournent : chacun sort une fois avant qu'un autre revienne, jamais deux fois de suite.
    // Tirer parmi toutes les paires favorisait les gros thèmes.
    pickPair() {
      const sec = this.secret;
      const levels = levelsOf(this.state.settings);
      let cats = this.words.filter((c) => this.state.settings.categories.includes(c.id) && pairsOf(c, levels).length);
      // Thèmes ou niveaux vidés en pleine partie : on pioche partout plutôt que de bloquer.
      if (!cats.length) cats = this.words.filter((c) => pairsOf(c, LEVELS).length);
      const pool = (c) => (pairsOf(c, levels).length ? pairsOf(c, levels) : pairsOf(c, LEVELS));
      sec.catQueue = (sec.catQueue || []).filter((id) => cats.some((c) => c.id === id));
      if (!sec.catQueue.length) {
        const queue = shuffle(cats.map((c) => c.id));
        if (queue.length > 1 && queue[0] === sec.lastCat) queue.push(queue.shift());
        sec.catQueue = queue;
      }
      const catId = sec.catQueue.shift();
      const cat = cats.find((c) => c.id === catId);
      sec.lastCat = cat.id;
      const entries = pool(cat);
      const keys = entries.map((e) => e.key);
      let fresh = keys.filter((k) => !sec.usedPairs.includes(k));
      if (!fresh.length) {
        sec.usedPairs = sec.usedPairs.filter((k) => !keys.includes(k));
        fresh = keys;
      }
      const key = fresh[Math.floor(Math.random() * fresh.length)];
      sec.usedPairs.push(key);
      const pair = entries.find((e) => e.key === key).pair;
      const flip = Math.random() < 0.5;
      return { civil: flip ? pair[1] : pair[0], undercover: flip ? pair[0] : pair[1], category: cat.label };
    }

    start(now) {
      const st = this.state;
      const problem = setupProblem(st, this.words);
      if (problem) { this.notify(problem); return true; }
      st.scores = {};
      st.players.forEach((p) => { st.scores[p.id] = 0; });
      st.history = [];
      st.startedAt = Date.now();
      st.round = 0;
      st.outcome = null;
      st.best = null;
      st.bestWords = [];
      this.startRound(now);
      return true;
    }

    startRound(now) {
      const st = this.state;
      const s = st.settings;
      // Si des joueurs sont partis, on réduit le nombre d'undercovers plutôt que de bloquer la partie.
      const ids = shuffle(st.players.map((p) => p.id));
      const mrWhite = !!s.mrWhite;
      const undercovers = Math.max(minUndercovers(s), Math.min(s.undercovers, maxUndercovers(ids.length, mrWhite)));
      const roles = {};
      ids.forEach((id, i) => { roles[id] = i < undercovers ? "undercover" : i === undercovers && mrWhite ? "mrwhite" : "civil"; });
      this.secret.roles = roles;
      this.secret.words = this.pickPair();
      this.secret.votes = {};
      st.deal++;
      st.round++;
      st.category = this.secret.words.category;
      st.clues = [];
      st.voted = {};
      st.liveVotes = null;
      st.outcome = null;
      st.replay = null;
      st.sub = 1;
      st.phase = "clues";
      // Mr White ne parle jamais en premier : il n'aurait aucun indice pour bluffer.
      const order = shuffle(ids);
      if (roles[order[0]] === "mrwhite" && order.length > 1) {
        const j = 1 + Math.floor(Math.random() * (order.length - 1));
        [order[0], order[j]] = [order[j], order[0]];
      }
      st.order = order;
      st.turn = 0;
      st.guess = null;
      this.armTurn(now);
    }

    // Personne ne connaît les mots : nouvelle paire, mêmes rôles, on reprend les indices de zéro.
    rerollWords(now) {
      const st = this.state;
      this.secret.words = this.pickPair();
      st.deal++;
      st.category = this.secret.words.category;
      st.clues = [];
      st.replay = null;
      st.sub = 1;
      st.turn = 0;
      st.phase = "clues";
      this.resetVotes();
      this.armTurn(now);
      if (st.paused) this.freeze(now);
      this.notify("L'hôte a changé les mots de la manche.");
      return true;
    }

    wordFor(id) {
      const role = this.secret.roles[id];
      if (!role || !this.secret.words || !this.inRound(id)) return null;
      if (role === "mrwhite") return { deal: this.state.deal, mrWhite: true };
      return { deal: this.state.deal, word: this.secret.words[role] };
    }

    armTurn(now) {
      const ms = this.state.settings.clueTime * 1000;
      this.secret.deadline = ms ? now + ms : null;
      this.state.turnLeft = ms || null;
    }

    speaker() {
      const st = this.state;
      return st.replay ? st.replay.id : st.order[st.turn];
    }

    submitClue(action, now) {
      const st = this.state;
      if (st.phase !== "clues" || this.speaker() !== action.id) return false;
      const text = cleanText(action.text, CLUE_MAX);
      if (!text) return false;
      return this.endTurn(now, text);
    }

    endTurn(now, text) {
      const st = this.state;
      if (st.replay) {
        // L'indice refait reprend sa place dans l'ordre de passage.
        st.clues.splice(st.replay.at, 0, { sub: st.replay.sub, id: st.replay.id, text });
        st.replay = null;
      } else {
        const id = st.order[st.turn];
        if (id && text !== undefined) st.clues.push({ sub: st.sub, id, text });
        st.turn++;
      }
      this.advance(now);
      return true;
    }

    advance(now) {
      const st = this.state;
      if (!st.replay && st.turn >= st.order.length) {
        if (st.sub < st.settings.clueRounds) {
          st.sub++;
          st.turn = 0;
        } else {
          st.phase = "vote";
          this.resetVotes();
          this.secret.deadline = null;
          st.turnLeft = null;
          return;
        }
      }
      this.armTurn(now);
      if (st.paused) this.freeze(now);
    }

    // Le joueur redonne son dernier indice ; depuis le vote, on y revient ensuite avec des votes remis à zéro.
    redoClue(id, now) {
      const st = this.state;
      if (!["clues", "vote"].includes(st.phase) || st.replay || !this.inRound(id)) return false;
      let at = -1;
      st.clues.forEach((c, i) => { if (c.id === id) at = i; });
      if (at < 0) return false;
      const [old] = st.clues.splice(at, 1);
      st.replay = { id, at, sub: old.sub };
      if (st.phase === "vote") {
        st.phase = "clues";
        st.turn = st.order.length;
        st.sub = st.settings.clueRounds;
        this.resetVotes();
      }
      this.armTurn(now);
      if (st.paused) this.freeze(now);
      const p = this.player(id);
      this.notify(`${p ? p.name : "Un joueur"} refait son indice.`);
      return true;
    }

    freeze(now) {
      const sec = this.secret;
      sec.pausedLeft = sec.deadline ? Math.max(0, sec.deadline - now) : null;
      sec.deadline = null;
      this.state.turnLeft = sec.pausedLeft;
    }

    pause(now) {
      if (this.state.paused) return false;
      this.state.paused = true;
      this.freeze(now);
      return true;
    }

    resume(now) {
      const st = this.state;
      const sec = this.secret;
      if (!st.paused) return false;
      st.paused = false;
      if (sec.pausedLeft != null) sec.deadline = now + sec.pausedLeft;
      sec.pausedLeft = null;
      return true;
    }

    castVote(action) {
      const st = this.state;
      if (st.phase !== "vote" || !this.inRound(action.id) || !this.inRound(action.target) || action.target === action.id) return false;
      this.secret.votes[action.id] = action.target;
      st.voted[action.id] = true;
      this.syncLiveVotes();
      return true;
    }

    resolveVote(now) {
      const st = this.state;
      const tally = {};
      for (const target of Object.values(this.secret.votes)) tally[target] = (tally[target] || 0) + 1;
      const top = Math.max(0, ...Object.values(tally));
      // Tous les ex æquo en tête sont considérés comme désignés par le groupe.
      const designated = top ? Object.keys(tally).filter((id) => tally[id] === top) : [];
      st.outcome = { votes: { ...this.secret.votes }, tally, designated, roles: null, gains: null, words: null };
      st.liveVotes = null;
      // Mr White tente toujours de deviner le mot des civils avant la révélation.
      const mw = st.order.find((id) => this.secret.roles[id] === "mrwhite");
      if (mw) {
        st.phase = "guess";
        st.guess = { id: mw, text: null, correct: null };
        this.secret.deadline = now + GUESS_TIME;
        st.turnLeft = GUESS_TIME;
        return;
      }
      this.scoreRound();
    }

    submitGuess(action) {
      const st = this.state;
      if (st.phase !== "guess" || !st.guess || st.guess.id !== action.id || st.guess.text !== null) return false;
      const text = cleanText(action.text, CLUE_MAX);
      st.guess.text = text || "(rien)";
      st.guess.correct = guessMatches(text, this.secret.words.civil);
      this.scoreRound();
      return true;
    }

    scoreRound() {
      const st = this.state;
      const roles = this.secret.roles;
      const out = st.outcome;
      const points = pointsOf(st.settings);
      const gains = {};
      for (const id of st.order) {
        let pts = 0;
        const role = roles[id];
        if (role === "civil") {
          const target = out.votes[id];
          if (target && roles[target] !== "civil") pts += points.civilFound;
        } else {
          if (!out.designated.includes(id)) pts += points.impostorHidden;
          if (role === "mrwhite" && st.guess && st.guess.correct) pts += points.mrWhiteGuess;
        }
        gains[id] = pts;
        st.scores[id] = (st.scores[id] || 0) + pts;
      }
      out.gains = gains;
      out.roles = { ...roles };
      out.words = { civil: this.secret.words.civil, undercover: this.secret.words.undercover };
      out.guess = st.guess ? { ...st.guess } : null;
      out.impostorsFound = st.order.filter((id) => roles[id] !== "civil").every((id) => out.designated.includes(id));
      const names = {};
      const avatars = {};
      st.order.forEach((id) => { const p = this.player(id); names[id] = p ? p.name : "?"; if (p) avatars[id] = p.avatar; });
      if (!st.history) st.history = [];
      st.history.push({
        round: st.round, category: st.category, words: out.words, roles: out.roles, votes: out.votes,
        designated: out.designated, gains, names, avatars, clues: st.clues.map((c) => ({ id: c.id, text: c.text })),
        guess: out.guess
      });
      st.phase = "reveal";
      this.secret.deadline = null;
      st.turnLeft = null;
    }

    nextRound(now) {
      const st = this.state;
      if (st.round >= st.settings.rounds || st.players.length < MIN_PLAYERS) this.endGame();
      else this.startRound(now);
      return true;
    }

    bestCandidates() {
      const list = [];
      (this.state.history || []).forEach((r, ri) => (r.clues || []).forEach((c, ci) => {
        if (c.text != null) list.push({ key: ri + "." + ci, id: c.id, text: c.text, round: r.round, ri });
      }));
      return list;
    }

    // Vote du meilleur indice, hors des siens, avant le classement : un pour la partie, ou un par manche.
    startBest(scope) {
      const st = this.state;
      const cands = this.bestCandidates();
      if (new Set(cands.map((c) => c.id)).size < 2 || st.players.length < 2) return false;
      st.best = { voted: {}, result: null, scope, need: scope === "round" ? new Set(cands.map((c) => c.ri)).size : 1 };
      st.phase = "best";
      st.paused = false;
      this.secret.bestVotes = {};
      this.secret.deadline = null;
      st.turnLeft = null;
      return true;
    }

    endGame() {
      const mode = this.state.settings.bestWord || "game";
      if (mode !== "off" && this.startBest(mode)) return;
      this.finishGame();
    }

    castBestVote(action) {
      const st = this.state;
      if (st.phase !== "best") return false;
      const cand = this.bestCandidates().find((c) => c.key === action.key);
      if (!cand || cand.id === action.id) return false;
      const slot = st.best.scope === "round" ? String(cand.ri) : "all";
      const mine = { ...this.secret.bestVotes[action.id], [slot]: cand.key };
      this.secret.bestVotes[action.id] = mine;
      st.best.voted[action.id] = Object.keys(mine).length;
      return true;
    }

    resolveBest() {
      const st = this.state;
      const scope = st.best ? st.best.scope : "game";
      const cands = this.bestCandidates();
      const tally = {};
      for (const picks of Object.values(this.secret.bestVotes || {})) {
        for (const key of typeof picks === "string" ? [picks] : Object.values(picks)) tally[key] = (tally[key] || 0) + 1;
      }
      const gains = {};
      const per = pointsOf(st.settings).bestWordVote;
      for (const c of cands) if (tally[c.key]) gains[c.id] = (gains[c.id] || 0) + tally[c.key] * per;
      for (const [id, pts] of Object.entries(gains)) st.scores[id] = (st.scores[id] || 0) + pts;
      const groups = scope === "round" ? [...new Set(cands.map((c) => c.ri))].map((ri) => cands.filter((c) => c.ri === ri)) : [cands];
      const winners = [];
      for (const group of groups) {
        const top = Math.max(0, ...group.map((c) => tally[c.key] || 0));
        if (!top) continue;
        const won = group.filter((c) => tally[c.key] === top).map((c) => ({ id: c.id, text: c.text, round: c.round, votes: top, scope }));
        if (scope === "round") st.history[group[0].ri].best = won;
        winners.push(...won);
      }
      st.bestWords = winners;
      st.best = { voted: st.best ? st.best.voted : {}, need: st.best ? st.best.need : 1, result: { tally, gains, winners }, scope };
      this.finishGame();
    }

    finishGame() {
      const st = this.state;
      st.paused = false;
      if (st.history && st.history.length) {
        const names = {};
        st.history.forEach((r) => Object.assign(names, r.names));
        st.players.forEach((p) => { names[p.id] = p.name; });
        if (!st.archive) st.archive = [];
        st.archive.unshift({ id: st.code + "-" + (st.startedAt || Date.now()), startedAt: st.startedAt || null, endedAt: Date.now(), scores: { ...st.scores }, names, rounds: st.history, bestWords: st.bestWords || [] });
        st.archive = st.archive.slice(0, MAX_ARCHIVE);
      }
      st.phase = "end";
      this.secret.deadline = null;
      st.turnLeft = null;
    }

    backToLobby() {
      const st = this.state;
      st.phase = "lobby";
      st.paused = false;
      st.replay = null;
      st.best = null;
      st.players.forEach((p) => { p.ready = p.id === st.hostId; });
      st.round = 0;
      st.order = [];
      st.clues = [];
      st.voted = {};
      st.outcome = null;
      st.turnLeft = null;
      this.secret.roles = {};
      this.secret.words = null;
      this.secret.deadline = null;
    }

    // Appelé régulièrement par l'hôte : chronos et joueurs déconnectés.
    tick(now) {
      const st = this.state;
      let changed = false;
      for (const p of st.players) {
        if (p.id === st.hostId) continue;
        const online = now - (this.secret.lastSeen[p.id] || 0) < OFFLINE_AFTER;
        if (p.online !== online) { p.online = online; changed = true; }
      }
      const dl = this.secret.deadline;
      if (dl && now >= dl) {
        if (st.phase === "clues") this.endTurn(now, null);
        else if (st.phase === "guess") this.submitGuess({ id: st.guess.id, text: "" });
        changed = true;
      }
      if (this.secret.deadline) st.turnLeft = Math.max(0, this.secret.deadline - now);
      return changed;
    }
  }

  const api = { Engine, createRoom, setupProblem, maxUndercovers, minUndercovers, guessMatches, GUESS_TIME, levelsOf, pairsOf, LEVELS, BEST_MODES, POINTS, POINTS_MAX, pointsOf, ROUND_CHOICES, MIN_PLAYERS, MAX_PLAYERS, CLUE_MAX };
  if (typeof module !== "undefined") module.exports = api;
  root.Game = api;
})(typeof window !== "undefined" ? window : globalThis);
