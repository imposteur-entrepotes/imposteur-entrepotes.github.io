(function () {
  const $app = document.getElementById("app");
  const $sheet = document.getElementById("sheet-root");
  const $toast = document.getElementById("toast");
  const CATS = window.WORD_CATEGORIES;
  const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const LEVELS = window.WORD_LEVELS;
  const CLUE_TIMES = [15, 20, 30, 45, 60, 90, 120, 0];
  const ROLE_LABEL = { civil: "Civil", undercover: "Undercover", mrwhite: "Mr White" };

  // ---------- Stockage local ----------
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* navigation privée */ } },
    del(key) { try { localStorage.removeItem(key); } catch (e) { /* idem */ } }
  };
  const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => (b % 36).toString(36)).join("");

  // ?seat=2 donne une identité distincte, pour jouer à plusieurs depuis un même navigateur.
  const seat = new URLSearchParams(location.search).get("seat");
  const meKey = "ucv:me" + (seat ? ":" + seat.replace(/[^a-z0-9]/gi, "").slice(0, 8) : "");
  const me = store.get(meKey) || { id: rand(10), secret: rand(24), name: "", avatar: Avatar.random() };
  const HIST_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  if (!me.histCode) me.histCode = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => HIST_LETTERS[b % HIST_LETTERS.length]).join("");
  const saveMe = () => store.set(meKey, me);
  saveMe();

  // ---------- Préférences : thème et volume ----------
  const PREFS_KEY = "ucv:prefs";
  const prefs = { theme: null, volume: 60, ...(store.get(PREFS_KEY) || {}) };
  // Anciennes préférences : un simple interrupteur du son.
  if (prefs.sound === false && prefs.volume === 60) prefs.volume = 0;
  delete prefs.sound;
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() { return prefs.theme ? prefs.theme === "dark" : darkQuery.matches; }
  function applyTheme() {
    const dark = isDark();
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#18171C" : "#F3EEE4";
  }
  applyTheme();
  darkQuery.addEventListener("change", () => { if (!prefs.theme) { applyTheme(); render(); } });

  // Les navigateurs ne jouent un son qu'après un premier geste de l'utilisateur.
  let audio = null;
  document.addEventListener("pointerdown", () => {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
    if (audio.state === "suspended") audio.resume();
  }, { capture: true });
  const SOUNDS = {
    round: [[523, 0.16], [659, 0.16], [784, 0.32]],
    word: [[988, 0.08], [1319, 0.16]],
    dead: [[392, 0.18], [330, 0.18], [247, 0.45]],
    drum: [[110, 0.12], [110, 0.12], [123, 0.12], [110, 0.12], [131, 0.12], [110, 0.12], [147, 0.12], [165, 0.3]],
    turn: [[784, 0.1], [784, 0.1], [1047, 0.25]]
  };
  function play(name) {
    if (!prefs.volume || !audio || audio.state !== "running") return;
    const peak = 0.4 * prefs.volume / 100;
    let t = audio.currentTime;
    for (const [freq, dur] of SOUNDS[name]) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
      t += dur * 0.7;
    }
  }

  // ---------- Utilitaires d'affichage ----------
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const avatar = (a, cls = "", dead = false) => `<div class="av ${cls}${dead ? " dead" : ""}">${Avatar.svg(a, dead)}</div>`;
  let toastTimer;
  function toast(text) {
    $toast.textContent = text;
    $toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $toast.classList.remove("show"), 3200);
  }

  // ---------- Session de salle ----------
  let room = null; // { code, broker, client, state, isHost, engine, word, closed }
  let nonce = Date.now();
  let pending = [];
  let lastNotice = 0;
  let ui = { voteConfirm: false, finishConfirm: false, revealWord: false, seenDeal: 0, seenReveal: 0, catSearch: "", suspense: null, seenTurn: "", histSearch: "", histOther: null };
  const SUSPENSE_MS = 2800;

  function parseHash() {
    const m = location.hash.replace("#", "").toUpperCase().match(/^([A-Z]{4})(?:\.(\d))?$/);
    return m ? { code: m[1], broker: m[2] != null ? Number(m[2]) : null } : null;
  }

  function shareUrl() {
    const suffix = room.broker ? "." + room.broker : "";
    // Quand le jeu tourne dans une iframe d'hébergeur, l'adresse publique est celle de la page parente.
    const base = window.UCV_PUBLIC_URL || location.origin + location.pathname + location.search;
    return base + "#" + room.code + suffix;
  }

  function hostKey(code) { return "ucv:host:" + code; }

  function send(type, extra = {}) {
    if (!room) return;
    const action = { type, id: me.id, secret: me.secret, nonce: ++nonce, ...extra };
    if (room.isHost) {
      if (room.engine.handle(action, Date.now())) publishState();
      render();
      return;
    }
    pending.push(action);
    publish(action);
  }

  function publish(action) {
    if (room && room.client) room.client.publish(Net.topic(room.code, "act"), JSON.stringify(action), { qos: 1 });
  }

  function flushPending() {
    if (!room || room.isHost || !room.state) return;
    const st = room.state;
    if (st.order && st.order.includes(me.id) && (!room.word || room.word.deal !== st.deal)) {
      publish({ type: "sync", id: me.id, secret: me.secret });
    }
    const ack = (room.state.acks && room.state.acks[me.id]) || 0;
    pending = pending.filter((a) => a.nonce > ack);
    pending.forEach(publish);
  }

  function heartbeat() {
    if (room && !room.isHost && room.client) publish({ type: "hb", id: me.id, secret: me.secret });
  }

  function publishState() {
    const r = room;
    if (!r || !r.isHost) return;
    r.state = r.engine.state;
    r.client.publish(Net.topic(r.code, "state"), JSON.stringify(r.state), { qos: 1, retain: true });
    // Chaque joueur reçoit son mot sur un canal que lui seul connaît (son secret).
    for (const p of r.state.players) {
      const w = r.engine.wordFor(p.id);
      const key = r.engine.secret.keys[p.id];
      if (!w || !key) continue;
      const stamp = w.deal + ":" + key;
      if (r.sentWords[p.id] === stamp) continue;
      r.sentWords[p.id] = stamp;
      if (p.id === me.id) r.word = w;
      else r.client.publish(Net.topic(r.code, "w", key), JSON.stringify(w), { qos: 1, retain: true });
    }
    store.set(hostKey(r.code), { snapshot: r.engine.snapshot(), broker: r.broker, savedAt: Date.now() });
    announce(false);
    onState();
  }

  // ---------- Salles visibles depuis l'accueil ----------
  // L'hôte d'une salle publique publie un résumé retenu ; il répond aussi aux « ping » des visiteurs,
  // pour les brokers qui ne gardent pas les messages retenus.
  const ROOMS = "_salles";
  const ANNOUNCE_EVERY = 20000;
  function announce(force) {
    const r = room;
    if (!r || !r.isHost || !r.client) return;
    const st = r.state;
    const t = Net.topic(ROOMS, st.code);
    if (st.settings.private) {
      if (r.announced) { r.client.publish(t, "", { qos: 1, retain: true }); r.announced = null; }
      return;
    }
    const host = st.players.find((p) => p.id === st.hostId);
    const summary = { code: st.code, broker: r.broker, host: host ? host.name : "", avatar: host ? host.avatar : null, players: st.players.length, phase: st.phase, round: st.round, rounds: st.settings.rounds };
    const key = JSON.stringify(summary);
    if (!force && r.announced && r.announced.key === key && Date.now() - r.announced.at < ANNOUNCE_EVERY) return;
    r.announced = { key, at: Date.now() };
    r.client.publish(t, JSON.stringify({ ...summary, at: Date.now() }), { qos: 1, retain: true });
  }

  function rememberRoom(code, broker) {
    store.set(LAST_KEY, { code, broker, at: Date.now() });
  }
  const LAST_KEY = "ucv:last";
  function lastRoom() {
    const last = store.get(LAST_KEY);
    return last && last.code && Date.now() - last.at < 24 * 3600 * 1000 ? last : null;
  }

  function onState() {
    const st = room.state;
    if (st && st.archive) rememberGames(st.archive);
    if (st && st.notice && st.notice.n > lastNotice) {
      if (lastNotice) toast(st.notice.text);
      lastNotice = st.notice.n;
    }
    if (st && st.turnLeft != null && !st.paused) room.deadline = Date.now() + st.turnLeft;
    else if (room) room.deadline = null;
    // Un peu de suspense entre la clôture du vote et la révélation.
    if (st && (room.prevPhase === "vote" || room.prevPhase === "guess") && st.phase === "reveal") {
      ui.suspense = { deal: st.deal, until: Date.now() + SUSPENSE_MS };
      play("drum");
      setTimeout(render, SUSPENSE_MS + 50);
    }
    if (st) room.prevPhase = st.phase;
    render();
    if ($sheet.querySelector("[data-hostpanel]")) {
      if (room.isHost && st.phase !== "lobby" && st.phase !== "end") openHostPanel();
      else closeSheet();
    }
  }

  function attachClient(client) {
    client.on("message", (topic, payload) => {
      if (!room) return;
      const text = payload.toString();
      if (topic === Net.topic(ROOMS, "ping")) { announce(true); return; }
      if (topic === Net.topic(room.code, "act")) {
        if (!room.isHost) return;
        let action;
        try { action = JSON.parse(text); } catch (e) { return; }
        if (!action || typeof action !== "object") return;
        // Un joueur qui (re)vient doit recevoir l'état et son mot, même si le broker ne garde rien.
        const resync = action.type === "sync" || action.type === "join";
        if (resync && typeof action.id === "string" && room.engine.secret.keys[action.id] === action.secret) delete room.sentWords[action.id];
        if (action.type === "sync") { publishState(); return; }
        if (room.engine.handle(action, Date.now()) || resync) publishState();
        return;
      }
      if (topic === Net.topic(room.code, "state")) {
        if (room.isHost) return;
        if (!text) { room.closed = true; render(); return; }
        try { room.state = JSON.parse(text); } catch (e) { return; }
        if (room.state.closed) { room.closed = true; render(); return; }
        flushPending();
        onState();
        return;
      }
      if (topic === Net.topic(room.code, "w", me.secret)) {
        try { room.word = JSON.parse(text); } catch (e) { return; }
        render();
      }
    });
    client.on("connect", () => {
      if (!room) return;
      room.online = true;
      if (!room.isHost) publish({ type: "sync", id: me.id, secret: me.secret });
      flushPending();
      render();
    });
    client.on("offline", () => { if (room) { room.online = false; render(); } });
  }

  async function createRoom() {
    if (!me.name) { openProfile(createRoom); return; }
    renderLoading("Création de la salle");
    try {
      const { client, broker } = await Net.connectAny(null);
      let code;
      for (let i = 0; i < 6; i++) {
        code = Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join("");
        if (!(await Net.peekState(client, code, 900))) break;
      }
      startHosting(client, broker, Game.createRoom(code, me));
    } catch (e) {
      room = null;
      render();
      toast(e.message);
    }
  }

  function startHosting(client, broker, snapshot) {
    const engine = new Game.Engine(snapshot, CATS);
    room = { code: engine.state.code, broker, client, isHost: true, engine, state: engine.state, word: null, sentWords: {}, online: true };
    history.replaceState(null, "", "#" + room.code + (broker ? "." + broker : ""));
    attachClient(client);
    client.subscribe([Net.topic(room.code, "act"), Net.topic(ROOMS, "ping")], { qos: 1 });
    rememberRoom(room.code, broker);
    publishState();
  }

  async function joinRoom(code, broker) {
    if (!me.name) { openProfile(() => joinRoom(code, broker)); return; }
    code = code.toUpperCase();
    const saved = store.get(hostKey(code));
    if (saved && saved.snapshot.state.hostId === me.id) {
      renderLoading("Reprise de ta salle");
      try {
        const { client, broker: b } = await Net.connectAny(saved.broker);
        startHosting(client, b, saved.snapshot);
        room.engine.handle({ type: "profile", id: me.id, secret: me.secret, name: me.name, avatar: me.avatar }, Date.now());
        publishState();
      } catch (e) { room = null; render(); toast(e.message); }
      return;
    }
    renderLoading("Connexion à la salle " + code);
    const found = await Net.findRoom(code, broker);
    if (!found || found.state.closed) {
      room = null;
      history.replaceState(null, "", location.pathname + location.search);
      render();
      toast(found ? "Cette salle a été fermée." : `Aucune salle ${code} trouvée. Vérifie le code.`);
      return;
    }
    room = { code, broker: found.broker, client: found.client, isHost: false, state: found.state, word: null, online: true, prevPhase: found.state.phase };
    rememberRoom(code, found.broker);
    history.replaceState(null, "", "#" + code + (found.broker ? "." + found.broker : ""));
    lastNotice = found.state.notice ? found.state.notice.n : 0;
    attachClient(found.client);
    found.client.subscribe([Net.topic(code, "state"), Net.topic(code, "w", me.secret)], { qos: 1 }, () => {
      send("join", { name: me.name, avatar: me.avatar });
    });
    onState();
  }

  function leaveRoom() {
    if (!room) return;
    if (room.isHost) {
      room.client.publish(Net.topic(room.code, "state"), JSON.stringify({ closed: true, code: room.code }), { qos: 1, retain: true });
      room.client.publish(Net.topic(ROOMS, room.code), "", { qos: 1, retain: true });
      store.del(hostKey(room.code));
    } else {
      send("leave");
    }
    store.del(LAST_KEY);
    const client = room.client;
    setTimeout(() => client.end(), 600);
    room = null;
    pending = [];
    history.replaceState(null, "", location.pathname + location.search);
    render();
  }

  // Retour à l'accueil sans quitter la salle : on peut y revenir depuis l'accueil.
  function goHome() {
    if (room && room.client) { const client = room.client; setTimeout(() => client.end(), 300); }
    room = null;
    pending = [];
    closeSheet();
    history.replaceState(null, "", location.pathname + location.search);
    render();
  }

  setInterval(flushPending, 2500);
  setInterval(heartbeat, 10000);
  setInterval(() => {
    if (room && room.isHost && room.engine.tick(Date.now())) publishState();
  }, 400);
  // Republier régulièrement garde le chrono et la présence à jour chez tout le monde.
  setInterval(() => { if (room && room.isHost) publishState(); }, 15000);

  // ---------- Rendu ----------
  function renderLoading(text) {
    $app.innerHTML = `<p class="loading"><span>${esc(text)}</span><span class="dots"></span></p>`;
  }

  function preserveInputs(fn) {
    const active = document.activeElement;
    const activeId = active && active.id;
    const values = {};
    $app.querySelectorAll("input[id]").forEach((el) => { values[el.id] = el.value; });
    const sel = active && active.selectionStart != null ? [active.selectionStart, active.selectionEnd] : null;
    fn();
    for (const [id, v] of Object.entries(values)) {
      const el = document.getElementById(id);
      if (el && !el.dataset.fresh) el.value = v;
    }
    if (activeId) {
      const el = document.getElementById(activeId);
      if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* type sans sélection */ } }
    }
  }

  function masthead(withLogo) {
    return `<header class="masthead">
      ${withLogo ? `<span class="logo-sm">Impos<span>tueur</span></span>` : "<span></span>"}
      <div class="row toggles">
        <label class="toggle"><input type="checkbox" data-pref="theme" ${isDark() ? "checked" : ""}><span>Sombre</span></label>
        <button class="btn small sound-btn" data-act="sound" aria-label="Régler le volume">${prefs.volume ? `Son ${prefs.volume} %` : "Muet"}</button>
      </div>
    </header>`;
  }

  function inSuspense() {
    const st = room && room.state;
    return !!(st && st.phase === "reveal" && ui.suspense && ui.suspense.deal === st.deal && Date.now() < ui.suspense.until);
  }

  function render() {
    preserveInputs(() => {
      if (!room) $app.innerHTML = masthead(false) + homeView();
      else if (room.closed) $app.innerHTML = masthead(true) + closedView();
      else $app.innerHTML = masthead(true) + roomView();
    });
    updateTimer();
    maybeShowSecret();
    maybeRingTurn();
    if (room && room.state && room.state.phase === "reveal" && !inSuspense() && ui.seenReveal !== room.state.deal) {
      ui.seenReveal = room.state.deal;
      if (room.state.outcome.designated.length) play("dead");
    }
  }

  function homeView() {
    const hash = parseHash();
    return `
      <h1 class="logo">Impos<span>tueur</span></h1>
      <p class="tagline">Le jeu du mot secret, entre potes, chacun sur son téléphone.</p>
      <div class="card profile-card">
        ${avatar(me.avatar, "md")}
        <div class="grow">
          <div class="name">${me.name ? esc(me.name) : "Pas encore de pseudo"}</div>
          <button class="link muted" data-act="profile">${me.name ? "Modifier mon avatar" : "Créer mon avatar"}</button>
        </div>
      </div>
      ${lastRoom() ? `<button class="btn dark block mb" data-act="lastroom">Revenir dans la salle ${esc(lastRoom().code)}</button>` : ""}
      <button class="btn primary block" data-act="create">Créer une salle</button>
      <div class="divider">ou rejoindre une salle</div>
      <form class="row" data-form="join">
        <input id="join-code" class="field code grow" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" value="${hash ? hash.code : ""}" aria-label="Code de la salle">
        <button class="btn dark" type="submit">Rejoindre</button>
      </form>
      <div class="row mt home-links">
        <button class="btn grow" data-act="history">Historique${localArchive().length ? ` (${localArchive().length})` : ""}</button>
        <button class="btn grow" data-act="rooms">Salles en cours</button>
      </div>
      <div class="card flat mt">
        <details>
          <summary>Comment on joue</summary>
          <div class="rules">
            <p>Tout le monde reçoit le même mot secret, sauf les <strong>undercovers</strong> qui ont un mot proche. Personne ne sait dans quel camp il est.</p>
            <p>Chacun son tour, donne un indice sur ton mot. Pas trop précis, sinon les imposteurs devinent ; pas trop vague, sinon on te soupçonne.</p>
            <p>Après les indices, tout le monde vote. Pas de chrono : c'est l'hôte qui clôt le vote. Ensuite, on révèle les rôles et on passe à une nouvelle paire de mots : personne n'est éliminé.</p>
            <p>En option, un <strong>Mr White</strong> n'a aucun mot : il écoute, bluffe, puis tente de deviner le mot des civils après le vote.</p>
            <p><strong>Les points</strong>, par défaut : un civil qui vote pour un imposteur marque 2 points. Un imposteur que le groupe ne désigne pas marque 3 points. Mr White marque 3 points de plus s'il devine le mot. L'hôte peut changer ce barème.</p>
            <p>À la fin, chacun vote pour le meilleur indice de la partie (ou un par manche), hors des siens : chaque vote reçu rapporte des points à son auteur. Puis le classement final tombe.</p>
          </div>
        </details>
      </div>`;
  }

  function closedView() {
    return `
      <h1 class="logo">Impos<span>tueur</span></h1>
      <div class="card"><h2>Salle fermée</h2><p class="sub">L'hôte a fermé la salle ${esc(room.code)}.</p>
      <button class="btn block" data-act="home">Retour à l'accueil</button></div>`;
  }

  function roomView() {
    const st = room.state;
    const mine = st.players.find((p) => p.id === me.id);
    const offline = room.online ? "" : `<div class="banner">Connexion perdue, on se reconnecte<span class="dots"></span></div>`;
    if (mine) room.wasIn = true;
    if (!mine && room.wasIn && st.phase === "lobby") {
      return `${offline}<div class="card"><h2>Tu as été retiré de la salle</h2><p class="sub">L'hôte t'a sorti de la salle ${esc(room.code)}.</p>
        <div class="stack"><button class="btn dark block" data-act="rejoin">Revenir dans la salle</button><button class="btn block" data-act="leave">Quitter</button></div></div>`;
    }
    if (!mine) {
      const why = st.phase === "lobby"
        ? `<h2>On t'attend</h2><p class="sub">Connexion à la salle ${esc(room.code)} en cours.</p>`
        : `<h2>Partie en cours</h2><p class="sub">Connexion à la salle ${esc(room.code)}. Tu joueras dès la prochaine manche.</p>`;
      return `${offline}<div class="card">${why}<button class="btn block" data-act="leave">Quitter</button></div>`;
    }
    const view = inSuspense() ? suspenseView : { lobby: lobbyView, clues: cluesView, vote: voteView, guess: guessView, reveal: revealView, best: bestView, end: endView }[st.phase];
    const paused = st.paused && st.phase !== "lobby" && st.phase !== "end"
      ? `<div class="banner dark pause-banner"><strong>Partie en pause</strong>${room.isHost ? `<button class="btn small" data-act="resume">Reprendre</button>` : `<span>L'hôte relance quand tout le monde est prêt.</span>`}</div>` : "";
    return offline + paused + (view ? view(st, mine) : "");
  }

  // ----- Salon -----
  function lobbyView(st, mine) {
    const host = room.isHost;
    const players = st.players.map((p) => `
      <li>
        ${avatar(p.avatar)}
        <div class="grow">
          <div class="pname">${esc(p.name)}${p.id === me.id ? " <span class='small'>(toi)</span>" : ""}</div>
          <div class="row wrap" style="gap:6px;margin-top:3px">
            ${p.id === st.hostId ? `<span class="tag host">Hôte</span>` : p.ready ? `<span class="tag ready">Prêt</span>` : `<span class="tag">Pas prêt</span>`}
            ${p.online ? "" : `<span class="tag off">Hors ligne</span>`}
          </div>
        </div>
        ${host && p.id !== me.id ? `<button class="icon-btn" data-kick="${esc(p.id)}" aria-label="Retirer ${esc(p.name)}">✕</button>` : ""}
      </li>`).join("");

    const problem = Game.setupProblem(st, CATS);
    const dock = host
      ? `<button class="btn primary block" data-act="start" ${problem ? "disabled" : ""}>Lancer la partie</button>
         <div class="hint">${problem ? esc(problem) : "Tout le monde est prêt."}</div>`
      : `<button class="btn block ${mine.ready ? "ok" : "dark"}" data-act="ready">${mine.ready ? "Prêt, on attend l'hôte" : "Je suis prêt"}</button>
         <div class="hint">${mine.ready ? "Touche à nouveau pour annuler." : "Prends le temps de régler ton avatar."}</div>`;

    return `
      <div class="card room-code">
        <div>
          <h3>Code de la salle</h3>
          <div class="code">${esc(st.code)}</div>
        </div>
        <button class="btn small" data-act="share">Inviter</button>
      </div>
      <div class="card">
        <h3>${st.players.length} joueur${st.players.length > 1 ? "s" : ""}</h3>
        <ul class="players">${players}</ul>
        <div class="row wrap mt" style="justify-content:space-between">
          <button class="link" data-act="profile">Modifier mon avatar</button>
          <button class="link" data-act="history">Historique</button>
          <button class="link muted" data-act="leave">${host ? "Fermer la salle" : "Quitter"}</button>
        </div>
      </div>
      ${settingsView(st, host)}
      <div class="dock"><div class="dock-inner">${dock}</div></div>`;
  }

  function settingsView(st, host) {
    return `
      <div class="card">
        <h3>Réglages${host ? "" : " de l'hôte"}</h3>
        ${settingBlocks(st, host, "lobby")}
        <div class="setting">
          <div class="setting-head"><div><strong>Barème</strong><div class="small">Modifiable aussi en pleine partie, depuis le menu de l'hôte.</div></div></div>
          ${pointsEditor(st, host)}
        </div>
      </div>`;
  }

  function pairCount(c, levels) {
    return levels.reduce((n, l) => n + (c[l] || []).length, 0);
  }

  function catsMarkup(st, host) {
    const s = st.settings;
    const levels = Game.levelsOf(s);
    const q = fold(ui.catSearch.trim());
    const dis = host ? "" : "disabled";
    return CATS.map((c) => `<button class="chip" data-cat="${c.id}" data-label="${esc(fold(c.label))}" aria-pressed="${s.categories.includes(c.id)}" ${dis} ${q && !fold(c.label).includes(q) ? "hidden" : ""}>${esc(c.label)}<span class="count">${pairCount(c, levels)}</span></button>`).join("");
  }

  // Les mêmes réglages servent au salon et au menu de l'hôte en pleine partie.
  function settingBlocks(st, host, where) {
    const s = st.settings;
    const dis = host ? "" : "disabled";
    const inGame = where === "panel";
    const maxU = Game.maxUndercovers(Math.max(st.players.length, Game.MIN_PLAYERS), s.mrWhite);
    const minU = Game.minUndercovers(s);
    const levels = Game.levelsOf(s);
    const voteMode = s.voteMode || "secret";
    const times = CLUE_TIMES.map((t) => `<button class="chip" data-time="${t}" aria-pressed="${s.clueTime === t}" ${dis}>${t === 0 ? "Illimité" : t >= 60 && t % 60 === 0 ? t / 60 + " min" : t + " s"}</button>`).join("");
    const passes = [1, 2, 3, 4].map((n) => `<button class="chip" data-passes="${n}" aria-pressed="${s.clueRounds === n}" ${dis}>${n}</button>`).join("");
    const manches = Game.ROUND_CHOICES.map((n) => `<button class="chip" data-manches="${n}" aria-pressed="${s.rounds === n}" ${dis || (inGame && n < st.round ? "disabled" : "")}>${n}</button>`).join("");
    const lv = LEVELS.map((l) => `<button class="chip" data-level="${l.id}" aria-pressed="${levels.includes(l.id)}" ${dis}>${l.label}</button>`).join("");
    const modes = [["secret", "Anonyme"], ["live", "En direct"]].map(([id, label]) => `<button class="chip" data-votemode="${id}" aria-pressed="${voteMode === id}" ${dis}>${label}</button>`).join("");
    const bestMode = s.bestWord || "game";
    const bests = [["game", "Par partie"], ["round", "Par manche"], ["off", "Désactivé"]].map(([id, label]) => `<button class="chip" data-bestmode="${id}" aria-pressed="${bestMode === id}" ${dis}>${label}</button>`).join("");
    const allOn = s.categories.length === CATS.length;
    const total = CATS.filter((c) => s.categories.includes(c.id)).reduce((n, c) => n + pairCount(c, levels), 0);
    return `
        <div class="setting">
          <div class="setting-head only">
            <div><strong>Undercovers</strong><div class="small">Ils ont un mot proche du tien.${inGame ? " Compte à la prochaine manche." : ""}</div></div>
            ${host ? `<div class="stepper"><button data-under="-1" ${s.undercovers <= minU ? "disabled" : ""} aria-label="Un de moins">−</button><span>${s.undercovers}</span><button data-under="1" ${s.undercovers >= maxU ? "disabled" : ""} aria-label="Un de plus">+</button></div>` : `<strong>${s.undercovers}</strong>`}
          </div>
        </div>
        <div class="setting">
          <div class="setting-head"><div><strong>Mr White</strong><div class="small">${s.mrWhite ? "Un joueur n'a aucun mot. Après le vote, il tente de deviner celui des civils." : "Pas de Mr White."}${inGame ? " Compte à la prochaine manche." : ""}</div></div></div>
          <div class="chips"><button class="chip" data-mrwhite="0" aria-pressed="${!s.mrWhite}" ${dis}>Sans</button><button class="chip" data-mrwhite="1" aria-pressed="${!!s.mrWhite}" ${dis}>Avec</button></div>
        </div>
        <div class="setting">
          <div class="setting-head"><div><strong>Temps pour donner son indice</strong><div class="small">${inGame ? "Compte dès le prochain tour." : "Par joueur, à chaque passage."}</div></div></div>
          <div class="chips">${times}</div>
        </div>
        <div class="setting">
          <div class="setting-head"><div><strong>Mots avant le vote</strong><div class="small">Nombre d'indices que chacun donne par manche.</div></div></div>
          <div class="chips">${passes}</div>
        </div>
        <div class="setting">
          <div class="setting-head"><div><strong>Nombre de manches</strong><div class="small">Une nouvelle paire de mots à chaque manche.</div></div></div>
          <div class="chips">${manches}</div>
        </div>
        <div class="setting">
          <div class="setting-head"><div><strong>Vote</strong><div class="small">${voteMode === "live" ? "En direct : tout le monde voit qui vote pour qui, au fil du vote." : "Anonyme : on voit qui a voté, pas pour qui. Tout est révélé à la fin de la manche."}</div></div></div>
          <div class="chips">${modes}</div>
        </div>
        <div class="setting">
          <div class="setting-head"><div><strong>Mot de la partie</strong><div class="small">${bestMode === "round" ? "À la fin, on choisit le meilleur indice de chaque manche." : bestMode === "off" ? "Pas de vote pour le meilleur indice." : "À la fin, on vote pour le meilleur indice de toute la partie."}</div></div></div>
          <div class="chips">${bests}</div>
        </div>
        ${inGame ? "" : `<div class="setting">
          <div class="setting-head"><div><strong>Visibilité</strong><div class="small">${s.private ? "Privée : on n'entre qu'avec le code ou le lien." : "Publique : la salle apparaît dans « Salles en cours »."}</div></div></div>
          <div class="chips"><button class="chip" data-private="0" aria-pressed="${!s.private}" ${dis}>Publique</button><button class="chip" data-private="1" aria-pressed="${!!s.private}" ${dis}>Privée</button></div>
        </div>`}
        <div class="setting">
          <div class="setting-head"><div><strong>Difficulté des mots</strong><div class="small">Facile : tout le monde connaît. Difficile : pour les connaisseurs.</div></div></div>
          <div class="chips">${lv}</div>
        </div>
        <div class="setting">
          <div class="setting-head">
            <div><strong>Thèmes</strong><div class="small">${total} paires de mots en jeu.</div></div>
            ${host ? `<button class="link" data-act="allcats">${ui.catSearch.trim() ? "Cocher les résultats" : allOn ? "Aucun" : "Tous"}</button>` : ""}
          </div>
          <input id="cat-search-${where}" class="field cat-search" type="search" autocomplete="off" placeholder="Chercher un thème" value="${esc(ui.catSearch)}" aria-label="Chercher un thème">
          <div class="chips mt">${catsMarkup(st, host)}</div>
        </div>`;
  }

  function filterCats(root) {
    const q = fold(ui.catSearch.trim());
    root.querySelectorAll("[data-cat]").forEach((el) => { el.hidden = !!q && !el.dataset.label.includes(q); });
    const all = root.querySelector('[data-act="allcats"]');
    if (all && room) all.textContent = q ? "Cocher les résultats" : room.state.settings.categories.length === CATS.length ? "Aucun" : "Tous";
  }

  function onSearch(e) {
    if (!e.target.classList.contains("cat-search")) return;
    ui.catSearch = e.target.value;
    filterCats(e.currentTarget);
  }
  $app.addEventListener("input", onSearch);

  // Partagé entre le salon et le menu de l'hôte. Retourne true si le bouton était un réglage.
  function settingClick(t) {
    const st = room && room.state;
    if (!st || !room.isHost) return false;
    const d = t.dataset;
    if (d.pts) changePoints(t);
    else if (d.under) changeSettings({ undercovers: st.settings.undercovers + Number(d.under) });
    else if (d.time) changeSettings({ clueTime: Number(d.time) });
    else if (d.passes) changeSettings({ clueRounds: Number(d.passes) });
    else if (d.manches) changeSettings({ rounds: Number(d.manches) });
    else if (d.votemode) changeSettings({ voteMode: d.votemode });
    else if (d.bestmode) changeSettings({ bestWord: d.bestmode });
    else if (d.private) changeSettings({ private: d.private === "1" });
    else if (d.mrwhite) changeSettings({ mrWhite: d.mrwhite === "1" });
    else if (d.level) {
      const set = new Set(Game.levelsOf(st.settings));
      set.has(d.level) ? set.delete(d.level) : set.add(d.level);
      changeSettings({ levels: LEVELS.map((l) => l.id).filter((id) => set.has(id)) });
    } else if (d.cat) {
      const set = new Set(st.settings.categories);
      set.has(d.cat) ? set.delete(d.cat) : set.add(d.cat);
      changeSettings({ categories: CATS.map((c) => c.id).filter((id) => set.has(id)) });
    } else if (d.act === "allcats") {
      const q = fold(ui.catSearch.trim());
      if (q) {
        const found = CATS.filter((c) => fold(c.label).includes(q)).map((c) => c.id);
        const set = new Set(st.settings.categories);
        const allIn = found.every((id) => set.has(id));
        found.forEach((id) => (allIn ? set.delete(id) : set.add(id)));
        changeSettings({ categories: CATS.map((c) => c.id).filter((id) => set.has(id)) });
      } else {
        changeSettings({ categories: st.settings.categories.length === CATS.length ? [] : CATS.map((c) => c.id) });
      }
    } else return false;
    return true;
  }

  const POINT_LABELS = {
    civilFound: "Civil qui vote un imposteur",
    impostorHidden: "Imposteur non désigné",
    mrWhiteGuess: "Mr White qui devine le mot",
    bestWordVote: "Par vote reçu au mot de la partie"
  };

  function pointsEditor(st, editable) {
    const pts = Game.pointsOf(st.settings);
    return Object.keys(POINT_LABELS).map((key) => `
      <div class="setting-head only points-row">
        <div class="small">${POINT_LABELS[key]}</div>
        ${editable ? `<div class="stepper"><button data-pts="${key}" data-d="-1" ${pts[key] <= 0 ? "disabled" : ""} aria-label="Un point de moins">−</button><span>${pts[key]}</span><button data-pts="${key}" data-d="1" ${pts[key] >= Game.POINTS_MAX ? "disabled" : ""} aria-label="Un point de plus">+</button></div>` : `<strong>${pts[key]}</strong>`}
      </div>`).join("");
  }

  function changePoints(t) {
    const pts = Game.pointsOf(room.state.settings);
    send("points", { points: { [t.dataset.pts]: pts[t.dataset.pts] + Number(t.dataset.d) } });
  }

  // ----- En jeu -----
  function nameOf(st, id) {
    const p = st.players.find((x) => x.id === id);
    return p ? p.name : "Joueur parti";
  }

  function topbar(st) {
    const playing = st.order.includes(me.id);
    const w = room.word && room.word.deal === st.deal ? room.word : null;
    const label = w ? (w.mrWhite ? "Mr White, pas de mot" : w.word) : "…";
    const chip = playing && st.phase !== "reveal" && st.phase !== "guess"
      ? `<button class="word-chip ${ui.revealWord ? "" : "hidden-word"}" data-act="toggleword" aria-label="Afficher ou masquer mon mot"><span>${ui.revealWord ? esc(label) : "Mon mot"}</span></button>`
      : "";
    return `
      <div class="topbar">
        <div><div class="round">Manche ${st.round} sur ${st.settings.rounds}</div><div class="theme">Thème : ${esc(st.category || "")}</div></div>
        <div class="row topbar-actions">${chip}${hostMenuButton()}</div>
      </div>
      ${playing ? "" : `<div class="banner">Tu joueras à partir de la prochaine manche. En attendant, regarde les autres.</div>`}`;
  }

  function hostMenuButton() {
    return room.isHost ? `<button class="btn small" data-act="hostmenu" aria-label="Menu de l'hôte">Menu</button>` : "";
  }

  function clueChips(st, id) {
    const list = st.clues.filter((c) => c.id === id);
    if (!list.length) return "";
    return `<div class="clues">${list.map((c) => c.text == null
      ? `<span class="clue none">pas d'indice</span>`
      : `<span class="clue">${esc(c.text)}</span>`).join("")}</div>`;
  }

  function cluesView(st) {
    const currentId = st.replay ? st.replay.id : st.order[st.turn];
    const current = st.players.find((p) => p.id === currentId);
    const myTurn = currentId === me.id && !st.paused;
    const timed = st.settings.clueTime > 0;
    const label = st.replay ? "Refait son indice" : st.settings.clueRounds > 1 ? `Indice ${st.sub} sur ${st.settings.clueRounds}` : "Au tour de";
    const head = current ? `
      <div class="card">
        <div class="speaker">
          ${avatar(current.avatar, "md")}
          <div class="grow">
            <div class="small">${label}</div>
            <div class="who">${currentId === me.id ? "À toi de jouer" : esc(current.name)}</div>
          </div>
          ${timed ? `<div class="secs" id="secs"></div>` : ""}
        </div>
        ${timed ? `<div class="timer" id="timer"><i></i></div>` : ""}
        ${myTurn ? `
          <form data-form="clue" class="stack mt">
            <input id="clue-input" class="field" maxlength="${Game.CLUE_MAX}" autocomplete="off" placeholder="${room.word && room.word.mrWhite ? "Bluffe : un indice qui colle aux autres" : "Ton indice, en un ou deux mots"}" enterkeyhint="send">
            <button class="btn primary block" type="submit">Envoyer mon indice</button>
          </form>` : ""}
        ${room.isHost && currentId !== me.id && !st.paused ? `<button class="link muted mt" data-act="skip">Passer son tour</button>` : ""}
      </div>` : "";

    const rows = st.order.map((id, i) => {
      const p = st.players.find((x) => x.id === id);
      if (!p) return "";
      return `<li class="${id === currentId ? "current" : ""}">
        <span class="order-num">${i + 1}</span>
        ${avatar(p.avatar, "sm")}
        <div class="grow"><div class="pname">${esc(p.name)}${p.online ? "" : ` <span class="tag off">Hors ligne</span>`}</div>${clueChips(st, id)}</div>
      </li>`;
    }).join("");
    return `${topbar(st)}${head}
      <div class="card"><h3>Ordre de passage</h3><ul class="clue-list">${rows}</ul></div>
      ${scoreboard(st, null)}`;
  }

  function voteView(st) {
    const voters = st.order.map((id) => st.players.find((p) => p.id === id)).filter(Boolean);
    const votedCount = voters.filter((p) => st.voted[p.id]).length;
    const canVote = st.order.includes(me.id) && !st.paused;
    const myVote = room.myVote && room.myVote.deal === st.deal ? room.myVote.target : null;
    const live = st.liveVotes;
    const cards = voters.map((p) => {
      const self = p.id === me.id;
      const by = live ? Object.keys(live).filter((v) => live[v] === p.id) : [];
      const pile = by.length ? `<div class="live-votes" title="${by.map((v) => esc(nameOf(st, v))).join(", ")}">${by.slice(0, 3).map((v) => { const vp = st.players.find((x) => x.id === v); return vp ? avatar(vp.avatar, "xs") : ""; }).join("")}<span>${by.length}</span></div>` : "";
      return `<button class="vote-card" data-vote="${esc(p.id)}" aria-pressed="${myVote === p.id}" ${!canVote || self ? "disabled" : ""}>
        ${pile}
        ${avatar(p.avatar, "md")}
        <div class="pname">${esc(p.name)}${self ? " (toi)" : ""}</div>
        ${clueChips(st, p.id)}
      </button>`;
    }).join("");
    const faces = voters.map((p) => `<div title="${esc(p.name)}" class="${st.voted[p.id] ? "" : "pending"}">${avatar(p.avatar, "sm")}</div>`).join("");
    const allVoted = votedCount === voters.length;
    const hint = st.paused ? "Vote en pause." : !canVote ? "Les joueurs de la manche votent." : myVote ? "Vote enregistré. Tu peux changer d'avis tant que l'hôte n'a pas clos le vote." : "Touche le joueur que tu soupçonnes.";
    const missing = voters.length - votedCount;
    const dock = room.isHost
      ? `<button class="btn ${allVoted ? "primary" : ui.voteConfirm ? "dark" : ""} block" data-act="closevote" ${st.paused ? "disabled" : ""}>${allVoted ? "Clore le vote" : ui.voteConfirm ? `Confirmer : clore sans ${missing === 1 ? "1 vote" : missing + " votes"}` : "Clore le vote"}</button>
         <div class="hint">${allVoted ? "Tout le monde a voté." : ui.voteConfirm ? `${missing === 1 ? "1 joueur n'a" : missing + " joueurs n'ont"} pas voté. Touche encore pour clore quand même.` : `${votedCount} / ${voters.length} ont voté.`}</div>`
      : `<div class="hint">${allVoted ? "Tout le monde a voté, l'hôte va clore le vote" : "Le vote reste ouvert jusqu'à ce que l'hôte le close"}<span class="dots"></span></div>`;
    return `${topbar(st)}
      <h2>Qui est l'imposteur ?</h2>
      <p class="sub">${hint}</p>
      <div class="vote-grid">${cards}</div>
      <div class="card mt">
        <div class="setting-head only">
          <h3 style="margin:0">Ont voté</h3><strong>${votedCount} / ${voters.length}</strong>
        </div>
        <div class="voters mt">${faces}</div>
        <p class="small" style="margin:10px 0 0">${live ? "Vote en direct : chacun voit qui vote pour qui." : "Vote anonyme : les votes sont révélés à la fin de la manche."} C'est l'hôte qui clôt le vote.</p>
      </div>
      <div class="dock"><div class="dock-inner">${dock}</div></div>`;
  }

  // Qui a voté pour qui : une ligne par joueur visé, avec ses votants.
  function voteBoard(ids, votes, opts) {
    const { nameFor, avatarFor, roles, designated } = opts;
    const tally = {};
    for (const target of Object.values(votes || {})) tally[target] = (tally[target] || 0) + 1;
    const targets = ids.filter((id) => tally[id]).sort((a, b) => tally[b] - tally[a]);
    const face = (id, cls, dead) => { const a = avatarFor(id); return a ? avatar(a, cls, dead) : ""; };
    const rows = targets.map((id) => {
      const by = ids.filter((v) => votes[v] === id);
      const out = (designated || []).includes(id);
      return `<li class="vb-row${out ? " out" : ""}${roles && roles[id] && roles[id] !== "civil" ? " imp" : ""}">
        ${face(id, "md", out)}
        <div class="grow">
          <div class="pname">${esc(nameFor(id))} ${roles && roles[id] ? `<span class="tag ${roles[id]}">${ROLE_LABEL[roles[id]]}</span>` : ""}</div>
          <div class="vb-voters">${by.map((v) => `<span class="vb-voter">${face(v, "xs")}${esc(nameFor(v))}</span>`).join("")}</div>
        </div>
        <strong class="vb-count">${tally[id]}<span>vote${tally[id] > 1 ? "s" : ""}</span></strong>
      </li>`;
    }).join("");
    const abstain = ids.filter((id) => !votes || !votes[id]);
    return `<ul class="vote-board">${rows || `<li class="small">Personne n'a voté.</li>`}</ul>
      ${abstain.length ? `<p class="small mt">${abstain.length > 1 ? "N'ont" : "N'a"} pas voté : ${abstain.map((id) => esc(nameFor(id))).join(", ")}.</p>` : ""}`;
  }

  function guessView(st) {
    const g = st.guess || {};
    const p = st.players.find((x) => x.id === g.id);
    const mine = g.id === me.id;
    const body = mine
      ? `<h2>À toi, Mr White</h2>
         <p class="sub">Devine le mot des civils. Si tu le trouves, tu gagnes ${Game.pointsOf(st.settings).mrWhiteGuess} points de plus.</p>
         <form data-form="guess" class="stack mt">
           <input id="guess-input" class="field" maxlength="${Game.CLUE_MAX}" autocomplete="off" placeholder="Le mot des civils" enterkeyhint="send">
           <button class="btn primary block" type="submit">Proposer ce mot</button>
         </form>`
      : `<h2>${esc(p ? p.name : "Mr White")} était Mr White</h2>
         <p class="sub">Il n'avait pas de mot. Il tente de deviner celui des civils<span class="dots"></span></p>`;
    return `${topbar(st)}
      <div class="card guess-card">
        <div class="speaker">${p ? avatar(p.avatar, "md") : ""}<div class="grow"><div class="small">Dernière chance</div><div class="who">Mr White devine</div></div><div class="secs" id="secs"></div></div>
        <div class="timer" id="timer"><i></i></div>
        <div class="mt">${body}</div>
      </div>
      <div class="card"><h3>Les indices de la manche</h3><ul class="clue-list">${st.order.map((id) => { const q = st.players.find((x) => x.id === id); return q ? `<li>${avatar(q.avatar, "sm")}<div class="grow"><div class="pname">${esc(q.name)}</div>${clueChips(st, id)}</div></li>` : ""; }).join("")}</ul></div>`;
  }

  function suspenseView(st) {
    const faces = st.order.map((id, i) => { const p = st.players.find((x) => x.id === id); return p ? `<div class="sus-face" style="animation-delay:${i * 90}ms">${avatar(p.avatar, "md")}</div>` : ""; }).join("");
    return `${topbar(st)}
      <div class="card suspense">
        <h2>Dépouillement des votes</h2>
        <p class="sub">Qui le groupe a-t-il désigné<span class="dots"></span></p>
        <div class="sus-faces">${faces}</div>
      </div>`;
  }

  function revealView(st) {
    const out = st.outcome;
    const designated = out.designated.map((id) => nameOf(st, id));
    const headline = !designated.length
      ? "Personne n'a été désigné"
      : out.impostorsFound ? "Imposteur démasqué" : "Les imposteurs s'en sortent";
    const who = designated.length
      ? `Le groupe a désigné ${designated.map(esc).join(" et ")}.`
      : "Aucun vote cette manche.";
    const graves = out.designated.map((id) => {
      const p = st.players.find((x) => x.id === id);
      return `<div class="grave">${avatar(p ? p.avatar : null, "lg", true)}<span class="small">${esc(nameOf(st, id))} · ${ROLE_LABEL[out.roles[id]]}</span></div>`;
    }).join("");
    const avatarOf = (id) => { const p = st.players.find((x) => x.id === id); return p ? p.avatar : null; };
    const impostors = st.order.filter((id) => out.roles[id] !== "civil");
    const hasUndercover = impostors.some((id) => out.roles[id] === "undercover");
    const guess = out.guess && out.guess.text != null
      ? `<p class="guess-line ${out.guess.correct ? "ok" : ""}">Mr White (${esc(nameOf(st, out.guess.id))}) a proposé « ${esc(out.guess.text)} » : ${out.guess.correct ? "trouvé" : "raté"}.</p>` : "";
    const rows = st.order.map((id) => {
      const role = out.roles[id];
      const gain = out.gains[id] || 0;
      return `<li class="${role !== "civil" ? "imp" : ""}">
        ${avatar(avatarOf(id), "sm", out.designated.includes(id))}
        <div class="grow">
          <div class="pname">${esc(nameOf(st, id))}</div>
          ${clueChips(st, id)}
        </div>
        <span class="tag ${role}">${ROLE_LABEL[role]}</span>
        <span class="gain ${gain ? "" : "zero"}">+${gain}</span>
      </li>`;
    }).join("");
    const last = st.round >= st.settings.rounds;
    const bestMode = st.settings.bestWord || "game";
    const nextLabel = !last ? "Manche suivante" : bestMode === "game" ? "Voter pour le mot de la partie" : bestMode === "round" ? "Voter pour les mots des manches" : "Voir le classement final";
    const action = room.isHost
      ? `<button class="btn primary block" data-act="next" ${st.paused ? "disabled" : ""}>${nextLabel}</button>
         ${last ? "" : `<div class="hint"><button class="link muted" data-act="finish">${ui.finishConfirm ? "Confirmer : terminer maintenant" : "Terminer la partie ici"}</button></div>`}`
      : `<div class="hint">L'hôte lance la ${last ? "fin de partie" : "manche suivante"}<span class="dots"></span></div>`;
    return `
      <div class="topbar"><div><div class="round">Manche ${st.round} sur ${st.settings.rounds}</div><div class="theme">Thème : ${esc(st.category || "")}</div></div>${hostMenuButton()}</div>
      <div class="card reveal">
        ${graves ? `<div class="graves">${graves}</div>` : ""}
        <h2>${headline}</h2>
        <p class="sub">${who}</p>
        <div class="words mt">
          <div class="w-civil"><span class="small">Mot des civils</span><strong>${esc(out.words.civil)}</strong></div>
          ${hasUndercover ? `<div class="w-imp"><span class="small">Mot des undercovers</span><strong>${esc(out.words.undercover)}</strong></div>` : ""}
        </div>
        ${guess}
        <p class="small mt">Imposteur${impostors.length > 1 ? "s" : ""} : <strong class="imp-name">${impostors.map((id) => `${esc(nameOf(st, id))} (${ROLE_LABEL[out.roles[id]]})`).join(", ")}</strong></p>
      </div>
      <div class="card"><h3>Qui a voté pour qui</h3>${voteBoard(st.order, out.votes, { nameFor: (id) => nameOf(st, id), avatarFor: avatarOf, roles: out.roles, designated: out.designated })}</div>
      <div class="card"><h3>Indices et points</h3><ul class="players">${rows}</ul></div>
      ${scoreboard(st, out.gains)}
      <button class="link" data-act="history">Voir les manches précédentes</button>
      <div class="dock"><div class="dock-inner">${action}</div></div>`;
  }

  function ranking(st) {
    return st.players
      .map((p) => ({ p, score: st.scores[p.id] || 0 }))
      .sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name));
  }

  function scoreboard(st, gains) {
    const list = ranking(st);
    let rank = 0, prev = null;
    const rows = list.map(({ p, score }, i) => {
      if (score !== prev) { rank = i + 1; prev = score; }
      return `<li>
        <span class="rank">${rank}</span>
        ${avatar(p.avatar, "sm")}
        <div class="grow pname">${esc(p.name)}${p.id === me.id ? " <span class='small'>(toi)</span>" : ""}</div>
        ${gains && gains[p.id] ? `<span class="small">+${gains[p.id]}</span>` : ""}
        <strong class="score">${score} pt${score > 1 ? "s" : ""}</strong>
      </li>`;
    }).join("");
    return `<div class="card flat"><h3>Classement</h3><ul class="players scores">${rows}</ul></div>`;
  }

  function bestCandidates(st) {
    const list = [];
    (st.history || []).forEach((r, ri) => (r.clues || []).forEach((c, ci) => {
      if (c.text != null) list.push({ key: ri + "." + ci, id: c.id, text: c.text });
    }));
    return list;
  }

  // Choix du joueur, par manche (index) ou "all" pour la partie entière.
  function myBestPicks(st) {
    return room.myBest && room.myBest.game === st.startedAt ? room.myBest.picks : {};
  }

  function bestDone(st, id) {
    return (st.best.voted[id] || 0) >= (st.best.need || 1);
  }

  function bestView(st) {
    const cands = bestCandidates(st);
    const roundScope = st.best.scope === "round";
    const picks = myBestPicks(st);
    const rounds = (st.history || []).map((r, ri) => {
      const slot = roundScope ? String(ri) : "all";
      const chips = cands.filter((c) => c.key.split(".")[0] === String(ri)).map((c) => {
        const own = c.id === me.id;
        const imp = r.roles && r.roles[c.id] && r.roles[c.id] !== "civil";
        const author = (r.names && r.names[c.id]) || nameOf(st, c.id);
        return `<button class="chip best-chip${imp ? " imp" : ""}" data-best="${c.key}" data-slot="${slot}" aria-pressed="${picks[slot] === c.key}" ${own || st.paused ? "disabled" : ""}><span>${esc(c.text)}</span><span class="by">${own ? "toi" : esc(author)}</span></button>`;
      }).join("");
      return chips ? `<div class="setting${roundScope && picks[slot] ? " picked" : ""}">
        <div class="row wrap" style="gap:6px"><strong>Manche ${r.round}</strong><span class="small">${esc(r.category || "")}</span>${roundScope && picks[slot] ? `<span class="tag ready">Choisi</span>` : ""}</div>
        <div class="words mini mt"><div class="w-civil"><span class="small">Civils</span><strong>${esc(r.words ? r.words.civil : "")}</strong></div><div class="w-imp"><span class="small">Undercovers</span><strong>${esc(r.words ? r.words.undercover : "")}</strong></div></div>
        <div class="chips mt">${chips}</div></div>` : "";
    }).join("");
    const need = st.best.need || 1;
    const mineCount = Object.keys(picks).length;
    const voted = st.players.filter((p) => bestDone(st, p.id)).length;
    const missing = st.players.length - voted;
    const allVoted = missing === 0;
    const pts = Game.pointsOf(st.settings).bestWordVote;
    const sub = roundScope
      ? `Choisis le meilleur indice de chaque manche, un par manche (${Math.min(mineCount, need)} / ${need}). Tu peux changer d'avis jusqu'à la clôture.`
      : mineCount ? "Vote enregistré. Tu peux changer d'avis jusqu'à la clôture." : "Choisis le meilleur indice de la partie.";
    const dock = room.isHost
      ? `<button class="btn ${allVoted ? "primary" : ui.voteConfirm ? "dark" : ""} block" data-act="closebest" ${st.paused ? "disabled" : ""}>${!allVoted && ui.voteConfirm ? `Confirmer : clore sans ${missing === 1 ? "1 joueur" : missing + " joueurs"}` : "Voir le classement final"}</button>
         <div class="hint">${allVoted ? "Tout le monde a voté." : ui.voteConfirm ? `${missing === 1 ? "1 joueur n'a" : missing + " joueurs n'ont"} pas fini de voter. Touche encore pour clore quand même.` : `${voted} / ${st.players.length} ont fini de voter.`}</div>`
      : `<div class="hint">${voted} / ${st.players.length} ont fini de voter, l'hôte clôt ensuite le vote<span class="dots"></span></div>`;
    return `
      <div class="topbar"><div><div class="round">Fin de partie</div><div class="theme">${st.round} manche${st.round > 1 ? "s" : ""} jouée${st.round > 1 ? "s" : ""}</div></div>${hostMenuButton()}</div>
      <h2>${roundScope ? "Les mots des manches" : "Le mot de la partie"}</h2>
      <p class="sub">${sub} En rouge, les indices des imposteurs. Pas les tiens : chaque vote reçu rapporte ${pts} point${pts > 1 ? "s" : ""} à son auteur.</p>
      <div class="card">${rounds}</div>
      ${scoreboard(st, null)}
      <div class="dock"><div class="dock-inner">${dock}</div></div>`;
  }

  // Les titres de fin de partie, calculés à partir des manches.
  function awardsOf(rounds) {
    const tally = (fn) => {
      const n = {};
      for (const r of rounds || []) fn(r, (id, k = 1) => { n[id] = (n[id] || 0) + k; });
      return n;
    };
    const civil = (r, id) => r.roles && r.roles[id] === "civil";
    const scapegoat = tally((r, add) => Object.values(r.votes || {}).forEach((t) => add(t)));
    const detective = tally((r, add) => Object.entries(r.votes || {}).forEach(([v, t]) => { if (civil(r, v) && r.roles[t] && !civil(r, t)) add(v); }));
    const paranoid = tally((r, add) => Object.entries(r.votes || {}).forEach(([v, t]) => { if (civil(r, v) && civil(r, t)) add(v); }));
    const sneaky = tally((r, add) => Object.keys(r.roles || {}).forEach((id) => {
      if (civil(r, id)) return;
      if (!(r.designated || []).includes(id)) add(id);
      if (r.guess && r.guess.id === id && r.guess.correct) add(id);
    }));
    const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
    return [
      { title: "Meilleur détective", n: detective, say: (n) => `a voté ${plural(n, "fois", "fois")} pour un imposteur` },
      { title: "Meilleur imposteur", n: sneaky, say: (n) => `a berné le groupe ${plural(n, "fois", "fois")}` },
      { title: "Bouc émissaire", n: scapegoat, say: (n) => plural(n, "vote reçu", "votes reçus") },
      { title: "Paranoïaque", n: paranoid, say: (n) => `${plural(n, "vote", "votes")} contre des innocents` }
    ].map((a) => {
      const top = Math.max(0, ...Object.values(a.n));
      return { ...a, top, ids: top ? Object.keys(a.n).filter((id) => a.n[id] === top) : [] };
    }).filter((a) => a.ids.length);
  }

  function awardsCard(rounds, nameFor, avatarFor) {
    const list = awardsOf(rounds);
    if (!list.length) return "";
    const rows = list.map((a) => `<div class="award">
      <div class="award-faces">${a.ids.slice(0, 3).map((id) => avatarFor(id) ? avatar(avatarFor(id), "sm") : "").join("")}</div>
      <div class="grow"><span class="award-title">${a.title}</span><strong>${a.ids.map((id) => esc(nameFor(id))).join(" et ")}</strong><span class="small">${a.say(a.top)}</span></div>
    </div>`).join("");
    return `<div class="card"><h3>Les titres de la partie</h3><div class="awards">${rows}</div></div>`;
  }

  function bestWordCard(winners, nameFor, avatarFor) {
    if (!winners || !winners.length) return "";
    const perRound = winners.some((w) => w.scope === "round");
    const rows = winners.slice().sort((a, b) => a.round - b.round).map((w) => `<div class="best-word">
      ${avatarFor && avatarFor(w.id) ? avatar(avatarFor(w.id), "sm") : ""}
      <div class="grow"><strong>« ${esc(w.text)} »</strong><span class="small">Indice de <b>${esc(nameFor(w.id))}</b>, manche ${w.round} · ${w.votes} vote${w.votes > 1 ? "s" : ""}</span></div>
    </div>`).join("");
    return `<div class="card"><h3>${perRound ? "Mots des manches" : "Mot de la partie"}</h3>${rows}</div>`;
  }

  function endView(st) {
    const list = ranking(st);
    const best = list.length ? list[0].score : 0;
    const winners = list.filter((x) => x.score === best).map((x) => x.p);
    const title = winners.length === 1 ? `${esc(winners[0].name)} gagne` : `Égalité entre ${winners.map((p) => esc(p.name)).join(", ")}`;
    const podium = list.slice(0, 3).map(({ p, score }, i) => `
      <div class="podium-step step-${i + 1}">
        ${avatar(p.avatar, i === 0 ? "lg" : "md")}
        <div class="pname">${esc(p.name)}</div>
        <strong>${score} pt${score > 1 ? "s" : ""}</strong>
      </div>`).join("");
    const action = room.isHost
      ? `<button class="btn primary block" data-act="replay">Rejouer avec la même salle</button>`
      : `<div class="hint">L'hôte relance une partie<span class="dots"></span></div>`;
    return `
      <div class="card winner"><h2>${title}</h2><p>${st.round} manche${st.round > 1 ? "s" : ""} jouée${st.round > 1 ? "s" : ""}</p></div>
      <div class="podium">${podium}</div>
      ${awardsCard(st.history, (id) => historyName(st.history, id) || nameOf(st, id), (id) => historyAvatar(st.history, id))}
      ${bestWordCard(st.bestWords || (st.best && st.best.result && st.best.result.winners), (id) => nameOf(st, id), (id) => { const p = st.players.find((x) => x.id === id); return p && p.avatar; })}
      ${scoreboard(st, st.best && st.best.result ? st.best.result.gains : null)}
      <button class="btn block" data-act="history">Revoir la partie : mots, rôles et votes</button>
      <button class="btn block mt" data-act="mainmenu">Menu principal</button>
      <p class="small center">${room.isHost ? "La salle reste ouverte : tu pourras la retrouver depuis l'accueil." : "Tu pourras revenir dans la salle depuis l'accueil."}</p>
      <div class="dock"><div class="dock-inner">${action}</div></div>`;
  }

  // ----- Chrono -----
  function updateTimer() {
    const bar = document.querySelector("#timer > i");
    const secs = document.getElementById("secs");
    const st = room && room.state;
    const frozen = st && st.paused && st.turnLeft != null;
    if (!st || (!room.deadline && !frozen) || st.turnLeft == null) {
      if (secs) secs.textContent = "";
      return;
    }
    const total = st.phase === "guess" ? Game.GUESS_TIME : st.settings.clueTime * 1000;
    const left = frozen ? st.turnLeft : Math.max(0, room.deadline - Date.now());
    if (bar) {
      bar.style.transform = `scaleX(${total ? left / total : 0})`;
      bar.parentElement.classList.toggle("low", left < 5000);
    }
    if (secs) secs.textContent = Math.ceil(left / 1000) + " s";
  }
  setInterval(updateTimer, 200);

  // ----- Carte du mot secret, à chaque nouvelle manche -----
  function maybeShowSecret() {
    if (!room || !room.state || room.state.phase !== "clues") return;
    const st = room.state;
    const w = room.word;
    if (!st.order.includes(me.id) || !w || w.deal !== st.deal || ui.seenDeal === st.deal) return;
    if ($sheet.innerHTML && !$sheet.querySelector(".secret-card")) return;
    ui.seenDeal = st.deal;
    ui.revealWord = false;
    const content = w.mrWhite
      ? `<h3>Manche ${st.round} · ton rôle</h3><div class="big"><span class="redacted" id="redacted">Mr White</span></div><p class="sub">Touche le bandeau pour le lire. Tu n'as pas de mot : écoute les autres, bluffe, et après le vote tu tenteras de deviner le mot des civils.</p>`
      : `<h3>Manche ${st.round} · ton mot secret</h3><div class="big"><span class="redacted" id="redacted">${esc(w.word)}</span></div><p class="sub">Touche le bandeau pour le lire. Personne ne sait s'il est civil ou undercover, toi non plus.</p>`;
    openSheet(`<div class="secret-card">${content}<button class="btn primary block mt" data-sheet="close">C'est noté</button></div>`);
    play("round");
    const red = document.getElementById("redacted");
    if (red) red.addEventListener("click", () => {
      if (red.classList.contains("shown")) return;
      red.classList.add("shown");
      play("word");
    });
  }

  function maybeRingTurn() {
    const st = room && room.state;
    if (!st || st.paused) return;
    let key = "";
    if (st.phase === "clues" && (st.replay ? st.replay.id : st.order[st.turn]) === me.id) key = [st.deal, st.sub, st.turn, st.replay ? "r" : ""].join(":");
    else if (st.phase === "guess" && st.guess && st.guess.id === me.id) key = st.deal + ":guess";
    if (key === ui.seenTurn) return;
    ui.seenTurn = key;
    // La carte du mot joue déjà son propre son en début de manche.
    if (key && !$sheet.querySelector(".secret-card")) play("turn");
  }

  // ---------- Historique ----------
  const ARCHIVE_KEY = "ucv:archive";
  function localArchive() {
    const list = store.get(ARCHIVE_KEY);
    return Array.isArray(list) ? list : [];
  }
  function rememberGames(games) {
    if (!Array.isArray(games) || !games.length) return;
    const known = localArchive();
    const ids = new Set(known.map((g) => g.id));
    const fresh = games.filter((g) => g && g.id && !ids.has(g.id));
    if (!fresh.length) return;
    store.set(ARCHIVE_KEY, fresh.concat(known).sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0)).slice(0, 30));
    shareHistory();
  }

  function formatDate(ts) {
    if (!ts) return "";
    try { return new Date(ts).toLocaleString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return ""; }
  }

  function roundBlock(r, open) {
    const nameFor = (id) => (r.names && r.names[id]) || "?";
    const avatarFor = (id) => (r.avatars ? r.avatars[id] : null);
    // Ordre de passage : celui des premiers indices de la manche.
    const ids = [];
    (r.clues || []).forEach((c) => { if (!ids.includes(c.id)) ids.push(c.id); });
    Object.keys(r.roles || {}).forEach((id) => { if (!ids.includes(id)) ids.push(id); });
    const rows = ids.map((id, i) => `
      <li class="${r.roles && r.roles[id] && r.roles[id] !== "civil" ? "imp" : ""}">
        <span class="order-num">${i + 1}</span>
        ${avatarFor(id) ? avatar(avatarFor(id), "sm", (r.designated || []).includes(id)) : ""}
        <div class="grow">
          <div class="pname">${esc(nameFor(id))}</div>
          ${r.clues ? `<div class="clues">${r.clues.filter((c) => c.id === id).map((c) => c.text == null ? `<span class="clue none">pas d'indice</span>` : `<span class="clue">${esc(c.text)}</span>`).join("")}</div>` : ""}
        </div>
        <span class="tag ${r.roles[id]}">${ROLE_LABEL[r.roles[id]] || ""}</span>
        <span class="gain ${r.gains && r.gains[id] ? "" : "zero"}">+${(r.gains && r.gains[id]) || 0}</span>
      </li>`).join("");
    const guess = r.guess && r.guess.text != null
      ? `<p class="small">Mr White (${esc(nameFor(r.guess.id))}) a tenté « ${esc(r.guess.text)} » : ${r.guess.correct ? "trouvé" : "raté"}.</p>` : "";
    return `<details class="round-block" ${open ? "open" : ""}>
      <summary><span>Manche ${r.round} · ${esc(r.category || "")}</span><span class="small">${esc(r.words ? r.words.civil : "")} / ${esc(r.words ? r.words.undercover : "")}</span></summary>
      <div class="round-body">
        <p class="small">Civils : <strong>${esc(r.words ? r.words.civil : "")}</strong> · Undercovers : <strong>${esc(r.words ? r.words.undercover : "")}</strong></p>
        ${guess}
        ${r.best && r.best.length ? `<p class="small">Mot de la manche : <strong>${r.best.map((w) => `« ${esc(w.text)} » (${esc(nameFor(w.id))})`).join(", ")}</strong></p>` : ""}
        <h3 class="mt">Qui a voté pour qui</h3>
        ${voteBoard(ids, r.votes || {}, { nameFor, avatarFor, roles: r.roles, designated: r.designated })}
        <h3 class="mt">Indices et points, dans l'ordre de passage</h3>
        <ul class="players">${rows}</ul>
      </div>
    </details>`;
  }

  function historyName(rounds, id) {
    for (const r of (rounds || []).slice().reverse()) if (r.names && r.names[id]) return r.names[id];
    return null;
  }
  function historyAvatar(rounds, id) {
    for (const r of (rounds || []).slice().reverse()) if (r.avatars && r.avatars[id]) return r.avatars[id];
    return null;
  }

  function gameBlock(g, title) {
    const names = g.names || {};
    const ranking = Object.entries(g.scores || {}).sort((a, b) => b[1] - a[1]);
    const podium = ranking.map(([id, pts], i) => `<span class="chip-static${i === 0 ? " first" : ""}">${esc(names[id] || "?")} · ${pts} pt${pts > 1 ? "s" : ""}</span>`).join("");
    const words = g.bestWords || [];
    const best = words.map((w) => `« ${esc(w.text)} » (${esc(names[w.id] || "?")}${w.scope === "round" ? `, manche ${w.round}` : ""}, ${w.votes} vote${w.votes > 1 ? "s" : ""})`).join(", ");
    const rounds = (g.rounds || []).slice().sort((a, b) => a.round - b.round);
    const search = fold(Object.values(names).join(" "));
    return `<div class="card game-card" data-names="${esc(search)}">
      <h3>${esc(title)}</h3>
      <div class="chips">${podium}</div>
      ${best ? `<p class="small mt">${words.some((w) => w.scope === "round") ? "Mots des manches" : "Mot de la partie"} : <strong>${best}</strong></p>` : ""}
      <details class="mt"><summary class="small">Titres et manches</summary>
        ${awardsCard(rounds, (id) => names[id] || historyName(rounds, id) || "?", (id) => historyAvatar(rounds, id))}
        <div class="mt">${rounds.map((r) => roundBlock(r, false)).join("")}</div>
      </details>
    </div>`;
  }

  function uniqueGames(list) {
    const games = [];
    const seen = new Set();
    for (const g of list) {
      if (!g || !g.id || seen.has(g.id)) continue;
      seen.add(g.id);
      games.push(g);
    }
    return games.sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0));
  }

  // Chaque téléphone publie ses dernières parties sous son code : un pote peut les consulter.
  const SHARED_GAMES = 10;
  const HISTORY_TOPIC = "_historique";
  let sharedStamp = "";
  async function shareHistory() {
    const games = localArchive().slice(0, SHARED_GAMES);
    if (!games.length) return;
    const stamp = games.map((g) => g.id).join(",") + "|" + me.name;
    if (stamp === sharedStamp) return;
    const payload = JSON.stringify({ code: me.histCode, name: me.name, avatar: me.avatar, games, at: Date.now() });
    const t = Net.topic(HISTORY_TOPIC, me.histCode);
    if (room && room.client && room.client.connected) {
      room.client.publish(t, payload, { qos: 1, retain: true });
      sharedStamp = stamp;
      return;
    }
    try {
      // Le premier broker est celui qui garde les messages retenus.
      const { client } = await Net.connectAny(0);
      client.publish(t, payload, { qos: 1, retain: true }, () => client.end());
      sharedStamp = stamp;
    } catch (e) { /* hors ligne : on réessaiera à la prochaine ouverture */ }
  }

  async function lookupHistory(code) {
    ui.histOther = { code, loading: true };
    openHistory();
    const text = await Net.readRetained(Net.topic(HISTORY_TOPIC, code), 4000);
    if (!ui.histOther || ui.histOther.code !== code) return;
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    ui.histOther = data && Array.isArray(data.games) ? { code, data } : { code, missing: true };
    if ($sheet.querySelector("[data-history]")) openHistory();
  }

  function openHistory() {
    const st = room && room.state;
    const scroll = $sheet.querySelector("[data-history]") ? $sheet.querySelector(".sheet").scrollTop : 0;
    let html = `<div data-history="1"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Historique</h2><button class="btn small" data-sheet="close">Fermer</button></div>`;
    const other = ui.histOther;
    if (other) {
      html += `<div class="row" style="justify-content:space-between;margin-bottom:10px"><strong>Parties du code ${esc(other.code)}</strong><button class="link" data-hist="mine">Revenir aux miennes</button></div>`;
      if (other.loading) html += `<p class="sub">Recherche<span class="dots"></span></p>`;
      else if (other.missing) html += `<p class="sub">Aucune partie trouvée pour ce code. Le joueur doit avoir ouvert son historique au moins une fois, connecté à internet.</p>`;
      else {
        const d = other.data;
        html += `<div class="card profile-card">${d.avatar ? avatar(d.avatar, "md") : ""}<div class="grow"><div class="name">${esc(d.name || "Joueur")}</div><div class="small">${d.games.length} partie${d.games.length > 1 ? "s" : ""} partagée${d.games.length > 1 ? "s" : ""}</div></div></div>`;
        html += uniqueGames(d.games).map((g) => gameBlock(g, `Partie du ${formatDate(g.endedAt)}`)).join("");
      }
      openSheet(html + "</div>");
      $sheet.querySelector(".sheet").scrollTop = scroll;
      return;
    }
    html += `<div class="card flat hist-code">
      <div class="row wrap" style="justify-content:space-between;gap:8px"><div><span class="small">Ton code historique</span><div class="code-sm">${esc(me.histCode)}</div></div><span class="small grow" style="max-width:220px">Donne-le à tes potes : ils verront tes ${SHARED_GAMES} dernières parties.</span></div>
      <form class="row mt" data-form="histcode">
        <input id="hist-code" class="field grow" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Code d'un pote" aria-label="Code historique d'un joueur">
        <button class="btn dark" type="submit">Voir</button>
      </form>
    </div>`;
    const current = st && st.history && st.history.length && st.phase !== "end" && st.phase !== "lobby";
    if (current) {
      const names = {};
      st.players.forEach((p) => { names[p.id] = p.name; });
      html += gameBlock({ scores: st.scores, names, rounds: st.history }, "Partie en cours");
    }
    const games = uniqueGames([...((st && st.archive) || []), ...localArchive()]);
    if (games.length) html += `<input id="hist-search" class="field mb" type="search" autocomplete="off" placeholder="Chercher un joueur" value="${esc(ui.histSearch)}" aria-label="Chercher un joueur">`;
    html += games.map((g) => gameBlock(g, `Partie du ${formatDate(g.endedAt)}`)).join("");
    if (!current && !games.length) html += `<p class="sub">Aucune partie terminée pour l'instant. Les parties s'enregistrent ici à la fin de chaque partie, avec les mots, les rôles et les votes de chaque manche.</p>`;
    openSheet(html + "</div>");
    filterHistory();
    $sheet.querySelector(".sheet").scrollTop = scroll;
    shareHistory();
  }

  function filterHistory() {
    const q = fold(ui.histSearch.trim());
    $sheet.querySelectorAll(".game-card").forEach((el) => { el.hidden = !!q && !el.dataset.names.includes(q); });
  }

  // ---------- Salles en cours ----------
  let browse = null;
  async function openRooms() {
    closeRooms();
    browse = { clients: [], rooms: {} };
    const mine = browse;
    renderRooms();
    await Promise.all(Net.BROKERS.map(async (_, i) => {
      let found;
      try { found = await Net.connectAny(i); } catch (e) { return; }
      if (browse !== mine || found.broker !== i) { found.client.end(true); return; }
      mine.clients.push(found.client);
      found.client.on("message", (topic, payload) => {
        const code = topic.split("/").pop();
        if (code === "ping") return;
        let info = null;
        try { info = payload.length ? JSON.parse(payload.toString()) : null; } catch (e) { return; }
        if (info && info.code === code) mine.rooms[code] = { ...info, broker: i };
        else delete mine.rooms[code];
        if (browse === mine) renderRooms();
      });
      found.client.subscribe(Net.topic(ROOMS, "+"), { qos: 1 }, () => {
        found.client.publish(Net.topic(ROOMS, "ping"), "1", { qos: 0 });
      });
    }));
    mine.loaded = true;
    if (browse === mine) renderRooms();
  }

  function closeRooms() {
    if (browse) browse.clients.forEach((c) => c.end(true));
    browse = null;
  }

  function renderRooms() {
    if (!browse) return;
    // Une salle dont l'hôte ne s'est pas manifesté depuis un moment est probablement fermée.
    const fresh = Object.values(browse.rooms).filter((r) => Date.now() - (r.at || 0) < 90000 && r.phase !== "closed")
      .sort((a, b) => (a.phase === "lobby" ? 0 : 1) - (b.phase === "lobby" ? 0 : 1) || b.players - a.players);
    const rows = fresh.map((r) => `<li>
      ${avatar(r.avatar, "sm")}
      <div class="grow">
        <div class="pname">${esc(r.code)} · ${esc(r.host)}</div>
        <div class="small">${r.players} joueur${r.players > 1 ? "s" : ""} · ${r.phase === "lobby" ? "dans le salon" : r.phase === "end" ? "partie terminée" : `en partie, manche ${r.round} sur ${r.rounds}`}</div>
      </div>
      <button class="btn small ${r.phase === "lobby" ? "primary" : ""}" data-joinroom="${esc(r.code)}" data-broker="${r.broker}">Rejoindre</button>
    </li>`).join("");
    const scroll = $sheet.querySelector("[data-rooms]") ? $sheet.querySelector(".sheet").scrollTop : 0;
    openSheet(`<div data-rooms="1">
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Salles en cours</h2><button class="btn small" data-sheet="close">Fermer</button></div>
      ${rows ? `<ul class="players">${rows}</ul>` : `<p class="sub">${browse.loaded ? "Aucune salle publique pour l'instant." : "Recherche des salles"}${browse.loaded ? "" : `<span class="dots"></span>`}</p>`}
      <p class="small mt">Les salles privées n'apparaissent pas ici : on y entre avec le code ou le lien.</p>
    </div>`);
    $sheet.querySelector(".sheet").scrollTop = scroll;
  }

  // ---------- Menu de l'hôte ----------
  function openHostPanel() {
    const st = room.state;
    const inClues = st.phase === "clues" || st.phase === "vote";
    const speaker = st.phase === "clues" && !st.replay ? st.players.find((p) => p.id === st.order[st.turn]) : null;
    const redo = inClues && !st.replay
      ? st.order.filter((id) => st.clues.some((c) => c.id === id)).map((id) => `<button class="chip" data-host="redo" data-target="${esc(id)}">${esc(nameOf(st, id))}</button>`).join("")
      : "";
    const redoBlock = inClues ? `
      <h3 class="mt">Faire rejouer</h3>
      <p class="small">Le joueur refait son dernier indice${st.phase === "vote" ? ", puis le vote reprend de zéro" : ""}.</p>
      <div class="chips">${redo || `<span class="small">${st.replay ? "Un joueur refait déjà son indice." : "Personne n'a encore donné d'indice."}</span>`}</div>` : "";
    const prev = $sheet.querySelector("[data-hostpanel]") ? $sheet.querySelector(".sheet").scrollTop : 0;
    const active = document.activeElement && document.activeElement.id === "cat-search-panel" ? document.activeElement : null;
    const caret = active ? [active.selectionStart, active.selectionEnd] : null;
    openSheet(`
      <div data-hostpanel="1">
        <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Menu de l'hôte</h2><button class="btn small" data-sheet="close">Fermer</button></div>
        <div class="stack">
          <button class="btn block ${st.paused ? "primary" : "dark"}" data-host="pause">${st.paused ? "Reprendre la partie" : "Mettre en pause"}</button>
          ${speaker && speaker.id !== me.id ? `<button class="btn block" data-host="skip">Passer le tour de ${esc(speaker.name)}</button>` : ""}
          ${inClues ? `<button class="btn block" data-host="reroll">Changer les mots de la manche</button>` : ""}
        </div>
        ${inClues ? `<p class="small">Si personne ne connaît son mot : nouvelle paire, mêmes rôles, les indices repartent de zéro.</p>` : ""}
        ${redoBlock}
        <h3 class="mt">Réglages de la partie</h3>
        <p class="small">Les changements valent pour la suite de la partie.</p>
        ${settingBlocks(st, true, "panel")}
        <h3 class="mt">Barème</h3>
        <p class="small">S'applique aux prochains décomptes.</p>
        ${pointsEditor(st, true)}
        <h3 class="mt">Arrêter</h3>
        <div class="stack">
          ${st.phase !== "best" ? `<button class="btn block" data-host="finish">Terminer la partie maintenant</button>` : ""}
          <button class="btn block" data-host="cancel">Annuler la partie</button>
        </div>
        <p class="small mt">Terminer garde les manches finies, passe au vote du mot de la partie puis au classement. Annuler renvoie tout le monde au salon sans enregistrer la partie.</p>
      </div>`, false, "drawer");
    $sheet.querySelector(".sheet").scrollTop = prev;
    if (active) {
      const el = document.getElementById("cat-search-panel");
      el.focus();
      try { el.setSelectionRange(caret[0], caret[1]); } catch (e) { /* type sans sélection */ }
    }
  }

  function hostAction(t) {
    const st = room && room.state;
    if (!st || !room.isHost) return;
    const what = t.dataset.host;
    if (what === "pause") send("pause", { paused: !st.paused });
    else if (what === "skip") send("skipTurn");
    else if (what === "redo") send("redo", { target: t.dataset.target });
    else if (what === "reroll") { if (!confirm("Changer les mots de la manche ? Les indices déjà donnés sont effacés.")) return; send("reroll"); }
    else if (what === "finish") { if (!confirm("Terminer la partie maintenant ?")) return; send("finish"); }
    else if (what === "cancel") { if (!confirm("Annuler la partie ? Les points de cette partie seront perdus.")) return; send("cancel"); }
    closeSheet();
  }

  // ---------- Feuille profil ----------
  let profileDone = null;
  let draft = null;
  function openProfile(after) {
    profileDone = after || null;
    draft = { name: me.name, avatar: Avatar.sanitize(me.avatar) };
    renderProfile();
  }

  function renderProfile() {
    const groups = Object.keys(Avatar.OPTIONS).map((key) => {
      const items = Avatar.OPTIONS[key].map((val, i) => {
        const on = draft.avatar[key] === i;
        if (key === "bg" || key === "skin") {
          return `<button class="swatch" style="background:${val}" data-opt="${key}" data-i="${i}" aria-pressed="${on}" aria-label="${Avatar.LABELS[key]} ${i + 1}"></button>`;
        }
        const variant = { ...draft.avatar, [key]: i };
        return `<button class="opt-av" data-opt="${key}" data-i="${i}" aria-pressed="${on}" aria-label="${esc(val)}">${avatar(variant)}</button>`;
      }).join("");
      return `<div class="opt-group"><h3>${Avatar.LABELS[key]}</h3><div class="option-row">${items}</div></div>`;
    }).join("");
    const scrolls = Array.from($sheet.querySelectorAll(".option-row")).map((el) => el.scrollLeft);
    const sheetScroll = $sheet.querySelector(".sheet") ? $sheet.querySelector(".sheet").scrollTop : 0;
    const nameEl = document.getElementById("name-input");
    const focused = nameEl && document.activeElement === nameEl;
    openSheet(`
      <div class="row" style="justify-content:space-between;margin-bottom:8px">
        <h2>Ton avatar</h2>
        <button class="btn small" data-opt="random">Au hasard</button>
      </div>
      <div class="preview">${avatar(draft.avatar, "lg")}</div>
      <label class="label" for="name-input">Pseudo</label>
      <input id="name-input" class="field" maxlength="18" autocomplete="nickname" placeholder="Comment on t'appelle ?" value="${esc(draft.name)}">
      ${groups}
      <button class="btn primary block mt" data-opt="save">Valider</button>
      ${me.name ? `<button class="link muted block mt" data-sheet="close" style="width:100%">Annuler</button>` : ""}`, true);
    $sheet.querySelectorAll(".option-row").forEach((el, i) => { el.scrollLeft = scrolls[i] || 0; });
    $sheet.querySelector(".sheet").scrollTop = sheetScroll;
    if (focused) document.getElementById("name-input").focus();
  }

  function saveProfile() {
    const name = (document.getElementById("name-input").value || "").trim().slice(0, 18);
    if (!name) { toast("Choisis un pseudo."); document.getElementById("name-input").focus(); return; }
    me.name = name;
    me.avatar = draft.avatar;
    saveMe();
    closeSheet();
    if (room) send("profile", { name: me.name, avatar: me.avatar });
    const after = profileDone;
    profileDone = null;
    if (after) after(); else render();
  }

  function openInvite() {
    const url = shareUrl();
    const canShare = navigator.share && window.matchMedia("(pointer: coarse)").matches;
    openSheet(`<div data-invite="1">
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Inviter des potes</h2><button class="btn small" data-sheet="close">Fermer</button></div>
      <p class="sub">Envoie-leur le lien, ou donne-leur le code à taper sur l'accueil.</p>
      <div class="invite-code">${esc(room.code)}</div>
      <input id="invite-link" class="field mt" readonly value="${esc(url)}" aria-label="Lien de la salle">
      <div class="row mt">
        <button class="btn primary grow" data-invite="copy">Copier le lien</button>
        ${canShare ? `<button class="btn grow" data-invite="share">Partager</button>` : ""}
      </div>
    </div>`);
  }

  async function inviteAction(what) {
    const url = shareUrl();
    if (what === "share") {
      try { await navigator.share({ title: "Impostueur", text: `Rejoins ma salle Impostueur, code ${room.code}`, url }); } catch (e) { /* partage annulé */ }
      return;
    }
    let copied = false;
    try { await navigator.clipboard.writeText(url); copied = true; } catch (e) {
      const input = document.getElementById("invite-link");
      input.select();
      try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
    }
    toast(copied ? "Lien copié, envoie-le à tes potes." : "Copie impossible : sélectionne le lien à la main.");
  }

  function openSound() {
    openSheet(`<div data-sound="1">
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Son</h2><button class="btn small" data-sheet="close">Fermer</button></div>
      <label class="label" for="volume">Volume : <strong id="volume-label">${prefs.volume ? prefs.volume + " %" : "coupé"}</strong></label>
      <input id="volume" class="range" type="range" min="0" max="100" step="10" value="${prefs.volume}">
      <div class="row mt">
        <button class="btn grow" data-volume="0">Couper</button>
        <button class="btn grow" data-volume="test">Tester</button>
      </div>
      <p class="small mt">Un son annonce chaque nouvelle manche et ton tour de jouer.</p>
    </div>`);
  }

  function setVolume(v) {
    prefs.volume = Math.max(0, Math.min(100, Math.round(v / 10) * 10));
    store.set(PREFS_KEY, prefs);
    const label = document.getElementById("volume-label");
    if (label) label.textContent = prefs.volume ? prefs.volume + " %" : "coupé";
    const btn = $app.querySelector(".sound-btn");
    if (btn) btn.textContent = prefs.volume ? `Son ${prefs.volume} %` : "Muet";
  }

  function openSheet(html, isProfile, variant) {
    $sheet.innerHTML = `<div class="sheet-backdrop ${variant || ""}" data-sheet="backdrop"><div class="sheet" role="dialog" aria-modal="true" ${isProfile ? 'data-profile="1"' : ""}>${html}</div></div>`;
  }
  function closeSheet() {
    if ($sheet.querySelector("[data-rooms]")) closeRooms();
    if ($sheet.querySelector("[data-history]")) ui.histOther = null;
    $sheet.innerHTML = "";
  }

  $sheet.addEventListener("input", (e) => {
    if (e.target.id === "name-input" && draft) draft.name = e.target.value;
    if (e.target.id === "volume") setVolume(Number(e.target.value));
    if (e.target.id === "hist-search") { ui.histSearch = e.target.value; filterHistory(); }
    onSearch(e);
  });
  $sheet.addEventListener("change", (e) => { if (e.target.id === "volume") play("turn"); });
  $sheet.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.dataset.form !== "histcode") return;
    const input = document.getElementById("hist-code");
    const code = input.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length !== 6) { toast("Le code historique fait 6 caractères."); input.focus(); return; }
    if (code === me.histCode) { toast("C'est ton propre code."); return; }
    lookupHistory(code);
  });
  // Sélectionner du texte en glissant jusqu'au fond produit un clic sur le fond : on ne ferme
  // que si l'appui a aussi commencé sur le fond.
  let pressedBackdrop = false;
  $sheet.addEventListener("pointerdown", (e) => { pressedBackdrop = e.target.dataset && e.target.dataset.sheet === "backdrop"; });
  $sheet.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn && !btn.disabled && !btn.dataset.host && !btn.dataset.opt && !btn.dataset.sheet && settingClick(btn)) return;
    if (btn && btn.dataset.invite) return inviteAction(btn.dataset.invite);
    if (btn && btn.dataset.volume) {
      if (btn.dataset.volume === "0") { setVolume(0); const r = document.getElementById("volume"); if (r) r.value = 0; }
      else play("turn");
      return;
    }
    if (btn && btn.dataset.hist) { ui.histOther = null; return openHistory(); }
    if (btn && btn.dataset.joinroom) {
      const code = btn.dataset.joinroom, broker = Number(btn.dataset.broker);
      closeSheet();
      return joinRoom(code, broker);
    }
    const t = e.target.closest("[data-opt],[data-sheet],[data-host]");
    if (!t) return;
    if (t.dataset.host) return hostAction(t);
    if (t.dataset.sheet === "backdrop" && (e.target !== t || !pressedBackdrop)) return;
    if (t.dataset.sheet === "backdrop" && $sheet.querySelector("[data-profile]") && !me.name) return;
    if (t.dataset.sheet) { closeSheet(); return; }
    const opt = t.dataset.opt;
    if (opt === "save") return saveProfile();
    if (opt === "random") draft.avatar = Avatar.random();
    else draft.avatar[opt] = Number(t.dataset.i);
    renderProfile();
  });
  $sheet.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "name-input") { e.preventDefault(); saveProfile(); } });

  // ---------- Actions ----------
  function changeSettings(patch) { send("settings", { settings: patch }); }

  $app.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || t.disabled) return;
    const st = room && room.state;
    const act = t.dataset.act;
    if (act !== "closevote" && act !== "closebest") ui.voteConfirm = false;
    if (act !== "finish") ui.finishConfirm = false;
    if (act === "rooms") return openRooms();
    if (act === "lastroom") { const last = lastRoom(); if (last) joinRoom(last.code, last.broker); return; }
    if (act === "mainmenu") return goHome();
    if (settingClick(t)) return;
    if (act === "profile") return openProfile();
    if (act === "history") return openHistory();
    if (act === "create") return createRoom();
    if (act === "home") { store.del(LAST_KEY); return goHome(); }
    if (act === "leave") return leaveRoom();
    if (act === "share") return openInvite();
    if (act === "sound") return openSound();
    if (act === "ready") return send("ready", { ready: !st.players.find((p) => p.id === me.id).ready });
    if (act === "start") return send("start");
    if (act === "rejoin") { room.wasIn = false; send("join", { name: me.name, avatar: me.avatar }); return render(); }
    if (act === "toggleword") { ui.revealWord = !ui.revealWord; return render(); }
    if (act === "skip") return send("skipTurn");
    if (act === "closevote") {
      const everyone = st.order.every((id) => st.voted[id]);
      if (!everyone && !ui.voteConfirm) { ui.voteConfirm = true; return render(); }
      ui.voteConfirm = false;
      return send("closeVote");
    }
    if (act === "closebest") {
      const everyone = st.players.every((p) => bestDone(st, p.id));
      if (!everyone && !ui.voteConfirm) { ui.voteConfirm = true; return render(); }
      ui.voteConfirm = false;
      return send("finish");
    }
    if (act === "hostmenu") return openHostPanel();
    if (act === "resume") return send("pause", { paused: false });
    if (act === "next") return send("next");
    if (act === "finish") {
      if (!ui.finishConfirm) { ui.finishConfirm = true; return render(); }
      ui.finishConfirm = false;
      return send("finish");
    }
    if (act === "replay") return send("lobby");
    if (t.dataset.kick) {
      const p = st.players.find((x) => x.id === t.dataset.kick);
      if (p && confirm(`Retirer ${p.name} de la salle ?`)) send("kick", { target: p.id });
      return;
    }
    if (t.dataset.best) {
      room.myBest = { game: st.startedAt, picks: { ...myBestPicks(st), [t.dataset.slot]: t.dataset.best } };
      send("bestVote", { key: t.dataset.best });
      return render();
    }
    if (t.dataset.vote) {
      room.myVote = { deal: st.deal, target: t.dataset.vote };
      send("vote", { target: t.dataset.vote });
      return render();
    }
  });

  $app.addEventListener("change", (e) => {
    const pref = e.target.dataset && e.target.dataset.pref;
    if (pref !== "theme") return;
    prefs.theme = e.target.checked ? "dark" : "light";
    applyTheme();
    store.set(PREFS_KEY, prefs);
    render();
  });

  $app.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target.dataset.form;
    if (form === "join") {
      const code = document.getElementById("join-code").value.trim().toUpperCase();
      if (!/^[A-Z]{4}$/.test(code)) { toast("Le code fait 4 lettres."); return; }
      const hash = parseHash();
      joinRoom(code, hash && hash.code === code ? hash.broker : null);
    } else if (form === "clue" || form === "guess") {
      const input = document.getElementById(form + "-input");
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      input.value = "";
      input.blur();
      send(form, { text });
    }
  });

  window.addEventListener("hashchange", () => {
    const h = parseHash();
    if (h && (!room || room.code !== h.code)) joinRoom(h.code, h.broker);
  });

  // ---------- Démarrage ----------
  const initial = parseHash();
  if (initial) {
    if (me.name) joinRoom(initial.code, initial.broker);
    else { render(); openProfile(() => joinRoom(initial.code, initial.broker)); }
  } else {
    render();
  }
})();
