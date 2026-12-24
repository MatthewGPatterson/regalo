window.MUSIC = (() => {
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (s) => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(s);
    return 12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  };
  const TAU = Math.PI * 2, rnd = Math.random;
  const wave = (sr, sec, f) => {
    const y = new Float32Array(sr * sec | 0);
    for (let i = 0; i < y.length; i++) y[i] = f(i / sr, i);
    return y;
  };
  const GEN = {
    // plucked nylon string: a burst of noise that goes round a short loop and softens on every turn
    guitar(sr, m) {
      const f = hz(m), y = new Float32Array(sr * 2.2 | 0), P = sr / f - 0.5, N = Math.floor(P), fr = P - N, g = 10 ** (-3 / (f * (m < 52 ? 3.4 : 2.4))), at = (j) => j < 0 ? 0 : y[j];
      const e = new Float32Array(N);
      let lp = 0, sum = 0;
      for (let i = 0; i < N; i++) {
        lp += 0.38 * (rnd() * 2 - 1 - lp);
        e[i] = lp;
        sum += lp;
      }
      const k = N * 0.2 | 0;
      let pk = 0;
      for (let i = 0; i < N; i++) {
        y[i] = e[i] - sum / N - 0.75 * (e[(i - k + N) % N] - sum / N);
        pk = Math.max(pk, Math.abs(y[i]));
      }
      for (let i = 0; i < N; i++) y[i] *= 0.8 / pk;
      for (let i = N; i < y.length; i++) y[i] = g * ((1 - fr) * 0.5 * (at(i - N) + at(i - N - 1)) + fr * 0.5 * (at(i - N - 1) + at(i - N - 2)));
      return y;
    },
    box: (sr, m) => {
      const w = TAU * hz(m);
      return wave(sr, 1.9, (t) => 0.6 * Math.min(1, t * 700) * (Math.sin(w * t) * Math.exp(-2.6 * t) + 0.2 * Math.sin(2.003 * w * t) * Math.exp(-4.5 * t) + 0.28 * Math.sin(4.02 * w * t) * Math.exp(-9 * t) + 0.1 * Math.sin(8.9 * w * t) * Math.exp(-32 * t)));
    },
    // pan flute: a soft tone with breath around it
    flute(sr, m, sec) {
      const f = hz(m), r = 0.988, c = 2 * r * Math.cos(TAU * f / sr);
      let ph = 0, a = 0, b = 0;
      return wave(sr, sec + 0.16, (t) => {
        const vib = 1 + 45e-4 * Math.sin(31 * t) * Math.min(1, Math.max(0, (t - 0.22) * 4)), env = Math.min(1, t / 0.05) * (t < sec ? 1 : Math.exp(-(t - sec) * 32));
        ph += TAU * f * vib / sr;
        const z = rnd() * 2 - 1, v = z * 0.012 + c * a - r * r * b;
        b = a;
        a = v;
        return env * (0.5 * Math.sin(ph) + 0.07 * Math.sin(2 * ph) + 0.09 * Math.sin(3 * ph) + 0.45 * v + 0.06 * z * Math.exp(-22 * t));
      });
    },
    bass: (sr, m) => {
      const w = TAU * hz(m);
      return wave(sr, 1.2, (t) => 0.7 * Math.min(1, t * 160) * (Math.sin(w * t) * Math.exp(-2.6 * t) + 0.42 * Math.sin(2 * w * t) * Math.exp(-4.4 * t) + 0.15 * Math.sin(3 * w * t) * Math.exp(-7 * t)));
    },
    toll: (sr, m) => {
      const w = TAU * hz(m);
      return wave(sr, 4.2, (t) => 0.34 * Math.min(1, t * 400) * [[0.5, 0.5, 0.7], [1, 0.9, 1.1], [1.19, 0.6, 1.4], [1.5, 0.35, 1.9], [2, 0.6, 1.7], [2.52, 0.25, 3], [3.01, 0.2, 4]].reduce((s, [k, a, d]) => s + a * Math.sin(w * k * t) * Math.exp(-d * t), 0));
    },
    maraca: (sr) => {
      let p = 0;
      return wave(sr, 0.09, (t) => {
        const z = rnd() * 2 - 1, h = z - p;
        p = z;
        return 0.5 * h * (t < 0.014 ? t / 0.014 : Math.exp(-(t - 0.014) * 62));
      });
    },
    sleigh: (sr) => {
      let p = 0;
      return wave(sr, 0.3, (t) => {
        const z = rnd() * 2 - 1, h = z - p;
        p = z;
        return Math.exp(-13 * t) * (0.16 * h + 0.1 * (Math.sin(TAU * 4310 * t) + Math.sin(TAU * 5470 * t) + Math.sin(TAU * 6880 * t) + 0.7 * Math.sin(TAU * 8230 * t)));
      });
    },
    taiko: (sr) => {
      let ph = 0, lp = 0;
      return wave(sr, 1, (t) => {
        ph += TAU * (50 + 72 * Math.exp(-t * 26)) / sr;
        lp += 0.16 * (rnd() * 2 - 1 - lp);
        return Math.min(1, t * 900) * (0.86 * Math.sin(ph) * Math.exp(-4.6 * t) + 1.1 * lp * Math.exp(-46 * t));
      });
    },
    snare: (sr) => wave(sr, 0.16, (t) => 0.5 * (rnd() * 2 - 1) * Math.exp(-28 * t) + 0.3 * Math.sin(TAU * 185 * t) * Math.exp(-34 * t)),
    crash: (sr) => {
      let p = 0;
      return wave(sr, 2.4, (t) => {
        const z = rnd() * 2 - 1, h = z - p;
        p = z;
        return 0.42 * h * Math.min(1, t * 300) * Math.exp(-2.4 * t);
      });
    },
    swell: (sr) => {
      let p = 0;
      return wave(sr, 1.5, (t) => {
        const z = rnd() * 2 - 1, h = z - 0.7 * p;
        p = z;
        return 0.4 * h * (t / 1.5) ** 3;
      });
    },
    wood: (sr) => wave(sr, 0.07, (t) => 0.6 * Math.sin(TAU * 1650 * t) * Math.exp(-62 * t))
  };
  const A = "G4:1 G4:.5 G4:.5 G4:1 F#4:.5 G4:.5 A4:1.5 F#4:.5 D4:2 A4:1 A4:.5 B4:.5 C5:1 B4:.5 A4:.5 ", B = "B4:1.5 C5:.5 B4:.5 A4:.5 G4:1 D5:1.5 E5:.5 D5:.5 C5:.5 B4:1 D5:1.5 D5:.5 C#5:1.5 A4:.5 ";
  const NA = "D4:1 D4:.5 E4:.5 F4:.5 G4:.5 A4:1 A4:.5 A4:.5 Bb4:.5 G4:.5 A4:1 A4:.5 A4:.5 Bb4:.5 G4:.5 D5:1 A4:2 G4:1 A4:.5 Bb4:.5 C5:.5 Bb4:.5 A4:.5 G4:.5 F4:.5 G4:.5 A4:.5 F4:.5 G4:.5 F4:.5 E4:.5 F4:.5 G4:.5 E4:.5 F4:.5 E4:.5 D4:2 ", NB = "F#4:.5 A4:.5 D5:1 C#5:.5 B4:.5 C#5:1 A4:2 B4:1 A4:1.5 G4:.5 F#4:.5 G4:.5 A4:2 ", NC = "Bb4:1 Bb4:.5 Bb4:.5 Bb4:.5 Bb4:.5 A4:1 A4:2 G4:1 G4:1 G4:1 F#4:.5 G4:.5 A4:2 G4:1 G4:.5 G4:.5 G4:.5 G4:.5 F#4:1 F#4:2 E4:1 E4:1 E4:1 F#4:.5 E4:.5 D4:2 ";
  const JV = "G4:1 E5:1 D5:1 C5:1 G4:3 G4:.5 G4:.5 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:2 G5:2 ", JA = "E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 ", JC = JA + "E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 " + JA + "G5:1 G5:1 F5:1 D5:1 C5:4", JCH = "C:16 F:4 C:4 D7:4 G7:4 C:16 F:4 C:4 G7:4 C:4";
  const SONGS = {
    campana: {
      bpm: 104,
      style: "fiesta",
      lead: ["flute", "box"],
      mel: A + "B4:1.5 A4:.5 G4:2 " + A + "G4:1 -:.5 B4:.5 D5:1 -:.5 D5:.5 E5:.5 D5:.5 C5:.5 E5:.5 D5:1 -:.5 D5:.5 E5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 D5:.5 B4:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 G4:1 -:1 " + B + "D5:1.5 C5:.5 B4:.5 A4:.5 G4:1 " + B + "D5:1.5 C5:.5 B4:.5 A4:.5 G4:.5 B4:.5 D5:1 -:.5 D5:.5 E5:.5 D5:.5 C5:.5 E5:.5 D5:1 -:.5 D5:.5 E5:.5 D5:.5 E5:.5 F#5:.5 G5:.5 D5:.5 B4:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 G4:4",
      ch: "G:4 D7:8 G:4 G:4 D7:8 G:4 C:2 G:2 C:2 G:2 D7:2 G:2 G:8 D:2 A7:2 D7:2 G:2 G:8 D:2 A7:2 D7:2 G:2 G:2 C:2 G:2 C:2 G:2 D7:2 G:4"
    },
    noche: {
      bpm: 88,
      style: "waltz",
      lead: ["box"],
      mel: "G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6",
      ch: "C:12 G7:6 C:6 F:6 C:6 F:6 C:6 G7:6 C:6 C:3 G7:3 C:6"
    },
    cascabel: { bpm: 184, style: "fiesta", bells: 1, lead: ["box", "flute"], mel: JV + JC, ch: "C:12 F:8 G7:8 C:4 C:12 F:8 G7:8 C:4 " + JCH },
    nanita: { bpm: 108, style: "lull", lead: ["flute"], mel: NA + NA + NB + NB + NC + NC, ch: "Dm:12 Gm:3 Dm:3 A7:3 Dm:3 Dm:12 Gm:3 Dm:3 A7:3 Dm:3 D:3 A7:3 A7:3 D:3 D:3 A7:3 A7:3 D:3 Gm:3 D:3 Gm:3 D:3 A7:3 D:3 A7:3 D:3 Gm:3 D:3 Gm:3 D:3 A7:3 D:3 A7:3 D:3" },
    mundo: {
      bpm: 84,
      style: "hymn",
      lead: ["flute", "box"],
      mel: "C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4:1 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:1.5 C5:.5 C5:.5 B4:.5 A4:.5 G4:.5 G4:.75 F4:.25 E4:.5 C5:.5 C5:.5 B4:.5 A4:.5 G4:.5 G4:.75 F4:.25 E4:.5 E4:.5 E4:.5 E4:.5 E4:.5 E4:.25 F4:.25 G4:1.5 F4:.25 E4:.25 D4:.5 D4:.5 D4:.5 D4:.25 E4:.25 F4:1.5 E4:.25 D4:.25 C4:.5 C5:1 A4:.5 G4:.75 F4:.25 E4:.5 F4:.5 E4:1 D4:1 C4:2",
      ch: "C:4 C:1 G7:1 C:2 F:2 G7:2 C:14 G7:4 C:1 F:1 C:2 C:1 G7:1 C:2"
    },
    adeste: {
      bpm: 98,
      style: "hymn",
      lead: ["box"],
      mel: "-:3 G4:1 G4:2 D4:1 G4:1 A4:2 D4:2 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 G4:1 G4:2 F#4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 F#4:2 E4:1.5 D4:.5 D4:4 D5:2 C5:1 B4:1 C5:2 B4:2 A4:1 B4:1 G4:1 A4:1 F#4:1.5 E4:.5 D4:1 G4:1 G4:1 F#4:1 G4:1 A4:1 G4:2 D4:1 B4:1 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 B4:1 C5:1 B4:1 A4:1 G4:1 F#4:2 G4:1 C5:1 B4:2 A4:1.5 G4:.5 G4:4",
      ch: "G:8 D:4 G:4 G:2 D:2 Em:2 A7:2 D:4 D:2 A7:2 D:4 G:4 C:2 G:2 D:2 Em:1 A7:1 D:4 G:12 G:2 D:2 C:2 D:2 D:2 G:1 C:1 G:2 D7:2 G:4"
    }
  };
  const ORDER = ["campana", "noche", "cascabel", "nanita", "mundo", "adeste"];
  const chord = (c) => {
    const m = /^([A-G][#b]?)(m?)(7?)$/.exec(c), r = midi(m[1] + "3") % 12;
    return { r, t: [0, m[2] ? 3 : 4, 7, ...m[3] ? [10] : []].map((x) => (r + x) % 12) };
  };
  const near = (pc, low) => low + ((pc - low) % 12 + 12) % 12;
  const parse = (s) => s.trim().split(/\s+/).map((x) => {
    const [n, d] = x.split(":");
    return [n, +d];
  });
  const arrange = (g, speed = 1, gap = 1.4) => {
    const b = 60 / g.bpm / speed, E = [], hum = () => (rnd() - 0.5) * 0.012;
    let t = 0;
    for (const [n, d] of parse(g.mel)) {
      if (n !== "-") {
        const m = midi(n);
        if (g.lead.includes("flute")) E.push([t * b, "flute", m + 12, Math.max(0.12, d * b * 0.9), g.style === "lull" ? 0.3 : 0.25]);
        if (g.lead.includes("box")) E.push([t * b + hum(), "box", m + (g.lead[0] === "flute" ? 24 : 12), d * b, g.lead[0] === "box" ? 0.3 : 0.1]);
      }
      t += d;
    }
    const total = t;
    t = 0;
    for (const [c, d] of parse(g.ch)) {
      const k = chord(c), root = near(k.r, 36 + 4), fifth = near(k.t[2], 36 + 4), v = k.t.map((p) => near(p, 52)).sort((x, y) => x - y), up = [...v, v[0] + 12];
      for (let i = 0; i < d * 2; i++) {
        const at = (t + i / 2) * b, beat = t + i / 2;
        if (g.style === "fiesta") {
          if (beat % 2 === 0) E.push([at, "bass", beat % 4 === 0 ? root : fifth, b * 1.6, 0.42]);
          if (beat % 1 === 0 && beat % 2 === 1) v.forEach((m, j) => E.push([at + j * 0.011 + hum(), "guitar", m, b * 0.8, 0.27]));
          if (beat % 1 === 0.5 && beat % 4 > 2) v.slice(1).forEach((m, j) => E.push([at + j * 9e-3 + hum(), "guitar", m, b * 0.4, 0.15]));
          if (b > 0.45 || beat % 1 === 0) E.push([at + hum(), "maraca", 0, 0.1, beat % 2 === 1 ? 0.2 : beat % 1 ? 0.08 : 0.12]);
          if (g.bells && beat % 1 === 0) E.push([at, "sleigh", 0, 0.3, beat % 2 ? 0.05 : 0.09]);
        } else {
          const per = g.style === "waltz" ? 6 : g.style === "lull" ? 6 : 8, s = g.style === "lull" ? i : beat * 2 % per, p = g.style === "hymn" ? [0, 1, 2, 3, 2, 1, 2, 1] : [0, 1, 2, 3, 2, 1];
          if (g.style === "lull") {
            if (i % 2 === 0) {
              const q = i / 2 % 3;
              if (q === 0) E.push([at, "bass", root, b * 2.6, 0.3]);
              E.push([at + hum(), "guitar", up[[0, 2, 3][q] % up.length], b * 2, 0.36]);
            } else E.push([at + hum(), "guitar", up[1], b, 0.22]);
          } else {
            if (s === 0 || i === 0) E.push([at, "bass", root, b * 2.4, 0.3]);
            else if (g.style === "hymn" && s === 4) E.push([at, "bass", fifth, b * 1.8, 0.24]);
            E.push([at + hum(), "guitar", up[p[s % p.length] % up.length], b * 1.8, s === 0 ? 0.4 : 0.32]);
          }
        }
      }
      if (g.style !== "fiesta") v.slice(0, 3).forEach((m) => E.push([t * b, "pad", m + 12, d * b, 0.022]));
      t += d;
    }
    if (Math.abs(total - t) > 0.01) console.warn("music: melody and chords differ", g.mel.slice(0, 20), total, t);
    return { E: E.sort((x, y) => x[0] - y[0]), dur: total * b + gap };
  };
  const STAND = () => {
    const E = [[0, "toll", 43, 4, 0.34], [0, "pad", 43, 7.8, 0.05], [0, "pad", 50, 7.8, 0.03], [4, "pad", 51, 3.8, 0.022]];
    for (const t of [0, 2, 4, 6]) E.push([t, "taiko", 0, 0.6, 0.34], [t + 0.34, "taiko", 0, 0.5, 0.2]);
    for (const [t, m, v] of [[1, 62, 0.3], [1.5, 63, 0.26], [2, 62, 0.32], [3, 58, 0.2], [3.5, 57, 0.2], [4.5, 55, 0.28], [5, 58, 0.24], [5.5, 63, 0.3], [6, 62, 0.34], [6.12, 57, 0.2], [7.5, 54, 0.22]]) E.push([t, "guitar", m, 2, v]);
    return { E: E.sort((x, y) => x[0] - y[0]), dur: 8 };
  };
  const DUEL = (mode, n = 0) => {
    const E = [], sig = mode === "sig", open = mode === "open", up = open ? [0, 0, 0, 2, 2][n % 5] : 0;
    const bass = (open ? [43, 43, 41, 41, 39, 39, 38, 38] : [43, 43, 43, 41, 39, 38, 43, 36, 38, 38]).map((m) => m + up), third = (open ? [58, 58, 57, 57, 55, 55, 57, 54] : [58, 58, 58, 57, 55, 54, 58, 55, 57, 60]).map((m) => m + up), bars = bass.length;
    for (let k = 0; k < bars; k++) {
      const hot = sig ? 6 : !open ? k : n % 5 === 0 ? k : n % 5 === 3 ? k + 3 : 7, v = 0.5 + Math.min(9, open ? hot : k) * 0.055;
      for (const [d, m, l] of [[0, 70, 0.3], [1 / 3, 69, 0.14], [0.5, 70, 0.14], [2 / 3, 67, 0.28]].map(([d2, m2, l2]) => [d2, m2 + up, l2])) {
        E.push([k + d, "spic", m, l, 0.15 * v]);
        if (k > 1 || hot > 3) E.push([k + d, "spic", m - 12, l, 0.13 * v]);
        if (hot > 3) E.push([k + d, "box", m + 12, 0.6, 0.2 * v]);
        if (hot > 6) E.push([k + d, "spic", m + 12, l, 0.08 * v]);
      }
      E.push([k, "pad", bass[k], 0.96, k < 2 ? 0.05 : 0.085], [k, "bass", bass[k], 0.9, k < 2 ? 0.3 : 0.5]);
      if (k > 1) E.push([k, "pad", third[k], 0.96, 0.03], [k, "pad", 62 + up, 0.96, 0.024]);
      if (open && hot > 6 && k % 2 === 0) E.push([k, "horn", bass[k] + 24, 1.9, 0.05]);
      if (k < 2 && hot < 3) E.push([k, "taiko", 0, 0.7, 0.5], [k + 0.3, "taiko", 0, 0.5, 0.28]);
      else for (const [d, a] of hot > 5 ? [[0, 0.85], [1 / 3, 0.4], [0.5, 0.45], [2 / 3, 0.62], [5 / 6, 0.4]] : [[0, 0.75], [2 / 3, 0.45]]) E.push([k + d, "taiko", 0, 0.7, a]);
      E.push([k, "wood", 0, 0.1, 0.3], [k + 0.5, "wood", 0, 0.1, 0.14]);
      if (hot > 5) E.push([k, "horn", bass[k] + 12, 0.5, 0.07], [k, "horn", bass[k] + 19, 0.5, 0.05]);
    }
    if (open) {
      for (let i = 0; i < 6; i++) E.push([7.5 + i / 12, "snare", 0, 0.2, 0.06 + i * 0.03]);
      if (n % 5) E.push([0, "crash", 0, 2, 0.16]);
    } else if (!sig) {
      for (let i = 0; i < 24; i++) E.push([8 + i / 12, "snare", 0, 0.2, 0.05 + 0.26 * (i / 24) ** 1.6]);
      for (let i = 0; i < 6; i++) E.push([9 + i / 6 + 1 / 12, "taiko", 0, 0.5, 0.4 + i * 0.07]);
      E.push([8.5, "swell", 0, 1.5, 0.34]);
    }
    return { E: E.sort((x, y) => x[0] - y[0]), dur: bars };
  };
  const FINAL = () => ({ E: [[0, "taiko", 0, 1, 1], [0.02, "taiko", 0, 1, 0.7], [0, "crash", 0, 2.4, 0.3], ...[31, 43, 50, 55, 58, 62].map((m) => [0, m < 45 ? "horn" : "pad", m, 1.1, m < 45 ? 0.1 : 0.035]), [0, "toll", 55, 3, 0.22]], dur: 2 });
  let ac, out, room, timer = 0, ahead = 2.4;
  const bank = {}, live = /* @__PURE__ */ new Set();
  const setup = (ctx) => {
    ac = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 8;
    comp.attack.value = 2e-3;
    comp.release.value = 0.16;
    out = ctx.createGain();
    out.gain.value = 0.9;
    out.connect(comp).connect(ctx.destination);
    const sr = ctx.sampleRate, ir = ctx.createBuffer(2, sr * 1.7 | 0, sr);
    for (let c = 0; c < 2; c++) {
      let lp = 0;
      ir.getChannelData(c).set(wave(sr, 1.7, (t) => {
        lp += 0.3 * (rnd() * 2 - 1 - lp);
        return lp * Math.exp(-3.6 * t) * Math.min(1, t * 90);
      }));
    }
    const cv = ctx.createConvolver();
    cv.buffer = ir;
    room = ctx.createGain();
    room.gain.value = 0.55;
    room.connect(cv).connect(out);
  };
  const sound = (n, m, d) => {
    const key = n + m + (n === "flute" ? "/" + (d = Math.round(d * 20) / 20) : "");
    if (!bank[key]) {
      const y = GEN[n](ac.sampleRate, m, d), b = ac.createBuffer(1, y.length, ac.sampleRate);
      b.getChannelData(0).set(y);
      bank[key] = b;
    }
    return bank[key];
  };
  const strings = { pad: [900, 0.09, 0.3], spic: [2600, 8e-3, 0.07], horn: [1500, 0.03, 0.22] };
  const play = ([, n, m, d, v], t, dest) => {
    const g = ac.createGain();
    t = Math.max(t, ac.currentTime + 2e-3);
    g.connect(dest);
    if (strings[n]) {
      const [cut, att, rel] = strings[n], f = ac.createBiquadFilter(), e = t + Math.max(d, att + 0.01);
      f.type = "lowpass";
      f.Q.value = 0.7;
      f.frequency.setValueAtTime(n === "horn" ? cut * 0.5 : cut, t);
      if (n !== "pad") f.frequency.linearRampToValueAtTime(n === "horn" ? cut : cut * 0.5, e);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + att);
      g.gain.setValueAtTime(v, e);
      g.gain.linearRampToValueAtTime(0, e + rel);
      f.connect(g);
      for (const c of [-7, 6]) {
        const o = ac.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = hz(m);
        o.detune.value = c;
        o.connect(f);
        o.start(t);
        o.stop(e + rel + 0.02);
      }
      return;
    }
    const s = ac.createBufferSource();
    s.buffer = sound(n, m, d);
    s.connect(g);
    g.gain.setValueAtTime(v, t);
    if (n === "guitar" || n === "bass") {
      g.gain.setValueAtTime(v, t + d);
      g.gain.linearRampToValueAtTime(0, t + d + 0.12);
    }
    s.start(t);
  };
  const track = (next, vol, wet) => {
    const g = ac.createGain(), w = ac.createGain();
    g.gain.value = vol;
    w.gain.value = wet;
    g.connect(out);
    g.connect(w).connect(room);
    const T = { g, t0: ac.currentTime + 0.05, i: 0, b: next(), next };
    live.add(T);
    pump();
    if (!timer) timer = setInterval(pump, 350);
    return T;
  };
  const pump = () => {
    for (const T of live) for (let k = 0; k < 400; k++) {
      const e = T.b.E[T.i];
      if (e) {
        if (T.t0 + e[0] > ac.currentTime + ahead) break;
        if (T.t0 + e[0] > ac.currentTime - 0.1) play(e, T.t0 + e[0], T.g);
        T.i++;
      } else {
        T.t0 += T.b.dur;
        T.i = 0;
        if (!(T.b = T.next())) {
          live.delete(T);
          break;
        }
      }
    }
    if (!live.size && timer) {
      clearInterval(timer);
      timer = 0;
    }
  };
  const fade = (T, to, sec) => {
    const p = T.g.gain, n = ac.currentTime;
    p.cancelScheduledValues(n);
    p.setValueAtTime(p.value, n);
    p.linearRampToValueAtTime(to, n + sec);
  };
  const end = (T, sec) => {
    if (!T) return;
    live.delete(T);
    fade(T, 0, sec);
    setTimeout(() => T.g.disconnect(), sec * 1e3 + 120);
  };
  let bg = null, fx = null, level = 1, song = 0;
  return {
    use(ctx) {
      if (!ac) setup(ctx);
    },
    // carols in the background: on or off, and how loud
    carols(on) {
      if (on && !bg) {
        bg = track(() => arrange(SONGS[ORDER[song++ % ORDER.length]]), 0, 0.3);
        fade(bg, level, 1.2);
      } else if (!on && bg) {
        end(bg, 0.35);
        bg = null;
      }
    },
    level(x, sec) {
      level = x;
      if (bg) fade(bg, x, sec);
    },
    stand() {
      end(fx, 0.2);
      fx = track(STAND, 0, 0.5);
      fade(fx, 1.15, 0.8);
    },
    duel(mode) {
      end(fx, 0.06);
      let n = 0;
      fx = track(() => mode === "open" ? DUEL(mode, n++) : n++ ? null : DUEL(mode), 0.62, 0.28);
    },
    chair() {
      end(fx, 0.06);
      const g = { ...SONGS.cascabel, lead: ["flute", "box"], mel: JC, ch: JCH };
      fx = track(() => arrange(g, 1.16, 0), 1.25, 0.2);
    },
    cut(hit) {
      end(fx, hit ? 0.05 : 0.025);
      fx = null;
      if (hit) {
        let n = 0;
        track(() => n++ ? null : FINAL(), 0.6, 0.5);
      }
    },
    test: { SONGS, ORDER, arrange, STAND, DUEL, FINAL, track, ahead: (x) => ahead = x, chair: () => arrange({ ...SONGS.cascabel, lead: ["flute", "box"], mel: JC, ch: JCH }, 1.16, 0) }
  };
})();
