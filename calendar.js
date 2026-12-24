window.DOORS = (() => {
  const out = [], cw = 5, ch = 5.75, w = 4.35, h = 5.075;
  ART.ids.forEach((id, i) => out.push({ id, x: i % 6 * cw + (cw - w) / 2, y: Math.floor(i / 6) * ch + (ch - h) / 2, w, h, tilt: (i * 37 % 9 - 4) * 6e-3 }));
  return out;
})();
window.makeCalendar = (canvas) => {
  const T = window.THREE;
  if (!T) return null;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(864158);
  const W = 30, H = 23, FOV = 30, DEEP = 9, THICK = 0.3;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, 1, 0.08, 140);
  const X = (x) => x - W / 2, Y = (y) => H / 2 - y;
  let seed = 11;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const paint = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    return c;
  };
  const tex = (c) => {
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  const picture = (mat, svg, w, h, after) => {
    const img = new Image();
    img.onload = () => {
      mat.map = tex(paint(w, h, (g) => {
        g.drawImage(img, 0, 0, w, h);
        after == null ? void 0 : after(g, w, h);
      }));
      mat.color.set(16777215);
      mat.needsUpdate = true;
      dirty();
    };
    img.src = ART.uri(svg);
  };
  const lam = (o) => new T.MeshLambertMaterial(o);
  const grain = tex(paint(512, 512, (g, w, h) => {
    g.fillStyle = "#0d2f9e";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9e3; i++) {
      g.fillStyle = rand() < 0.5 ? "rgba(255,255,255,.028)" : "rgba(0,8,60,.05)";
      g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 2);
    }
  }));
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(0.09, 0.09);
  const ws = new T.Shape();
  ws.moveTo(-70, -50);
  ws.lineTo(70, -50);
  ws.lineTo(70, 50);
  ws.lineTo(-70, 50);
  ws.closePath();
  const inset = 0.2;
  for (const d of DOORS) {
    const p = new T.Path(), a = X(d.x + inset), b = X(d.x + d.w - inset), t = Y(d.y + inset), u = Y(d.y + d.h - inset);
    p.moveTo(a, t);
    p.lineTo(a, u);
    p.lineTo(b, u);
    p.lineTo(b, t);
    p.closePath();
    ws.holes.push(p);
  }
  const wall = new T.Mesh(new T.ShapeGeometry(ws), lam({ map: grain }));
  wall.receiveShadow = true;
  scene.add(wall);
  const starM = new T.MeshBasicMaterial({ color: 10337535, transparent: true, opacity: 0.55 }), starS = new T.Shape();
  starS.moveTo(0, 1);
  for (const [x, y] of [[1, 0], [0, -1], [-1, 0], [0, 1]]) starS.quadraticCurveTo(0.08 * Math.sign(x || starS.currentPoint.x), 0.08 * Math.sign(y || starS.currentPoint.y), x, y);
  const starG = new T.ShapeGeometry(starS, 4);
  for (let i = 0; i < 90; i++) {
    const x = (rand() - 0.5) * 80, y = (rand() - 0.5) * 48;
    if (Math.abs(x) < 16 && Math.abs(y) < 12.4) continue;
    const s = new T.Mesh(starG, starM);
    s.scale.setScalar(0.12 + rand() * 0.34);
    s.position.set(x, y, 0.02);
    scene.add(s);
  }
  const cutShape = (w, h, nx, ny, r) => {
    const s = new T.Shape(), px = w / nx, py = h / ny, q = Math.PI / 2;
    s.moveTo(0, 0);
    for (let i = 0; i < nx; i++) {
      const c = (i + 0.5) * px;
      s.lineTo(c - r, 0);
      s.absarc(c, 0, r, Math.PI, 0, true);
    }
    s.lineTo(w, 0);
    for (let i = 0; i < ny; i++) {
      const c = (i + 0.5) * py;
      s.lineTo(w, c - r);
      s.absarc(w, c, r, -q, q, true);
    }
    s.lineTo(w, h);
    for (let i = nx; i-- > 0; ) {
      const c = (i + 0.5) * px;
      s.lineTo(c + r, h);
      s.absarc(c, h, r, 0, Math.PI, true);
    }
    s.lineTo(0, h);
    for (let i = ny; i-- > 0; ) {
      const c = (i + 0.5) * py;
      s.lineTo(0, c + r);
      s.absarc(0, c, r, q, -q, true);
    }
    s.closePath();
    return s;
  };
  const sw = DOORS[0].w, sh = DOORS[0].h, stampG = new T.ExtrudeGeometry(cutShape(sw, sh, 10, 12, sw / 120 * 3.4), { depth: THICK, bevelEnabled: false, curveSegments: 6 });
  {
    const p = stampG.attributes.position, uv = stampG.attributes.uv, q = stampG.attributes.normal;
    for (let i = 0; i < p.count; i++) q.getZ(i) > 0.5 ? uv.setXY(i, clamp(p.getX(i) / sw, 4e-3, 0.996), clamp(p.getY(i) / sh, 4e-3, 0.996)) : uv.setXY(i, 0.012, 0.5);
  }
  const halo = paint(256, 256, (g) => {
    const q = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    q.addColorStop(0, "rgba(255,255,255,1)");
    q.addColorStop(0.5, "rgba(255,255,255,.4)");
    q.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });
  const haloT = tex(halo), knobG = new T.SphereGeometry(0.21, 24, 18), knobM = new T.MeshPhongMaterial({ color: 16766039, specular: 16777215, shininess: 90 });
  const doors = {};
  for (const d of DOORS) {
    const g = new T.Group();
    g.position.set(X(d.x), Y(d.y + d.h), 0.05);
    g.rotation.z = d.tilt;
    scene.add(g);
    const mat = lam({ color: new T.Color(ART.C[ART.paint[d.id]][1]) }), m = new T.Mesh(stampG, mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    const ink = ART.C[ART.paint[d.id]][2], label = ART.label(d.id);
    picture(mat, ART.stamp(d.id, "full", false), 540, 630, (c, w, h) => {
      c.fillStyle = ink;
      c.font = `${h * (d.id === "F" ? 30 : 37) / 140}px "Caveat Brush",cursive`;
      c.textAlign = "center";
      c.fillText(label, w / 2, h * 41 / 140);
    });
    const k = new T.Mesh(knobG, knobM);
    k.position.set(d.w - 0.34, d.h * 0.47, THICK + 0.13);
    k.castShadow = true;
    g.add(k);
    const glow = new T.Mesh(new T.PlaneGeometry(d.w * 1.9, d.h * 1.8), new T.MeshBasicMaterial({ map: haloT, color: 15663004, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
    glow.position.set(X(d.x + d.w / 2), Y(d.y + d.h / 2), 0.03);
    glow.visible = false;
    scene.add(glow);
    doors[d.id] = { ...d, g, glow, cx: X(d.x + d.w / 2), cy: Y(d.y + d.h / 2), want: 0, lift: 0, hover: 0 };
  }
  const treeM = new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.02 }), tree = new T.Mesh(new T.PlaneGeometry(17, 25), treeM);
  tree.position.set(25.5, -2.2, 3);
  scene.add(tree);
  treeM.map = tex(window.paintTree(820, 1206));
  scene.add(new T.HemisphereLight(16777215, 11451647, 0.72));
  const sun = new T.DirectionalLight(16774368, 0.56);
  sun.position.set(-13, 17, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -8e-4;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 17, bottom: -17, near: 5, far: 75 });
  scene.add(sun);
  const inside = new T.PointLight(16777215, 0, 17, 1.1), spill = new T.PointLight(16776166, 0, 15, 1.4);
  scene.add(inside, spill);
  const lining = {};
  for (const k in ART.papers) {
    lining[k] = lam({ color: 4167671, side: T.BackSide });
    picture(lining[k], ART.lining(k), 512, 512);
  }
  const white = new T.MeshBasicMaterial({ color: 16777215, side: T.BackSide }), none = new T.MeshBasicMaterial({ visible: false }), dark = lam({ color: 663664, side: T.BackSide });
  const giftM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false });
  picture(giftM, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="300" height="300">${ART.D.gift}</svg>`, 300, 300);
  const giftG = new T.PlaneGeometry(2.7, 2.7);
  const room = (d, depth, side, back) => {
    const m = new T.Mesh(new T.BoxGeometry(d.w - 2 * inset, d.h - 2 * inset, depth), [side, side, side, side, none, back]);
    m.position.set(d.cx, d.cy, -depth / 2);
    m.receiveShadow = true;
    return m;
  };
  let tunnel = null, flare = null;
  const clearTunnel = () => {
    if (tunnel) {
      scene.remove(tunnel, flare);
      tunnel.geometry.dispose();
      flare.geometry.dispose();
      tunnel = flare = null;
      inside.intensity = spill.intensity = 0;
    }
  };
  const open = {};
  const setOpen = (log) => {
    var _a, _b;
    for (const id in doors) {
      const d = doors[id], e = log[id] || "";
      if ((((_a = open[id]) == null ? void 0 : _a.kind) || "") === e) continue;
      if (open[id]) {
        scene.remove(open[id].m);
        (_b = open[id].m.children[0]) == null ? void 0 : _b.removeFromParent();
        open[id].m.geometry.dispose();
        delete open[id];
      }
      if (e) {
        const s = e === "vacant" ? dark : lining[e], m = room(d, 1.7, s, s);
        if (e !== "vacant") {
          const p = new T.Mesh(giftG, giftM);
          p.position.set(0, 0.25, 0.1);
          m.add(p);
        }
        scene.add(m);
        open[id] = { m, kind: e };
      }
      d.g.visible = !e;
      d.g.rotation.y = 0;
    }
    renderer.shadowMap.needsUpdate = true;
    dirty();
  };
  let vw = 1, vh = 1, cam = { x: 0, y: 0, z: 50, tx: 0, ty: 0, sx: 0.5, sy: 0.5, roll: 0, fov: FOV, bx: 25.5, by: -2.2 }, busy = null, need = true, live = true, raf = 0, drift = false, pulse = null;
  const tan = Math.tan(FOV * Math.PI / 360);
  const place = (c) => {
    const w = Math.max(1, vw), h = Math.max(1, vh);
    camera.fov = c.fov;
    camera.aspect = w / h;
    camera.position.set(c.x, c.y, c.z);
    camera.up.set(Math.sin(c.roll), Math.cos(c.roll), 0);
    camera.lookAt(c.tx, c.ty, c.z < 2 ? c.z - 10 : 0);
    tree.position.x = c.bx;
    tree.position.y = c.by;
    camera.setViewOffset(w, h, (0.5 - c.sx) * w, (0.5 - c.sy) * h, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  const lerp = (a, b, t) => {
    const o = {};
    for (const k in b) o[k] = mix(a[k], b[k], t);
    return o;
  };
  const at = (r) => ({ sx: (r.x + r.w / 2) / vw, sy: (r.y + r.h / 2) / vh });
  const VIEW = {
    // wide screens: the wall sits below the title and its first row peeks in; tall screens: the whole wall stands above the title
    home: () => {
      if (vh >= vw) return { x: 9, y: -7, z: 73 / (2 * tan), tx: vw / vh > 0.7 ? 10 : 12.5, ty: -11.3, sx: 0.5, sy: 0.318, roll: 0, fov: FOV, bx: 24.6, by: 0.8 };
      const seen = 30.3 * vh / (0.655 * vw), z = seen / (2 * tan), sy = 0.855 + 11.16 / seen, up = (at2) => (sy - at2) * seen * (z - 3) / z;
      return { x: 0, y: 0, z, tx: 0, ty: 0, sx: 0.3475, sy, roll: 0, fov: FOV, bx: 24.2, by: Math.min(up(0.285) - 10.05, up(1.02) + 12.5) };
    },
    board: (r) => ({ x: 0, y: 0, z: Math.max((H + 0.3) / (2 * tan) * vh / r.h, (W + 0.3) / (2 * tan) * vh / r.w), tx: 0, ty: 0, ...at(r), roll: 0, fov: FOV, bx: 25.5, by: -2.2 }),
    door: (id, r) => {
      const d = doors[id];
      return { x: d.cx - 1.6, y: d.cy - 1.7, z: THICK + Math.max(d.h / (2 * tan) * vh / r.h, d.w / (2 * tan) * vh / r.w), tx: d.cx, ty: d.cy, ...at(r), roll: 0, fov: FOV, bx: 25.5, by: -2.2 };
    }
  };
  let power = /\bTV\b|SMART-TV|Tizen|Web0S|webOS|NetCast|BRAVIA|VIDAA|HbbTV|CrKey|\bAFT[A-Z]/i.test(navigator.userAgent) ? 0.75 : 1, last = 0, slow = 0, crisp = true;
  const sharp = (full) => {
    crisp = full || power === 1;
    renderer.setPixelRatio((full ? 1 : power) * Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / (vw * vh))));
    renderer.setSize(vw, vh, false);
  };
  const pace = (t) => {
    const d = t - last;
    last = t;
    if (d > 45 && d < 400) {
      if (++slow > 14 && power > 0.55) {
        power *= 0.75;
        slow = 0;
        sharp();
      }
    } else if (slow > 0) slow -= 0.5;
  };
  const dirty = () => {
    need = true;
    if (live && !raf) raf = requestAnimationFrame(loop);
  };
  const loop = () => {
    var _a;
    raf = 0;
    if (!live) return;
    const t = performance.now();
    let again = !!busy;
    if (busy) {
      const b = busy, k = clamp((t - b.t0) / b.ms);
      b.step(k, t - b.t0);
      need = true;
      if (k >= 1) {
        if (busy === b) busy = null;
        (_a = b.done) == null ? void 0 : _a.call(b);
      }
    }
    for (const id in doors) {
      const d = doors[id], up = d.want || d.hover ? 1 : 0;
      if (Math.abs(up - d.lift) > 4e-3) {
        d.lift = mix(d.lift, up, 0.2);
        d.g.position.z = 0.05 + d.lift * 0.5;
        renderer.shadowMap.needsUpdate = need = again = true;
      }
      if (d.want === 1) {
        const a = t / 1e3 % 2.4;
        const idle = power < 1;
        d.g.rotation.z = d.tilt + (a < 0.9 && !idle ? Math.sin(a / 0.9 * Math.PI * 5) * 0.045 * (1 - a / 0.9) : 0);
        d.glow.visible = true;
        d.glow.material.opacity = idle ? 0.65 : 0.5 + 0.3 * Math.sin(t / 380);
        need = true;
        if (!idle) again = true;
      } else if (d.glow.visible && d.want !== 2) {
        d.glow.visible = false;
        d.g.rotation.z = d.tilt;
        need = true;
      }
    }
    if (drift && power === 1) {
      const a = t / 5200;
      place({ ...cam, x: cam.x + Math.sin(a) * 1.5, y: cam.y + Math.cos(a * 0.8) * 0.9 });
      need = again = true;
    } else place(cam);
    if (again && crisp && power < 1) {
      sharp(false);
      need = true;
    } else if (!again && !crisp) {
      sharp(true);
      need = true;
    }
    if (need) {
      need = false;
      renderer.render(scene, camera);
    }
    if (again) pace(t);
    else last = 0;
    if (again && live && !raf) raf = requestAnimationFrame(loop);
  };
  const tween = (ms, step, done) => {
    busy = { t0: performance.now(), ms, step, done };
    dirty();
  };
  const go = (view, ms, done) => {
    const a = { ...cam };
    drift = false;
    if (!ms) {
      cam = view;
      busy = null;
      dirty();
      done == null ? void 0 : done();
      return;
    }
    tween(ms, (k) => {
      cam = lerp(a, view, ease(k));
    }, done);
  };
  return {
    size(w, h) {
      if (w === vw && h === vh) return;
      vw = w;
      vh = h;
      sharp(true);
      dirty();
    },
    show(on) {
      live = on;
      if (on) dirty();
    },
    doors: setOpen,
    next(id) {
      for (const k in doors) doors[k].want = k === String(id) ? 1 : 0;
      dirty();
    },
    hover(id, on) {
      if (doors[id]) {
        doors[id].hover = on;
        dirty();
      }
    },
    home(ms) {
      clearTunnel();
      go(VIEW.home(), ms, () => {
        drift = true;
        dirty();
      });
    },
    board(r, ms, done) {
      clearTunnel();
      go(VIEW.board(r), ms, done);
    },
    door(id, r, ms, done) {
      for (const k in doors) doors[k].want = 0;
      go(VIEW.door(id, r), ms, done);
    },
    /* the stamp glows, swings towards you, and the camera goes through the box into the white */
    enter(id, paper, onWhite, onEnd) {
      const d = doors[id];
      clearTunnel();
      drift = false;
      d.g.visible = true;
      if (open[id]) open[id].m.visible = false;
      tunnel = room(d, DEEP, lining[paper], white);
      flare = new T.Mesh(new T.PlaneGeometry(d.w * 1.9, d.h * 1.9), new T.MeshBasicMaterial({ map: haloT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
      flare.position.set(d.cx, d.cy, -DEEP + 0.4);
      scene.add(tunnel, flare);
      inside.position.set(d.cx, d.cy, -DEEP + 1.8);
      spill.position.set(d.cx + 0.6, d.cy, 2.4);
      d.want = 2;
      d.glow.visible = true;
      const a = { ...cam }, end = 2900;
      let whited = false;
      const near = { ...a, x: d.cx + 0.5, y: d.cy, tx: d.cx, ty: d.cy, z: a.z * 0.7, sx: 0.5, sy: 0.5 };
      tween(end, (k, ms) => {
        const swing = ease(clamp((ms - 520) / 1350));
        d.g.rotation.y = -swing * 2.2;
        d.g.rotation.z = d.tilt * (1 - swing);
        d.glow.material.opacity = 0.85 * clamp(ms / 300) * (1 - clamp((ms - 900) / 500));
        inside.intensity = 1.1 * clamp((ms - 560) / 600);
        spill.intensity = 1.15 * Math.sin(Math.PI * clamp((ms - 560) / 1900));
        cam = lerp(a, near, ease(clamp((ms - 200) / 1600)));
        const q = clamp((ms - 1500) / 1400);
        if (q > 0) {
          const f = q * q * q * 0.55 + q * q * 0.45;
          cam.z = mix(cam.z, -DEEP + 1.4, f);
          cam.x = mix(cam.x, d.cx, q);
          cam.fov = FOV + 20 * q;
        }
        renderer.shadowMap.needsUpdate = true;
        if (!whited && ms > end - 360) {
          whited = true;
          onWhite == null ? void 0 : onWhite();
        }
      }, () => {
        d.want = 0;
        d.glow.visible = false;
        d.g.rotation.set(0, 0, d.tilt);
        if (open[id]) {
          open[id].m.visible = true;
          d.g.visible = false;
        }
        clearTunnel();
        onEnd == null ? void 0 : onEnd();
      });
    },
    /* start in front of a stamp and step back until the whole wall shows */
    leave(id, r1, r2, ms, done) {
      clearTunnel();
      cam = VIEW.door(id, r1);
      go(VIEW.board(r2), ms, done);
    },
    /* where each stamp sits on the page, in px, with the camera on the board */
    rects(r) {
      place(VIEW.board(r));
      const v = new T.Vector3(), px = (x, y) => {
        v.set(X(x), Y(y), THICK).project(camera);
        return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh];
      }, out = {};
      for (const d of DOORS) {
        const [x1, y1] = px(d.x, d.y), [x2, y2] = px(d.x + d.w, d.y + d.h);
        out[d.id] = [x1, y1, x2 - x1, y2 - y1];
      }
      place(cam);
      return out;
    }
  };
};
window.paintTree = (W, H) => {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  let seed = 5;
  const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  g.lineCap = "round";
  const mid = W / 2, top = H * 0.1, bot = H * 0.97, tiers = 11;
  g.fillStyle = "#0a1c4d";
  g.fillRect(mid - W * 0.03, H * 0.86, W * 0.06, H * 0.14);
  for (let i = tiers - 1; i >= 0; i--) {
    const f = i / (tiers - 1), y0 = top + (bot - top) * (0.02 + f * 0.78), half = W * (0.05 + 0.44 * f ** 0.92), drop = H * (0.075 + 0.07 * f), n = 26 + Math.round(f * 60);
    for (let b = 0; b < n; b++) {
      const a = (b / (n - 1) * 2 - 1) * (0.94 + R() * 0.1), x1 = mid + a * half * (0.86 + R() * 0.2), y1 = y0 + drop * (1.05 - 0.34 * a * a) + R() * H * 0.018, x0 = mid + a * half * 0.12, y0b = y0 - drop * 0.18, lit = 0.5 + 0.5 * -a;
      for (let k = 0; k < 17; k++) {
        const t = 0.08 + k / 17 * 0.95, bx = x0 + (x1 - x0) * t, by = y0b + (y1 - y0b) * t ** 1.35, dir = Math.atan2(y1 - y0b, x1 - x0);
        for (const s of [-1, 1]) {
          const an = dir + s * (0.55 + R() * 0.5), len = W * (0.012 + 0.021 * (1 - t * 0.55)) * (0.7 + R() * 0.7), L = 13 + 17 * t + 11 * lit * R() + (R() < 0.06 ? 16 : 0);
          g.strokeStyle = `hsl(${206 + R() * 16} ${62 - t * 14}% ${L}%)`;
          g.lineWidth = W * (22e-4 + R() * 22e-4);
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(an) * len, by + Math.sin(an) * len);
          g.stroke();
        }
      }
    }
  }
  const glow = (x, y, r, col) => {
    const q2 = g.createRadialGradient(x, y, 0, x, y, r * 5);
    q2.addColorStop(0, col + "cc");
    q2.addColorStop(0.25, col + "55");
    q2.addColorStop(1, col + "00");
    g.fillStyle = q2;
    g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    g.fillStyle = "#fffbe8";
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  const cols = ["#fff0b0", "#eeff9c", "#ffb7dc", "#9fd0ff", "#fff0b0"];
  for (let i = 0; i < 92; i++) {
    const f = R() ** 0.7, y = top + (bot - top) * (0.07 + f * 0.8), h = W * 0.43 * f;
    glow(mid + (R() * 2 - 1) * h * 0.95, y, W * (32e-4 + R() * 32e-4), cols[R() * 5 | 0]);
  }
  for (const [u, f, r, a, b] of [[-0.5, 0.34, 0.034, "#ff8fb8", "#c2185b"], [0.42, 0.28, 0.03, "#eeff9c", "#9bbf2a"], [0.62, 0.56, 0.038, "#ffa08f", "#dc2f45"], [-0.3, 0.6, 0.032, "#a9d4ff", "#2e74ea"], [-0.72, 0.76, 0.038, "#eeff9c", "#9bbf2a"], [0.12, 0.8, 0.04, "#ffb7dc", "#d63c8c"], [0.7, 0.84, 0.032, "#a9d4ff", "#2e74ea"], [0.06, 0.42, 0.026, "#ffe27a", "#f59a16"]]) {
    const y = top + (bot - top) * (0.07 + f * 0.8), x = mid + u * W * 0.43 * f, q2 = W * r, z = g.createRadialGradient(x - q2 * 0.35, y - q2 * 0.4, q2 * 0.1, x, y, q2);
    z.addColorStop(0, "#fff");
    z.addColorStop(0.25, a);
    z.addColorStop(1, b);
    g.fillStyle = "#ffd457";
    g.fillRect(x - q2 * 0.22, y - q2 * 1.25, q2 * 0.44, q2 * 0.4);
    g.fillStyle = z;
    g.beginPath();
    g.arc(x, y, q2, 0, 7);
    g.fill();
  }
  g.save();
  g.translate(mid, top * 0.98);
  const st = W * 0.068;
  const q = g.createRadialGradient(0, 0, 0, 0, 0, st * 2.6);
  q.addColorStop(0, "#eeff9caa");
  q.addColorStop(1, "#eeff9c00");
  g.fillStyle = q;
  g.fillRect(-st * 3, -st * 3, st * 6, st * 6);
  g.fillStyle = "#eeff9c";
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? st * 0.46 : st;
    g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.lineJoin = "round";
  g.lineWidth = st * 0.16;
  g.strokeStyle = "#eeff9c";
  g.fill();
  g.stroke();
  g.restore();
  return c;
};
