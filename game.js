var _a, _b;
{
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const bi = (es, en) => `<span lang="es">${es}</span> <span lang="en">${en}</span>`;
  const btn = (act, es, en, o = {}) => `<button type="button" class="btn ${o.c || ""}${es.length + en.length > 28 ? " lg" : ""}" data-do="${act}"${o.a != null ? ` data-arg="${o.a}"` : ""}${o.main ? " data-main" : ""}${o.off ? " disabled" : ""}>${bi(es, en)}</button>`;
  const R = CHALLENGES, still = matchMedia("(prefers-reduced-motion: reduce)");
  $("#papers").innerHTML = Object.values(ART.papers).join("");
  const paper = (t) => `<svg class="bg" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h160v90H0z" fill="url(#p-${t})"/></svg>`;
  const EDGE = { r: "#ffc9d2", m: "#bcd9ff", w: "#e3f58f", h: "#ffc6e4", x: "#ffe08a", l: "#eeff9c" };
  const BULB = ["#ff8fc4", "#eeff9c", "#8cc3ff", "#fff3c4", "#ff9a8f"];
  const glass = (c, cls = "") => `<path d="M8 0h8v8H8z" fill="#173a2a"/><path class="gl" d="M12 7c6 0 9.500 6 9 13-.6 8-5 14-9 17-4-3-8.400-9-9-17-.5-7 3-13 9-13z" fill="${c}"/><path class="sh" d="M8 13c-2 3-2.500 7-1.500 11" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>`;
  $("#lights").innerHTML = [-1, 0, 1, 2, 3, 4, 5].map((i) => {
    const x0 = i * 320, y = (t) => 14 * (1 - t) ** 2 + 208 * t * (1 - t) + 14 * t * t;
    return `<path d="M${x0} 14Q${x0 + 160} 104 ${x0 + 320} 14" fill="none" stroke="#173a2a" stroke-width="3.500"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
      const t = (k + 0.5) / 8, c = BULB[(i * 8 + k + 40) % 5];
      return `<g transform="translate(${x0 + 320 * t - 9} ${y(t) - 3}) scale(.78) rotate(${k * 47 % 22 - 11} 12 0)"><circle class="on" style="animation-delay:${-((k * 1.7 + i + 1) % 2.6).toFixed(2)}s" cx="12" cy="24" r="26" fill="${c}" fill-opacity=".3"/>${glass(c)}</g>`;
    }).join("");
  }).join("");
  const string = (side, n) => `<div class="str ${side}"><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7Q50 30 100 7" fill="none" stroke="#173a2a" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${[0, 1, 2, 3, 4].map((i) => {
    const t = 0.1 + i * 0.2, far = side === "l" ? 4 - i : i, k = far * 2 + (side === "l" ? 1 : 2), y = 7 * (1 - t) ** 2 + 60 * t * (1 - t) + 7 * t * t;
    return `<i class="bulb${k > n ? " x" : ""}" data-k="${k}" style="left:${t * 100}%;top:${y / 40 * 100}%"><svg viewBox="0 0 24 38" aria-hidden="true"><circle class="hal" cx="12" cy="23" r="21" fill="${BULB[(i * 2 + (side === "l" ? 0 : 1)) % 5]}" fill-opacity=".34"/>${glass(BULB[(i * 2 + (side === "l" ? 0 : 1)) % 5])}</svg></i>`;
  }).join("")}</div>`;
  const SIGN = ['<path d="M4.500 17.500c2.300-1.600 2.500-4.500 2.500-7.500a5 5 0 0 1 10 0c0 3 .2 5.900 2.500 7.500zM10 20.300a2.100 2.100 0 0 0 4 0M12 5V3"/>', '<path d="M9 17.500V6l10.500-2.300v11.500M9 9.500l10.500-2.300"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17" cy="15.200" r="2.500"/>'];
  const KEY = "diez-segundos-1", blank = () => ({ v: 1, screen: "home", people: [], gifts: 17, auto: 1, given: 0, log: {}, cur: null, last: null, mute: 0, nomusic: 0 });
  let S = blank(), P = null, H = [], drawn = 0, cal = null, prev = "", lastDoor = null, busy = 0;
  const home = $("#home"), stage = $("#stage"), flash = $("#flash"), lights = $("#lights");
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {
    }
  };
  const named = () => S.people.length > 1;
  const free = () => S.people.map((_, i) => i).filter((i) => !S.people[i].g);
  const left = () => Math.max(0, S.gifts - S.given);
  const begun = () => S.given > 0 || Object.keys(S.log).length > 0;
  const lastDuel = () => !S.log[20] && (named() ? free().length === 2 || left() === 1 : left() === 2);
  const nextRound = () => {
    if (lastDuel()) return 20;
    for (let n = 1; n <= 20; n++) if (!S.log[n]) return n;
    return 0;
  };
  const drawPair = (not) => {
    if (!named()) return [0, 1];
    const f = free(), o = S.people.map((_, i) => i), by = (a) => shuffle(a).sort((x, y) => S.people[x].p - S.people[y].p), g = not ? f.filter((i) => !not.includes(i)) : f;
    if (g.length > 1) return shuffle(by(g).slice(0, 2));
    if (f.length > 1) return shuffle(by(f).slice(0, 2));
    if (f.length) return shuffle([f[0], by(o.filter((i) => i !== f[0]))[0]]);
    return by(o).slice(0, 2);
  };
  const isSolo = () => {
    var _a2;
    return ((_a2 = S.cur) == null ? void 0 : _a2.solo) != null;
  }, isZap = (id) => String(id)[0] === "L";
  const newPlay = (id, draw) => ({ st: draw && named() && !isSolo() ? "draw" : "ready", first: null, left: 1e4, t0: 0, n: 10, at: 0, rang: 0 });
  const nameIn = (k, l) => isSolo() ? named() ? esc(S.people[S.cur.solo].n) : l ? "You" : "Tú" : named() ? esc(S.people[S.cur.pair[k]].n) : l ? k ? "Right" : "Left" : k ? "Derecha" : "Izquierda";
  const nm = (k) => {
    const a = nameIn(k, 0), b = nameIn(k, 1);
    return a === b ? `<span class="nm">${a}</span>` : `<span class="nm two">${bi(a, b)}</span>`;
  };
  let AC;
  const audio = () => {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      MUSIC.use(AC);
    }
    if (AC.state !== "running") AC.resume();
    return AC;
  };
  const tone = (f, d, type = "triangle", g = 0.14, w = 0, f2) => {
    if (S.mute) return;
    try {
      const a = audio(), o = a.createOscillator(), v = a.createGain(), t = a.currentTime + w;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      v.gain.setValueAtTime(g, t);
      v.gain.exponentialRampToValueAtTime(1e-4, t + d);
      o.connect(v).connect(a.destination);
      o.start(t);
      o.stop(t + d + 0.03);
    } catch (e) {
    }
  };
  const whoosh = (w, d) => {
    if (S.mute) return;
    try {
      const a = audio(), n = a.sampleRate * d | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), t = a.currentTime + w;
      s.buffer = b;
      f.type = "bandpass";
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(260, t);
      f.frequency.exponentialRampToValueAtTime(3400, t + d);
      v.gain.setValueAtTime(1e-3, t);
      v.gain.exponentialRampToValueAtTime(0.42, t + d * 0.8);
      v.gain.exponentialRampToValueAtTime(1e-3, t + d);
      s.connect(f).connect(v).connect(a.destination);
      s.start(t);
    } catch (e) {
    }
  };
  const tick = (n) => tone(n <= 3 ? 1180 : 760, 0.08, "square", 0.05), buzz = () => {
    const g = tunes() ? 0.05 : 0.13;
    tone(150, 0.8, "sawtooth", g);
    tone(113, 0.8, "sawtooth", g * 0.85);
  }, ding = (i) => tone(i ? 660 : 495, 0.28, "triangle", 0.2), yay = (w = 0) => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, "triangle", 0.17, w + i * 0.11)), bell = () => [0, 0.3, 0.6].forEach((w) => {
    tone(1319, 1, "sine", 0.26, w);
    tone(2637, 0.6, "sine", 0.1, w);
    tone(3951, 0.3, "sine", 0.05, w);
  }), doorSound = () => {
    tone(880, 0.12, "triangle", 0.16);
    tone(118, 0.9, "sawtooth", 0.035, 0.5, 190);
    whoosh(1.45, 1.4);
    [1319, 1661, 1976, 2637].forEach((f, i) => tone(f, 0.7, "sine", 0.09, 2.62 + i * 0.07));
  };
  let fx = "";
  const tunes = () => !S.mute && !S.nomusic;
  const score = () => {
    if (!AC) return;
    const on = S.screen === "play", st = on ? P.st : "";
    MUSIC.level(on ? 0 : S.screen === "preview" ? 0.45 : 0.8, on ? 0.4 : S.screen === "result" ? 3.2 : 1.4);
    MUSIC.carols(tunes());
    if (st === "draw" || st === "ready") {
      if (tunes() && fx !== "stand") {
        fx = "stand";
        MUSIC.stand();
      } else if (!tunes() && fx) {
        fx = "";
        MUSIC.cut();
      }
    } else if (st !== "run" && fx) {
      fx = "";
      MUSIC.cut();
    }
  };
  const fight = (r) => {
    if (r.tune ? S.mute : !tunes()) {
      if (fx) MUSIC.cut();
      fx = "";
      return;
    }
    fx = "run";
    r.tune ? MUSIC.chair() : MUSIC.duel(r.sig ? "sig" : r.clock ? "clock" : "open");
  };
  const wake = () => {
    try {
      audio();
      score();
    } catch (e) {
    }
  };
  for (const t of ["pointerup", "touchend", "click", "keydown"]) addEventListener(t, wake, { capture: true, once: true });
  const ICO = {
    table: ["Calendario", "Calendar", '<path d="M4 6h16v14H4zM4 11h16M9 3v5M15 3v5"/>'],
    rules: ["Reglas", "Rules", '<path d="M8.500 9a3.600 3.600 0 1 1 5.500 3c-1.300.9-2 1.600-2 3M12 19v.2"/>'],
    home: ["Nombres", "Names", '<circle cx="9" cy="8" r="3.400"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5a3.300 3.300 0 0 1 0 6.300M18 14c2.300.8 3.700 3 3.700 6"/>'],
    undo: ["Deshacer", "Undo", '<path d="M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-4"/>'],
    full: ["Pantalla completa", "Full screen", '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'],
    mute: ["Sonido", "Sound", '<path d="M4 9.500v5h4l5 4.500V5L8 9.500zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'],
    music: ["Música", "Music", '<path d="M9 17.500V6l10.500-2.300v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17" cy="15.200" r="2.500"/>'],
    still: ["Sin música", "No music", '<path d="M9 17.500V9M9 6l10.500-2.300v8.300M3.500 3.500l17 17"/><circle cx="6.500" cy="17.500" r="2.500"/>'],
    quiet: ["Sin sonido", "Muted", '<path d="M4 9.500v5h4l5 4.500V5L8 9.500zM17 9.500l5 5M22 9.500l-5 5"/>']
  };
  const ico = (k) => {
    const [a, b, d] = ICO[k === "mute" && S.mute ? "quiet" : k === "music" && !tunes() ? "still" : k];
    return `<button type="button" class="ico" data-do="${k}" title="${a} / ${b}" aria-label="${a} / ${b}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg></button>`;
  };
  const tools = (...a) => `<nav class="tools">${a.map(ico).join("")}</nav>`;
  const chips = (a, act) => `<div class="names">${a.map((i) => `<button type="button" class="chip" data-do="${act}" data-arg="${i}">${esc(S.people[i].n)}</button>`).join("")}</div>`;
  const who = (l) => l.w ? esc(l.w) : l.k ? bi("Derecha", "Right") : bi("Izquierda", "Left");
  const doorName = (id) => id === "F" ? ["Final", "Finale"] : isZap(id) ? [`Relámpago ${id[1]}`, `Lightning ${id[1]}`] : [`Ronda ${id}`, `Round ${id}`];
  const lastCall = () => !nextRound() || (named() ? free().length < 2 : left() < 2);
  const scraps = (C, n, s, cls = "") => `<div class="scraps ${cls}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${rnd(100)}%;background:${C[i % C.length]};animation-delay:${(Math.random() * s).toFixed(2)}s;--x:${rnd(24) - 12}vw;--r:${rnd(900) - 450}deg"></i>`).join("")}</div>`;
  const VIEW = {
    table() {
      const nx = nextRound(), f = free(), L = left(), B = { main: 1, c: "main big" }, end = lastCall();
      const cta = !L ? btn("end", "Ver el final", "See the ending", B) : end ? f.length === 1 ? btn("finale", `Último reto: ${esc(S.people[f[0]].n)}`, "Final challenge", B) : btn("finale", "Ir al final", "Finale", B) : lastDuel() ? btn("open", "Último duelo", "Last duel", { ...B, a: 20 }) : btn("open", `Ronda ${nx}`, `Round ${nx}`, { ...B, a: nx });
      const got = S.people.map((_, i) => i).filter((i) => S.people[i].g);
      return `<section class="table"><div class="wall">${cal ? "" : ART.ids.map((id) => {
        const l = S.log[id];
        return `<button type="button" class="hit${l ? " done" : ""}${!end && id == nx ? " next" : ""}" data-do="${id === "F" ? "finale" : "open"}" data-arg="${id}" aria-label="${doorName(id).join(" / ")}"${l ? " disabled" : ""}>${ART.stamp(id)}${l ? `<span class="by">${who(l)}</span>` : ""}</button>`;
      }).join("")}</div>
  <aside class="perf panel"><div class="paper"><div class="nums"><p><b>${L}</b>${bi("Quedan", "Left")}</p><p><b>${S.given}</b>${bi("Entregados", "Given")}</p></div>
  <div class="roll">${named() ? `<h2>${bi("Sin regalo", "No gift yet")}</h2>${chips(f, "flip")}${got.length ? `<h2>${bi("Ya tienen", "Got theirs")}</h2><div class="got">${chips(got, "flip")}</div>` : ""}` : `<p lang="es">Pasan al frente dos personas que aún no tengan regalo.</p><p lang="en">Two people without a gift step up.</p>`}</div>
  ${cta}${tools(...H.length ? ["undo"] : [], "home", "rules", "music", "mute", ...document.fullscreenEnabled ? ["full"] : [])}</div></aside></section>`;
    },
    preview() {
      const c = S.cur, r = R[c.id], s = isSolo();
      return `<section class="door"><div class="spot">${cal ? "" : `<div class="hole">${paper(r.t)}<i></i></div><div class="leaf">${ART.stamp(c.id, "back")}${ART.stamp(c.id)}</div>`}</div>${tools("table", "rules", "music", "mute")}
  <div class="topic"><div class="perf"><div class="paper"><p>${bi(...doorName(c.id))}</p><h1>${bi(...r.topic)}</h1></div></div></div>
  <div class="foot">${s && named() ? nm(0) : ""}${s && !c.sw ? btn("swap", "Cambiar tópico (1 vez)", "Switch topic (once)", { c: "big" }) : ""}${btn("accept", "Abrir la puerta", "Open the door", { c: "main big", main: 1 })}</div></section>`;
    },
    play() {
      const c = S.cur, r = R[c.id], s = isSolo(), st = P.st, f = P.first, done = st === "done", n = r.clock ? Math.max(0, Math.ceil(P.left / 1e3)) : 10, open = !r.clock && !r.sig;
      const col = (l, i) => `<div lang="${l}"><p class="say">${r.text[i]}</p><p class="cond"><b>${s ? i ? "Goal" : "Meta" : i ? "Winner" : "Gana"}</b>${(s ? r.solo : r.win)[i]}</p>${s ? "" : `<p class="cond v"><b>${r.note ? i ? "Note" : "Ojo" : i ? "Tie?" : "¿Empate?"}</b>${(r.note || r.tie)[i]}</p>`}${r.need && !done ? `<p class="cond n"><b>${i ? "You need" : "Necesitas"}</b>${r.need[i]}</p>` : ""}</div>`;
      const a = st === "draw" ? `<h2>${bi("¿A quién le toca?", "Who’s up?")}</h2>` : st === "ready" ? s ? "" : named() ? btn("pass", "Pasar el turno", "Pass the turn") : `<p>${bi("Pasan dos personas sin regalo.", "Two people without a gift step up.")}</p>` : done ? `<h2>${s ? bi("¿Lo logró?", "Did they make it?") : bi("¿Quién ganó?", "Who won?")}</h2>` : r.sig ? `<p>${S.mute ? bi("Sin sonido: miren la pantalla.", "Muted: watch the screen.") : r.tune ? bi("Atención a la música…", "Listen to the music…") : bi("Atención a la campana…", "Listen for the bell…")}</p>` : !open ? "" : `<p>${s ? bi("Cuando lo logre, toca su nombre.", "When they make it, tap their name.") : bi("Se juega hasta que alguien gane. Toca su nombre.", "Play until someone wins. Then tap their name.")}</p>`;
      const pl = (k) => {
        const cls = `pl ${k ? "b" : "a"}`, hit2 = done && f === k, act = done ? "award" : st === "run" && !r.sig ? "hit" : "";
        if (st === "draw") return `<div class="${cls}"><small>${bi("Sorteo", "Draw")}</small><div class="reel"><div class="strip"></div></div></div>`;
        return `<button type="button" class="${cls}${hit2 ? " first" : done ? " can" : ""}"${act ? ` data-do="${act}" data-arg="${k}"` : " disabled"}${hit2 ? " data-main" : ""}><small>${done ? s ? bi("Lo logró", "Made it") : bi("Gana", "Winner") : bi("Juega", "Playing")}${act ? `<kbd class="kb">${k ? "L" : "A"}</kbd>` : ""}</small>${nm(k)}</button>`;
      };
      const mid = done ? `<button type="button" class="knot v" data-do="redo">${s ? bi("Otra vez", "Try again") : bi("Otra vez", "Go again")}</button>` : st === "draw" ? `<button type="button" class="knot" data-do="skip" data-main aria-label="Terminar el sorteo / Finish the draw"><b>?</b></button>` : `<button type="button" class="knot" data-do="${st === "ready" ? "go" : "stop"}" data-main><b>${r.sig ? `<svg viewBox="0 0 24 24" aria-hidden="true">${SIGN[r.tune ? 1 : 0]}</svg>` : open ? s ? "!" : "VS" : n}</b>${st === "ready" ? bi("Empezar", "Start") : bi("Parar", "Stop")}</button>`;
      const t = performance.now(), now = done && P.rang && t - P.rang < 1200 ? r.sig || ["¡Tiempo!", "Time!"] : open && st === "run" && t - P.t0 < 500 ? ["¡Ya!", "Go!"] : null;
      return `<section class="play k-${st}${r.clock ? "" : " loose"}" style="--edge:${EDGE[r.t]}">${paper(r.t)}<i class="side t"></i><i class="side l"></i><i class="side r"></i><i class="side b"></i>
  <div class="perf"><div class="paper card"><header><div class="no">${ART.stamp(c.id)}</div><h1>${bi(...r.topic)}</h1>${tools("table", "rules", "music", "mute")}</header><div class="cols">${col("es", 0)}${col("en", 1)}</div><div class="ans">${a}</div></div></div>
  <div class="bar">${pl(0)}${string("l", n)}${mid}${string("r", n)}${s ? '<span class="pl b" style="visibility:hidden"></span>' : pl(1)}</div>${now ? `<div class="now${done ? r.sig ? " go2" : "" : " go2 quick"}" role="alert">${bi(...now)}</div>` : ""}${r.snow && st === "run" ? scraps(["#fff", "#fffefb", "#e4edff"], 46, 6.5, "flakes") : ""}</section>`;
    },
    result() {
      const l = S.last, id = S.cur.id, n0 = l.name ? esc(l.name) : "";
      const head = n0 ? [`¡Gana ${n0}!`, `${n0} wins!`] : l.solo ? ["¡Te lo ganaste!", "You earned it!"] : l.k ? ["¡Gana la derecha!", "Right side wins!"] : ["¡Gana la izquierda!", "Left side wins!"];
      const sub = left() ? ["Elige tu regalo.", "Pick your gift."] : ["El último regalo es tuyo.", "The last gift is yours."];
      return `<section class="res">${paper(R[id].t)}<div class="perf"><div class="paper won"><div>${ART.stamp(id)}</div><div><h1>${bi(...head)}</h1><p>${bi(...sub)}</p></div></div></div><div class="go">${btn("undo", "Deshacer", "Undo", { c: "big" })}${btn("next", "Seguir", "Continue", { c: "main big", main: 1 })}</div>${scraps(["#f2505f", "#ffc83d", "#2e74ea", "#f994cb", "#8fc63c", "#eeff9c"], 44, 1.4)}</section>`;
    },
    finale() {
      const L = left(), f = free(), box = (e, h) => `<article class="perf" style="--edge:${e}"><div class="paper in">${h}</div></article>`;
      return `<section class="fin solid"><div class="top"><h1>${L === 1 ? bi("Queda 1 regalo", "1 gift left") : bi(`Quedan ${L} regalos`, `${L} gifts left`)}</h1>${tools("rules", "music", "mute")}</div><div class="three">
  ${box("#ffb3bd", `<h2>${bi("Último reto", "Final challenge")}</h2><p>${bi("¿Sin regalo? Elige una puerta y cumple el reto. Se repite hasta lograrlo.", "No gift? Pick a door and do the challenge. Try until you make it.")}</p>${named() ? f.length ? chips(f, "solo") : `<p>${bi("Todos tienen regalo.", "Everyone has a gift.")}</p>` : btn("solo", "Jugar el último reto", "Play the final challenge", { a: -1, c: "main" })}`)}
  ${box("#eeff9c", `<h2>${bi("Rondas relámpago", "Lightning rounds")}</h2><p>${bi("Opcionales. Dos personas, un reto, un regalo.", "Optional. Two people, one challenge, one gift.")}</p><div class="bolts">${[1, 2, 3].map((i) => btn("open", `Relámpago ${i}`, `Lightning ${i}`, { a: "L" + i, off: !!S.log["L" + i] })).join("")}</div>`)}
  ${box("#ffe08a", `<h2>${bi("¿Sobra un paquete?", "One package left?")}</h2><ol><li>${bi("Primero, quien no tenga regalo: un reto y es suyo.", "First, anyone without a gift: one challenge and it’s theirs.")}</li><li>${bi("¿Todos tienen? Se juega en una ronda relámpago: gana una persona.", "Everyone has one? Play a lightning round for it: one person wins.")}</li><li>${bi("¿Sirve para toda la familia? Se abre y se comparte.", "Is it good for the whole family? Open it and share it.")}</li></ol>`)}
  </div><div class="go">${btn("table", "Volver al calendario", "Back to the calendar")}${H.length ? btn("undo", "Deshacer", "Undo") : ""}${btn("end", "Terminar", "Finish", { c: "main" })}</div></section>`;
    },
    solo() {
      const n = S.cur.solo, w = named() ? esc(S.people[n].n) : "";
      return `<section class="pickr solid"><div class="top"><h1>${w ? bi(`${w}, elige tu puerta`, `${w}, pick your door`) : bi("Elige tu puerta", "Pick your door")}</h1></div><div class="topics">${Array.from({ length: 20 }, (_, i) => i + 1).map((i) => `<button type="button" data-do="topic" data-arg="${i}">${ART.stamp(i)}<span class="tx">${bi(...R[i].topic)}</span></button>`).join("")}</div><div class="go">${btn("finale", "Volver", "Back")}</div></section>`;
    },
    end() {
      return `<section class="end"><h1>${left() ? bi("¡Gracias por jugar!", "Thanks for playing!") : bi("¡Se acabaron los regalos!", "All the gifts are out!")}</h1>${named() ? `<div class="got">${chips(S.people.map((_, i) => i).filter((i) => S.people[i].g), "none")}</div>` : ""}<div class="go">${btn("ask", "Nueva partida", "New game", { c: "main big" })}${btn("table", "Volver al calendario", "Back to the calendar", { c: "big" })}</div></section>`;
    }
  };
  const drawHome = () => {
    const n = S.people.length;
    $("#chips").innerHTML = S.people.map((p, i) => `<li><button type="button" class="chip"${p.g ? ' style="--c:#ffe08a"' : ""} data-do="drop" data-arg="${i}" aria-label="Quitar a ${esc(p.n)} / Remove ${esc(p.n)}">${esc(p.n)}&nbsp; ×</button></li>`).join("");
    $("#count").innerHTML = n ? bi(`${n} ${n === 1 ? "persona" : "personas"}`, `${n} ${n === 1 ? "person" : "people"}`) : bi("El calendario sortea los nombres.", "The calendar draws the names.");
    $("#sound").innerHTML = ico("music") + ico("mute") + (document.fullscreenEnabled ? ico("full") : "");
    $("#gifts").textContent = S.gifts;
    $("#start").innerHTML = begun() ? bi("Seguir jugando", "Keep playing") : bi("Empezar", "Start");
    $("#new").hidden = !begun();
    stack();
  };
  const area = (s) => {
    var _a2;
    const r = (_a2 = $(s, stage)) == null ? void 0 : _a2.getBoundingClientRect();
    return r && { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  const windows = (skip) => {
    const o = {};
    for (const id in S.log) if (id !== String(skip)) o[id] = R[id].t;
    return o;
  };
  const hits = () => {
    if (!cal || S.screen !== "table") return;
    stage.querySelectorAll(".hit,.by").forEach((e) => e.remove());
    const rc = cal.rects(area(".wall"));
    let h = "";
    for (const id of ART.ids) {
      const [x, y, w, hh] = rc[id], l = S.log[id];
      h += l ? `<span class="by" style="left:${x + w / 2}px;top:${y + hh * 0.77}px;max-width:${w * 1.12}px">${who(l)}</span>` : `<button type="button" class="hit" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px" data-do="${id === "F" ? "finale" : "open"}" data-arg="${id}" aria-label="${doorName(id).join(" / ")}"></button>`;
    }
    stage.firstElementChild.insertAdjacentHTML("beforeend", h);
  };
  const scene = (from) => {
    const s = S.screen, ms = (n) => still.matches || !from ? 0 : n;
    lights.classList.toggle("away", !["home", "table", "finale", "solo", "end"].includes(s));
    if (!cal) return;
    cal.size(innerWidth, innerHeight);
    if (s === "home" || s === "end") {
      cal.show(true);
      cal.doors(windows());
      cal.next(0);
      cal.home(ms(from === "table" ? 1200 : 0));
    } else if (s === "table") {
      const a = area(".wall"), nx = lastCall() ? left() ? "F" : 0 : nextRound(), ready = () => {
        if (S.screen === "table") {
          hits();
          cal.next(nx);
        }
      };
      cal.show(true);
      cal.doors(windows());
      cal.next(0);
      if (from === "result" && lastDoor && !still.matches) cal.leave(...lastDoor, a, 1300, ready);
      else cal.board(a, ms(["home", "preview", "end"].includes(from) ? 1200 : 0), ready);
    } else if (s === "preview") {
      const a = area(".spot");
      lastDoor = [S.cur.id, a];
      cal.show(true);
      cal.doors(windows(S.cur.id));
      cal.door(S.cur.id, a, ms(from === "table" ? 1100 : 0));
    } else cal.show(false);
  };
  const render = () => {
    var _a2;
    const from = prev === S.screen ? "" : prev, h = S.screen === "home";
    prev = S.screen;
    home.hidden = !h;
    stage.hidden = h;
    if (h) {
      stage.innerHTML = "";
      drawHome();
    } else stage.innerHTML = VIEW[S.screen]();
    document.body.dataset.on = S.screen;
    fit();
    save();
    drawn = performance.now();
    score();
    scene(from);
    if (!h) (_a2 = $("[data-main]", stage)) == null ? void 0 : _a2.focus({ preventScroll: true });
  };
  const span = document.createRange(), shrink = (e, least) => {
    e.style.fontSize = "";
    let s = parseFloat(getComputedStyle(e).fontSize);
    span.selectNodeContents(e);
    while (span.getBoundingClientRect().width > e.getBoundingClientRect().width + 0.2 && s > least) e.style.fontSize = (s *= 0.94) + "px";
  };
  const stack = () => document.querySelectorAll(".btn").forEach((b) => {
    b.classList.remove("st");
    const [x, y] = b.querySelectorAll(":scope>[lang]");
    if (y && y.offsetTop > x.offsetTop + 4) b.classList.add("st");
  });
  const fit = () => {
    const c = $(".card,.res", stage);
    if (c) {
      const set = (z) => c.style.setProperty("--z", z.toFixed(3)), ok = () => c.scrollHeight <= c.clientHeight + 1 && (!c.matches(".res") || c.firstElementChild.nextElementSibling.getBoundingClientRect().top >= 6);
      let hi = c.matches(".res") ? 1 : (P == null ? void 0 : P.z) || 1.45, lo = 0.5;
      set(hi);
      if (!ok()) {
        for (let i = 0; i < 7; i++) {
          const m = (lo + hi) / 2;
          set(m);
          ok() ? lo = m : hi = m;
        }
        set(hi = lo);
      }
      if (P && c.matches(".card")) P.z = hi;
    }
    stage.querySelectorAll(".pl .nm,.foot .nm").forEach((e) => shrink(e, 12));
    stack();
  };
  const goTo = (s) => {
    S.screen = s;
    render();
  };
  const blink = (fn) => {
    if (still.matches) return fn();
    flash.classList.add("on");
    setTimeout(() => {
      fn();
      requestAnimationFrame(() => flash.classList.remove("on"));
    }, 330);
  };
  const spin = () => {
    const f = free(), pool = shuffle((f.length > 1 ? f : S.people.map((_, i) => i)).map((i) => S.people[i].n)), me = P;
    const w = [0, 1].map((k) => {
      var _a2;
      const N = 26 + k * 12, a = Array.from({ length: N }, (_, i) => pool[(i + k * 3) % pool.length]);
      a[N - 1] = S.people[S.cur.pair[k]].n;
      if (a[N - 2] === a[N - 1] && pool.length > 1) a[N - 2] = (_a2 = pool.find((x) => x !== a[N - 1])) != null ? _a2 : a[N - 2];
      const el = $(`.pl.${k ? "b" : "a"} .strip`, stage);
      el.innerHTML = a.map((n) => `<span>${esc(n)}</span>`).join("");
      el.childNodes.forEach((e) => shrink(e, 11));
      return { el, N, ms: 2300 + k * 1200, i: 0, ok: 0 };
    });
    let t0 = 0;
    const step = () => {
      if (P !== me || P.st !== "draw" || S.screen !== "play") return;
      t0 || (t0 = performance.now());
      const t = P.skip || still.matches ? 1e9 : performance.now() - t0;
      let on = false;
      w.forEach((r, k) => {
        if (r.ok) return;
        const x = Math.min(1, t / r.ms), y = (1 - (1 - x) ** 3.4) * (r.N - 1);
        r.el.style.transform = `translateY(${-y * 100 / r.N}%)`;
        const i = Math.round(y);
        if (i !== r.i) {
          r.i = i;
          tone(560 + k * 120, 0.03, "square", 0.03);
        }
        if (x < 1) on = true;
        else {
          r.ok = 1;
          ding(k);
          r.el.parentNode.classList.add("hit2");
        }
      });
      if (on) requestAnimationFrame(step);
      else setTimeout(() => {
        if (P === me && P.st === "draw") {
          P.st = "ready";
          render();
        }
      }, still.matches ? 0 : 650);
    };
    setTimeout(step, still.matches ? 0 : P.quick ? 120 : 1150);
  };
  const startPlay = () => {
    if (!isSolo()) S.cur.pair = drawPair();
    P = newPlay(S.cur.id, 1);
    goTo("play");
    if (P.st === "draw") spin();
  };
  const respin = () => {
    S.cur.pair = drawPair(S.cur.pair);
    P.st = "draw";
    P.skip = 0;
    P.quick = 1;
    render();
    spin();
  };
  const bulbs = (n) => stage.querySelectorAll(".bulb").forEach((b) => b.classList.toggle("x", +b.dataset.k > n));
  const frame = () => {
    if (!P || P.st !== "run" || S.screen !== "play") return;
    const r = R[S.cur.id], el = stage.firstElementChild, l = P.left = 1e4 - (performance.now() - P.t0);
    if (r.sig) {
      if (1e4 - l >= P.at) return finish(null, 1);
      const b = Math.floor((1e4 - l) / 460);
      if (b !== P.b) {
        P.b = b;
        if (!r.tune && !tunes()) tone(b % 2 ? 247 : 196, 0.07, "triangle", 0.12);
      }
      return requestAnimationFrame(frame);
    }
    const n = Math.max(0, Math.ceil(l / 1e3));
    if (n !== P.n) {
      P.n = n;
      $(".knot b", el).textContent = n;
      bulbs(n);
      if (n && !tunes()) tick(n);
    }
    if (l <= 0) return finish(null, 1);
    requestAnimationFrame(frame);
  };
  const run = () => {
    const r = R[S.cur.id];
    P.st = "run";
    P.t0 = performance.now();
    P.n = 10;
    render();
    fight(r);
    if (!r.clock && !r.sig) {
      ding(1);
      setTimeout(() => {
        var _a2;
        return (_a2 = $(".quick", stage)) == null ? void 0 : _a2.remove();
      }, 900);
      return;
    }
    if (r.sig) {
      const [a, b] = r.wait || [3.2, 8.8];
      P.at = 1e3 * (a + Math.random() * (b - a));
    } else if (!tunes()) tick(10);
    requestAnimationFrame(frame);
  };
  const finish = (first, rang) => {
    if (fx === "run") MUSIC.cut(!R[S.cur.id].sig);
    fx = "";
    P.st = "done";
    P.first = first;
    P.rang = rang ? performance.now() : 0;
    if (rang) R[S.cur.id].sig ? bell() : buzz();
    render();
    if (rang) setTimeout(() => {
      var _a2;
      return (_a2 = $(".now", stage)) == null ? void 0 : _a2.remove();
    }, 1500);
  };
  const hit = (k) => {
    const r = R[S.cur.id];
    if (P.st !== "run" || r.sig || isSolo() && k) return;
    ding(k);
    P.left = 1e4 - (performance.now() - P.t0);
    if (r.clock) return finish(k);
    if (fx === "run") MUSIC.cut(true);
    fx = "";
    P.st = "done";
    P.first = k;
    award(k, 0.3);
  };
  const award = (k, wait) => {
    var _a2;
    if (P.st !== "done" || isSolo() && k) return;
    H.push([JSON.stringify(S), P]);
    if (H.length > 40) H.shift();
    const c = S.cur, s = isSolo(), w = named() ? S.people[s ? c.solo : c.pair[k]] : null;
    if (!s && named()) c.pair.forEach((i) => S.people[i].p++);
    if (!s || !S.log[c.id]) S.log[c.id] = { w: (_a2 = w == null ? void 0 : w.n) != null ? _a2 : null, k };
    S.given++;
    if (w) w.g++;
    S.last = { solo: s ? 1 : 0, k, name: w == null ? void 0 : w.n };
    yay(wait);
    goTo("result");
  };
  let sel = [];
  const sound = () => {
    save();
    audio();
    if (!tunes() && fx === "run" && (S.mute || !R[S.cur.id].tune)) {
      fx = "";
      MUSIC.cut();
    } else if (tunes() && !fx && S.screen === "play" && P.st === "run" && !R[S.cur.id].clock) fight(R[S.cur.id]);
    score();
    for (const k of ["music", "mute"]) document.querySelectorAll(`[data-do=${k}]`).forEach((b) => b.outerHTML = ico(k));
  };
  const pickView = () => {
    const f = free(), c = S.cur.pair, o = f.filter((i) => !c.includes(i)), use = o.length > 1 ? o : f;
    $("#pick").innerHTML = `<h2>${bi("¿Quiénes son los voluntarios?", "Who are the volunteers?")}</h2><div class="names">${use.map((i) => `<button type="button" class="chip" data-do="sel" data-arg="${i}" aria-pressed="${sel.includes(i)}">${esc(S.people[i].n)}</button>`).join("")}</div><div class="row">${btn("any", "Sortear otros dos", "Draw two more", { c: "main", main: 1 })}${btn("close", "Volver", "Go back")}</div>`;
  };
  const ACT = {
    gift(a) {
      S.gifts = Math.min(60, Math.max(1, S.given, S.gifts + +a));
      S.auto = 0;
      save();
      drawHome();
    },
    drop(a) {
      const p = S.people.splice(+a, 1)[0];
      if (p == null ? void 0 : p.g) S.given = Math.max(0, S.given - p.g);
      S.cur = null;
      H = [];
      if (S.auto && S.people.length > 1) S.gifts = S.people.length;
      save();
      drawHome();
    },
    begin() {
      addNames();
      goTo(begun() && !left() ? "end" : "table");
    },
    rules() {
      const d = $("#rules"), h = $("h2", d);
      h.setAttribute("autofocus", "");
      d.showModal();
      h.removeAttribute("autofocus");
      d.scrollTop = 0;
      stack();
    },
    close() {
      document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    },
    ask() {
      $("#ask").showModal();
      stack();
    },
    fresh() {
      ACT.close();
      const p = S.people.map((x) => ({ n: x.n, g: 0, p: 0 })), { gifts, auto, mute, nomusic } = S;
      S = { ...blank(), people: p, gifts, auto, mute, nomusic };
      H = [];
      P = null;
      goTo("home");
    },
    mute() {
      S.mute = S.mute ? 0 : 1;
      sound();
    },
    music() {
      S.nomusic = tunes() ? 1 : 0;
      if (!S.nomusic) S.mute = 0;
      sound();
    },
    full() {
      try {
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {
        });
      } catch (e) {
      }
    },
    home() {
      goTo("home");
    },
    table() {
      goTo("table");
    },
    finale() {
      goTo("finale");
    },
    end() {
      if (!left()) yay();
      goTo("end");
    },
    none() {
    },
    flip(a) {
      const p = S.people[+a];
      if (p.g) {
        p.g = 0;
        S.given = Math.max(0, S.given - 1);
      } else {
        p.g = 1;
        S.given++;
      }
      render();
    },
    open(a) {
      S.cur = { id: String(a), pair: [0, 1] };
      goTo("preview");
    },
    pass() {
      if (free().length > 2) {
        sel = [];
        pickView();
        $("#pick").showModal();
        stack();
      } else respin();
    },
    sel(a) {
      a = +a;
      sel = sel.includes(a) ? sel.filter((i) => i !== a) : [...sel, a];
      if (sel.length === 2) {
        S.cur.pair = sel;
        ACT.close();
        ding(1);
        render();
      } else pickView();
    },
    any() {
      ACT.close();
      respin();
    },
    accept() {
      if (busy) return;
      busy = 1;
      doorSound();
      const go = () => {
        busy = 0;
        startPlay();
        requestAnimationFrame(() => flash.classList.remove("on"));
      };
      stage.firstElementChild.classList.add("leaving");
      if (still.matches) go();
      else if (cal) cal.enter(S.cur.id, R[S.cur.id].t, () => flash.classList.add("on"), go);
      else {
        setTimeout(() => flash.classList.add("on"), 1500);
        setTimeout(go, 1900);
      }
    },
    skip() {
      P.skip = 1;
    },
    go() {
      run();
    },
    stop() {
      if (performance.now() - P.t0 > 500) {
        P.left = 1e4 - (performance.now() - P.t0);
        finish(null);
      }
    },
    hit(a) {
      hit(+a);
    },
    redo() {
      P = newPlay(S.cur.id);
      render();
    },
    award(a) {
      award(+a);
    },
    undo() {
      const h = H.pop();
      if (!h) return;
      S = JSON.parse(h[0]);
      P = h[1];
      render();
    },
    next() {
      const to = !left() ? "end" : isSolo() || isZap(S.cur.id) && lastCall() ? "finale" : "table";
      to === "finale" ? goTo(to) : blink(() => goTo(to));
    },
    solo(a) {
      S.cur = { id: "1", solo: +a, sw: 0, pair: [0, 1] };
      goTo("solo");
    },
    topic(a) {
      S.cur.id = String(a);
      goTo("preview");
    },
    swap() {
      S.cur.sw = 1;
      goTo("solo");
    }
  };
  const addNames = () => {
    const i = $("#name");
    i.value.split(/[,;\n\t]+/).map((s) => s.trim()).filter(Boolean).forEach((n) => S.people.push({ n: n.slice(0, 22), g: 0, p: 0 }));
    i.value = "";
    if (S.auto && S.people.length > 1) S.gifts = S.people.length;
    save();
    drawHome();
  };
  $("#addf").addEventListener("submit", (e) => {
    e.preventDefault();
    addNames();
    $("#name").focus();
  });
  $("#name").addEventListener("paste", (e) => {
    var _a2;
    const t = ((_a2 = e.clipboardData) == null ? void 0 : _a2.getData("text")) || "";
    if (/\n/.test(t)) {
      e.preventDefault();
      const i = $("#name");
      i.value = (i.value ? i.value + ", " : "") + t.replace(/[\r\n]+/g, ", ");
      addNames();
    }
  });
  document.addEventListener("click", (e) => {
    var _a2;
    const b = e.target.closest("[data-do]");
    if (!b || b.disabled || busy) return;
    if (e.detail > 1 && performance.now() - drawn < 350 && !home.contains(b)) return;
    (_a2 = ACT[b.dataset.do]) == null ? void 0 : _a2.call(ACT, b.dataset.arg);
  });
  for (const [t, on] of [["pointerover", 1], ["pointerout", 0], ["focusin", 1], ["focusout", 0]]) stage.addEventListener(t, (e) => {
    var _a2, _b2;
    const b = (_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, ".hit");
    if (b) cal == null ? void 0 : cal.hover(b.dataset.arg, on);
  });
  const TV = /\bTV\b|SMART-TV|SmartTV|GoogleTV|Tizen|Web0S|webOS|NetCast|BRAVIA|VIDAA|HbbTV|CrKey|Roku|\bAFT[A-Z]/i.test(navigator.userAgent);
  let pad = TV ? Infinity : 0;
  if (TV) document.body.classList.add("tv");
  const ARROW = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const steer = (dx, dy) => {
    var _a2;
    const d = $("dialog[open]"), root = d || (S.screen === "home" ? home : stage), all = [...root.querySelectorAll("button:not([disabled]),input")].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"), cur = all.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) {
      (_a2 = $("[data-main]", root) || $(".pl.a:not([disabled])", root) || all[0]) == null ? void 0 : _a2.focus();
      return;
    }
    const a = cur.getBoundingClientRect();
    let best = null, min = 1e9;
    for (const e of all) {
      if (e === cur) continue;
      const b = e.getBoundingClientRect(), ahead = dx ? dx * (b.left + b.right - a.left - a.right) / 2 : dy * (b.top + b.bottom - a.top - a.bottom) / 2, gap = dx > 0 ? b.left - a.right : dx < 0 ? a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom;
      if (ahead <= 4 || gap < -Math.min(dx ? a.width : a.height, dx ? b.width : b.height) * 0.6) continue;
      const off = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right), skew = dx ? Math.abs(b.top + b.bottom - a.top - a.bottom) / 2 : Math.abs(b.left + b.right - a.left - a.right) / 2, s = Math.max(0, gap) + off * 3 + skew * 0.3;
      if (s < min) {
        min = s;
        best = e;
      }
    }
    if (best) {
      best.focus({ preventScroll: true });
      best.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else if (dy) (d || document.scrollingElement).scrollBy(0, dy * innerHeight * 0.35);
  };
  const back = () => {
    if ($("dialog[open]")) return ACT.close();
    const s = S.screen;
    if (s === "table" || s === "end") goTo("home");
    else if (s === "play" ? P.st !== "run" : ["preview", "finale", "solo"].includes(s)) goTo("table");
  };
  document.addEventListener("keydown", (e) => {
    var _a2, _b2, _c;
    const k = e.key.toLowerCase(), go2 = ARROW[k];
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (["goback", "browserback", "back"].includes(k) || e.keyCode === 461 || e.keyCode === 10009) {
      if (S.screen === "home" && !$("dialog[open]")) return;
      e.preventDefault();
      return back();
    }
    if ((_b2 = (_a2 = e.target).closest) == null ? void 0 : _b2.call(_a2, "input")) {
      if (go2 && go2[1]) {
        e.preventDefault();
        pad = Infinity;
        steer(...go2);
      }
      return;
    }
    if (go2) {
      const now = performance.now();
      if (go2[0] < 1 || now < pad) {
        e.preventDefault();
        pad = go2[1] ? Infinity : Math.max(pad, now + 8e3);
        return steer(...go2);
      }
    }
    if (e.repeat) {
      if (k === " " || k === "enter") e.preventDefault();
      return;
    }
    const d = $("dialog[open]");
    if (!d && S.screen === "play" && (k === "a" || k === "l") && (P.st === "run" || P.st === "done")) {
      e.preventDefault();
      return (P.st === "run" ? hit : award)(k === "l" ? 1 : 0);
    }
    if (!d && k === "m") return ACT.music();
    if (!d && k === "s") return ACT.mute();
    if (!d && k === "f") return ACT.full();
    const fwd = k === "arrowright" || k === "pagedown", go = k === " " || k === "enter";
    if (fwd || go && !((_c = document.activeElement) == null ? void 0 : _c.matches("button"))) {
      const m = $("[data-main]", d || (S.screen === "home" ? home : stage));
      if (m) {
        e.preventDefault();
        m.click();
      }
    }
  });
  let still3;
  const awakePointer = () => {
    document.body.classList.remove("idle");
    clearTimeout(still3);
    still3 = setTimeout(() => document.body.classList.add("idle"), 3500);
  };
  addEventListener("mousemove", awakePointer);
  addEventListener("mousedown", awakePointer);
  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (P) P.z = 0;
      fit();
      if (cal && !busy) scene("");
    }, 120);
  });
  for (const d of document.querySelectorAll("dialog")) if (!d.showModal) {
    document.body.classList.add("nodialog");
    d.showModal = () => d.setAttribute("open", "");
    d.close = () => d.removeAttribute("open");
  }
  const boot = (d) => {
    var _a2, _b2, _c, _d;
    let s = d && d.v === 1 ? d : null;
    if (!s) try {
      s = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
    }
    if (s && s.v === 1) {
      S = { ...blank(), ...s };
      delete S.pot;
      delete S.seen;
      for (const id in S.log) if (S.log[id].v) delete S.log[id];
      if (((_a2 = S.last) == null ? void 0 : _a2.v) || ((_b2 = S.last) == null ? void 0 : _b2.ok) === 0) S.last = null;
    }
    if (S.screen === "play" || S.screen === "result" && !S.last) S.screen = S.cur ? "preview" : "table";
    if (!S.cur && ["preview", "result", "solo"].includes(S.screen)) S.screen = "table";
    document.body.classList.add("flat");
    render();
    Promise.race([(_d = (_c = document.fonts) == null ? void 0 : _c.load('40px "Caveat Brush"', "1")) != null ? _d : 0, new Promise((r) => setTimeout(r, 2500))]).catch(() => {
    }).then(() => new Promise((r) => setTimeout(r, 30))).then(() => {
      var _a3, _b3, _c2;
      cal = (_b3 = (_a3 = window.makeCalendar) == null ? void 0 : _a3.call(window, $("#cal"))) != null ? _b3 : null;
      if (!cal) {
        const t = (_c2 = window.paintTree) == null ? void 0 : _c2.call(window, 640, 941);
        if (t) {
          t.id = "tree";
          home.before(t);
        }
        return;
      }
      document.body.classList.remove("flat");
      if (S.screen === "play" || busy) scene("");
      else {
        prev = "";
        render();
      }
      setTimeout(() => $("#cal").classList.add("on"), 60);
    }).catch(() => {
      cal = null;
      document.body.classList.add("flat");
      if (S.screen !== "play") render();
    });
  };
  const hot = (_a = window.claude) == null ? void 0 : _a.hot;
  (_b = hot == null ? void 0 : hot.snapshot) == null ? void 0 : _b.call(hot, () => S);
  if (hot == null ? void 0 : hot.ready) hot.ready(boot);
  else boot(hot == null ? void 0 : hot.data);
  let lock;
  const awake = async () => {
    var _a2;
    try {
      lock = await ((_a2 = navigator.wakeLock) == null ? void 0 : _a2.request("screen"));
    } catch (e) {
    }
  };
  document.addEventListener("click", awake, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (lock && document.visibilityState === "visible") awake();
  });
}
