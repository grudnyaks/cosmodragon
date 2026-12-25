// Топотуния: семь самостоятельных механик о силе, весе и бережном строительстве.
// Обучение — движением и реакцией мира, без облаков с длинными инструкциями.
'use strict';
(function () {
  const ID = BULL_PLANET.id;
  const GOLD = '#ffd23f', ORANGE = '#ff9a3c', BLUE = '#7ee8ff', GREEN = '#41d982';
  const clamp = M.clamp;
  const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
  const norm4 = n => (n % 4 + 4) % 4;

  function game(key, mode, title, def) {
    def.noDragon = true; def.sfWorld = ID; def.sfMode = mode; def.decor = true;
    def.say = def.say || '';
    def.title = title;
    def.icon = function (ctx, t) { gameIcon(ctx, key, t || 0); };
    MG.game(key, def);
  }
  function header(ctx, sc, k) {
    ctx.save();
    Art.rr(ctx, 398, 21, 484, 62, 28); ctx.fillStyle = 'rgba(29,22,62,0.76)'; ctx.fill();
    UI.text(ctx, sc.title || '', 640, 45, 23, '#fff3c0', 'center', true);
    Art.rr(ctx, 433, 65, 414, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    if (k > 0) { Art.rr(ctx, 433, 65, 414 * clamp(k, 0, 1), 8, 4); ctx.fillStyle = GOLD; ctx.fill(); }
    ctx.restore();
  }
  function actor(ctx, sc, x, y, s, o) {
    Starfrontier.drawCharacter(ctx, ID, x == null ? 150 : x, y == null ? 625 : y, s || 0.36, G.t,
      Object.assign({ happy: sc.won, solid: true }, o || {}));
  }
  function pop(x, y, color, n) {
    Sound.chime(0.9 + Math.random() * 0.25);
    G.burst(x, y, { kind: 'star', n: n || 12, colors: [color || GOLD, '#ffffff'], speed: 145 });
  }
  function hand(ctx, a, b, t) {
    const phase = (t * 0.55) % 1, k = phase < 0.72 ? G.ease.inOutQuad(phase / 0.72) : 1;
    const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
    ctx.save(); ctx.globalAlpha = phase > 0.86 ? (1 - phase) / 0.14 : 0.78;
    ctx.setLineDash([7, 10]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x, y, 23 + Math.sin(t * 5) * 2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.26)'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 7, y + 13); ctx.lineTo(x + 23, y + 40); ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
  function stone(ctx, x, y, r, color, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9, rr = r * (0.9 + 0.08 * Math.sin(i * 4.7));
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.82;
      if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = color || '#81758c'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#514760'; ctx.stroke();
    Art.ell(ctx, -r * 0.2, -r * 0.25, r * 0.35, r * 0.16, 'rgba(255,255,255,0.18)', -0.25); ctx.restore();
  }
  function drop(ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -30);
    ctx.bezierCurveTo(-8, -12, -25, 5, -23, 18); ctx.bezierCurveTo(-20, 43, 20, 43, 23, 18);
    ctx.bezierCurveTo(25, 5, 8, -12, 0, -30); ctx.fillStyle = color || BLUE; ctx.fill();
    Art.ell(ctx, -7, 12, 5, 10, 'rgba(255,255,255,0.55)', 0.4); ctx.restore();
  }
  function sun(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 0.12);
    for (let i = 0; i < 10; i++) { ctx.save(); ctx.rotate(i * Math.PI / 5); Art.rr(ctx, -4, -51, 8, 22, 4); ctx.fillStyle = GOLD; ctx.fill(); ctx.restore(); }
    Art.ell(ctx, 0, 0, 32, 32, '#fff3a0'); ctx.lineWidth = 4; ctx.strokeStyle = ORANGE; ctx.stroke(); ctx.restore();
  }
  function cloud(ctx, x, y, s, raining, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const q of [[-29, 5, 25], [-8, -10, 32], [22, -4, 28], [38, 10, 20], [4, 15, 36]]) Art.ell(ctx, q[0], q[1], q[2], q[2] * 0.75, '#eaf8ff');
    ctx.lineWidth = 4; ctx.strokeStyle = '#88a9d0'; ctx.beginPath(); ctx.moveTo(-47, 18); ctx.quadraticCurveTo(0, 42, 55, 18); ctx.stroke();
    if (raining) for (let i = 0; i < 6; i++) drop(ctx, -35 + i * 14, 45 + ((t * 90 + i * 23) % 65), 0.18, BLUE);
    ctx.restore();
  }
  function bell(ctx, x, y, s, angle, glow) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-13, -48); ctx.lineTo(13, -48); ctx.lineWidth = 7; ctx.strokeStyle = '#6c5262'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-38, 26); ctx.quadraticCurveTo(-28, 7, -25, -22); ctx.quadraticCurveTo(0, -52, 25, -22);
    ctx.quadraticCurveTo(28, 7, 38, 26); ctx.closePath(); ctx.fillStyle = glow ? '#fff3a0' : GOLD; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#9b623f'; ctx.stroke(); Art.ell(ctx, 0, 29, 42, 10, ORANGE);
    Art.ell(ctx, 0, 40, 9, 12, '#6c5262'); Art.ell(ctx, -11, -15, 8, 18, 'rgba(255,255,255,0.35)', -0.35); ctx.restore();
  }
  function archBlock(ctx, id, x, y, s, fill, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s || 1, s || 1); if (id === 3 || id === 5) ctx.scale(-1, 1); ctx.globalAlpha *= alpha == null ? 1 : alpha;
    ctx.beginPath();
    if (id === 0) { Art.rr(ctx, -46, -34, 92, 68, 13); }
    else if (id === 1) { ctx.moveTo(-46, 34); ctx.lineTo(-39, -29); ctx.lineTo(31, -38); ctx.lineTo(46, 34); ctx.closePath(); }
    else if (id === 2 || id === 3) { ctx.moveTo(-43, 38); ctx.lineTo(-34, -40); ctx.lineTo(30, -48); ctx.lineTo(45, 35); ctx.closePath(); }
    else if (id === 4 || id === 5) { ctx.moveTo(-48, 30); ctx.lineTo(-36, -32); ctx.lineTo(30, -45); ctx.lineTo(50, 24); ctx.closePath(); }
    else { ctx.moveTo(-48, 28); ctx.lineTo(-35, -38); ctx.lineTo(0, -57); ctx.lineTo(35, -38); ctx.lineTo(48, 28); ctx.closePath(); }
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#5b4b62'; ctx.stroke();
    Art.ell(ctx, -13, -15, 16, 7, 'rgba(255,255,255,0.2)', -0.3); ctx.restore();
  }

  function gameIcon(ctx, key, t) {
    if (key === 'bullbells') {
      bell(ctx, 0, 2, 0.55, Math.sin(t * 2) * 0.08, true);
      ctx.save(); ctx.globalAlpha = 0.65; for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(side * 5, 5, 34, side < 0 ? 2.3 : -0.85, side < 0 ? 3.7 : 0.55); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); } ctx.restore();
    } else if (key === 'bullstones') {
      const q = [[0, -23, 19], [2, -23, 0], [4, -14, -18], [5, 14, -18], [6, 0, -35]];
      for (const a of q) archBlock(ctx, a[0], a[1], a[2], 0.23, '#e3bd7d');
    } else if (key === 'bullpath') {
      stone(ctx, -25, 20, 17, '#a99aa4', 0.2); stone(ctx, 0, -2, 18, '#a99aa4', 0.7); stone(ctx, 25, -23, 17, '#a99aa4', 0.4);
      Art.ell(ctx, -7, 12, 4, 7, '#fff3a0', -0.4); Art.ell(ctx, 8, 1, 4, 7, '#fff3a0', -0.4); Art.roundStar(ctx, 26, -27, 9, GOLD, '#ffffff');
    } else if (key === 'bullstrength') {
      stone(ctx, 8, 9, 25, '#a99aa4', 0.4);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-35, -4 + i * 12); ctx.lineTo(-17 + i * 4, -4 + i * 12); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(25, -22, 11, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = GREEN; ctx.stroke();
    } else if (key === 'bullseeds') {
      cloud(ctx, -12, -22, 0.34, true, t); drop(ctx, -4, 1, 0.36);
      ctx.beginPath(); ctx.moveTo(8, 30); ctx.quadraticCurveTo(5, 10, 12, -2); ctx.lineWidth = 6; ctx.strokeStyle = GREEN; ctx.stroke();
      Art.ell(ctx, 1, 12, 12, 6, '#8dff9a', -0.5); Art.ell(ctx, 20, 3, 12, 6, '#8dff9a', 0.5);
    } else if (key === 'bullarches') {
      gear(ctx, 0, 0, 34, t * 0.25, '#b29aaf', true);
    } else {
      ctx.save(); ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(-30, 20); ctx.quadraticCurveTo(0, -25, 28, -10); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
      machinePart(ctx, 'ramp', -22, 18, 0.27, false, t); Art.roundStar(ctx, 25, -12, 17, GOLD, '#ffffff');
    }
  }

  // 1. Три колокола имеют разный ход. Раскачиваем их и удерживаем общий звон.
  game('bullbells', 'bullResonance', 'Хор колоколов', {
    init() {
      this.bells = [365, 640, 915].map((x, i) => ({ x, y: 255 + (i === 1 ? -28 : 0), angle: 0, v: 0, energy: 0, wave: 0, size: [0.92, 1.12, 0.82][i], freq: [2.2, 1.75, 2.65][i] }));
      this.harmony = 0; this.drag = -1; this.rung = false;
    },
    down(x, y) {
      this.drag = this.bells.findIndex(b => dist(x, y, b.x, b.y) < 100);
    },
    move(x) { if (this.drag >= 0) { const b = this.bells[this.drag]; b.angle = clamp((x - b.x) / 125, -0.8, 0.8); b.v = 0; } },
    up() {
      if (this.drag < 0) return; const b = this.bells[this.drag];
      if (Math.abs(b.angle) > 0.12) { b.v = -b.angle * 2.5; b.energy = Math.min(1, b.energy + 0.7); b.wave = 1; b.rung = true; this.rung = true; pop(b.x, b.y + 45, GOLD, 9); }
      this.drag = -1;
    },
    tick(dt) {
      for (const b of this.bells) {
        if (this.drag < 0 || this.bells[this.drag] !== b) { b.v += -Math.sin(b.angle) * b.freq * 4 * dt; b.v *= Math.pow(0.35, dt); b.angle += b.v * dt; }
        b.energy = Math.max(0, b.energy - dt * 0.042); b.wave = Math.max(0, b.wave - dt * 0.55);
      }
      if (this.bells.every(b => b.energy > 0.1)) this.harmony = Math.min(1, this.harmony + dt * 0.34);
      else this.harmony = Math.max(0, this.harmony - dt * 0.02);
      this.score = Math.floor(this.harmony * 6);
      if (this.harmony >= 1) this.win('Холмы поют!');
    },
    render(ctx, t) {
      header(ctx, this, this.harmony);
      for (let i = 0; i < 3; i++) {
        const x = 230 + i * 410, b = this.bells[i];
        Art.ell(ctx, x, 510, 230, 100, ['#557c67', '#668c68', '#496f68'][i]);
        for (let j = 0; j < 5; j++) {
          const a = j * Math.PI * 2 / 5 + i, open = b.energy;
          Art.ell(ctx, x + Math.cos(a) * 95, 465 + Math.sin(a) * 30, 12 + open * 9, 7 + open * 7, open > 0.1 ? '#fff3a0' : '#947fa2', a);
        }
      }
      for (const b of this.bells) {
        if (b.wave > 0) { ctx.save(); ctx.globalAlpha = b.wave * 0.5; for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.arc(b.x, b.y + 25, 45 + j * 34 + (1 - b.wave) * 45, 0.2, Math.PI - 0.2); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); } ctx.restore(); }
        bell(ctx, b.x, b.y, b.size, b.angle, b.energy > 0.1);
      }
      const petals = 10;
      for (let i = 0; i < petals; i++) { const a = i * Math.PI * 2 / petals; Art.ell(ctx, 640 + Math.cos(a) * (35 + this.harmony * 38), 555 + Math.sin(a) * (20 + this.harmony * 22), 20, 10, this.harmony > i / petals ? GOLD : '#766780', a); }
      Art.ell(ctx, 640, 555, 24, 24, '#fff3a0');
      actor(ctx, this, 125, 635, 0.32);
      const nextBell = this.bells.find(b => !b.rung);
      if (nextBell) hand(ctx, [nextBell.x, nextBell.y], [nextBell.x + 90, nextBell.y], t);
    }
  });

  // 2. Арка: форма камня и уже построенные опоры определяют возможный ход.
  game('bullstones', 'bullArch', 'Собери арку', {
    init() {
      this.slots = [
        { x: 365, y: 485, req: [] }, { x: 915, y: 485, req: [] },
        { x: 405, y: 375, req: [0] }, { x: 875, y: 375, req: [1] },
        { x: 495, y: 285, req: [2] }, { x: 785, y: 285, req: [3] },
        { x: 640, y: 225, req: [4, 5] }
      ].map((s, id) => Object.assign(s, { id, done: false }));
      const order = [3, 0, 6, 2, 5, 1, 4];
      this.stones = order.map((slot, i) => ({ slot, x: 175 + i * 155, y: 610, sx: 175 + i * 155, sy: 610, done: false, shake: 0 }));
      this.drag = -1;
    },
    available(s) { return s.req.every(i => this.slots[i].done); },
    down(x, y) { this.drag = this.stones.findIndex(o => !o.done && dist(x, y, o.x, o.y) < 70); },
    move(x, y) { if (this.drag >= 0) { const o = this.stones[this.drag]; o.x = clamp(x, 70, 1210); o.y = clamp(y, 145, 625); } },
    up(x, y) {
      if (this.drag < 0) return; const o = this.stones[this.drag], s = this.slots[o.slot]; this.drag = -1;
      if (dist(x, y, s.x, s.y) < 92 && this.available(s)) {
        o.done = true; s.done = true; o.x = s.x; o.y = s.y; this.score++; pop(s.x, s.y, ORANGE, 14);
        if (this.score === 7) this.win('Арка держится!');
      } else { o.x = o.sx; o.y = o.sy; o.shake = 1; Sound.boing(); }
    },
    anim(dt) { for (const o of this.stones) o.shake = Math.max(0, o.shake - dt * 3); },
    render(ctx, t) {
      header(ctx, this, this.score / 7);
      Art.ell(ctx, 640, 520, 430, 58, 'rgba(37,42,72,0.42)');
      for (const s of this.slots) if (!s.done) {
        const active = this.available(s); archBlock(ctx, s.id, s.x, s.y, 1, active ? '#ffe8a0' : '#6c637c', active ? 0.28 + Math.sin(t * 4) * 0.08 : 0.13);
      }
      for (const o of this.stones) {
        const shake = o.shake ? Math.sin(t * 35) * 8 * o.shake : 0;
        archBlock(ctx, o.slot, o.x + shake, o.y, 0.82, o.done ? '#d9b77f' : '#a7959d');
      }
      if (this.drag >= 0) { const o = this.stones[this.drag], s = this.slots[o.slot]; if (this.available(s)) { ctx.save(); ctx.setLineDash([8, 9]); ctx.beginPath(); ctx.arc(s.x, s.y, 75 + Math.sin(t * 5) * 5, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = GREEN; ctx.stroke(); ctx.restore(); } }
      actor(ctx, this, 120, 490, 0.29);
      if (!this.score && this.drag < 0) { const o = this.stones.find(q => q.slot === 0), s = this.slots[0]; hand(ctx, [o.x, o.y], [s.x, s.y], t); }
    }
  });

  // 3. Переправа: выбираем широкие камни, проверяем сомнительные и запоминаем просевшие.
  game('bullpath', 'bullCrossing', 'Переправа Громика', {
    init() {
      const cracked = new Set(['0:0', '0:2', '1:1', '2:2', '3:0', '4:1']);
      this.nodes = [];
      for (let c = 0; c < 5; c++) for (let r = 0; r < 3; r++) this.nodes.push({ id: this.nodes.length, c, r, x: 350 + c * 170, y: 280 + r * 120 + (c % 2 ? 12 : 0), cracked: cracked.has(c + ':' + r), known: false, sink: 0 });
      this.current = -1; this.visited = []; this.drag = false; this.dx = 170; this.dy = 400;
    },
    pos() {
      if (this.current === -1) return { x: 170, y: 400, c: -1, r: 1 };
      if (this.current === this.nodes.length) return { x: 1130, y: 400, c: 5, r: 1 };
      return this.nodes[this.current];
    },
    reachable(n) {
      const p = this.pos(); if (this.current === this.nodes.length) return false;
      if (n.c === 5) return p.c === 4;
      return n.c >= 0 && n.c <= 4 && Math.abs(n.c - p.c) === 1 && Math.abs(n.r - p.r) <= 1;
    },
    down(x, y) { const p = this.pos(); if (dist(x, y, p.x, p.y - 45) < 115) { this.drag = true; this.dx = x; this.dy = y; } },
    move(x, y) { if (this.drag) { this.dx = x; this.dy = y; } },
    up(x, y) {
      if (!this.drag) return; this.drag = false;
      const candidates = this.nodes.concat([{ id: this.nodes.length, c: 5, r: 1, x: 1130, y: 400, cracked: false }]);
      let best = null, bd = 90;
      for (const n of candidates) { const d = dist(x, y, n.x, n.y); if (d < bd && this.reachable(n)) { best = n; bd = d; } }
      if (!best) { this.dx = this.pos().x; this.dy = this.pos().y; return; }
      if (best.cracked) {
        best.known = true; best.sink = 1; Sound.boing(); G.burst(best.x, best.y + 25, { kind: 'dot', n: 12, colors: [BLUE, '#ffffff'], speed: 100 });
      } else {
        this.current = best.id; this.dx = best.x; this.dy = best.y;
        if (best.id === this.nodes.length) { this.score = 5; pop(1130, 380, GOLD, 20); this.win('Громик перешёл!'); }
        else { if (!this.visited.includes(best.id)) this.visited.push(best.id); this.score = best.c + 1; Sound.pop(0.72 + best.c * 0.07); }
      }
    },
    anim(dt) { for (const n of this.nodes) n.sink = Math.max(0, n.sink - dt * 0.28); },
    render(ctx, t) {
      header(ctx, this, this.score / 5);
      const grd = ctx.createLinearGradient(0, 190, 0, 590); grd.addColorStop(0, '#397ba4'); grd.addColorStop(1, '#63c4cf');
      Art.rr(ctx, 220, 170, 860, 430, 90); ctx.fillStyle = grd; ctx.fill();
      for (let i = 0; i < 12; i++) { ctx.save(); ctx.globalAlpha = 0.24; ctx.beginPath(); ctx.arc(260 + i * 75, 220 + (i * 83 % 310), 28, 0.15, Math.PI - 0.15); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); }
      Art.ell(ctx, 145, 420, 115, 210, '#688966'); Art.ell(ctx, 1150, 420, 110, 210, '#799966');
      for (const n of this.nodes) {
        const sink = n.sink * 65, scale = n.cracked && n.known ? 0.88 : 1;
        ctx.save(); ctx.globalAlpha = 1 - n.sink * 0.55; stone(ctx, n.x, n.y + sink, 58 * scale, n.cracked && n.known ? '#667488' : '#9a91a0', n.c * 0.37 + n.r);
        if (n.cracked) { ctx.beginPath(); ctx.moveTo(n.x - 12, n.y - 33 + sink); ctx.lineTo(n.x + 3, n.y - 7 + sink); ctx.lineTo(n.x - 18, n.y + 18 + sink); ctx.lineTo(n.x + 17, n.y + 35 + sink); ctx.lineWidth = 5; ctx.strokeStyle = '#564f66'; ctx.stroke(); }
        if (this.reachable(n) && !n.known) { ctx.beginPath(); ctx.ellipse(n.x, n.y, 72 + Math.sin(t * 4 + n.id) * 3, 55, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,243,160,0.5)'; ctx.stroke(); }
        ctx.restore();
      }
      stone(ctx, 1130, 400, 68, '#c7b07e', 0.4); Art.roundStar(ctx, 1130, 382, 26, GOLD, '#ffffff');
      for (const id of this.visited) { const n = this.nodes[id]; Art.ell(ctx, n.x - 15, n.y - 9, 10, 17, 'rgba(70,55,70,0.38)', -0.3); Art.ell(ctx, n.x + 17, n.y + 9, 10, 17, 'rgba(70,55,70,0.38)', 0.3); }
      const p = this.drag ? { x: this.dx, y: this.dy } : this.pos(); actor(ctx, this, p.x, p.y + 8, 0.32);
      if (!this.visited.length && !this.drag) { const n = this.nodes[1]; hand(ctx, [170, 365], [n.x, n.y - 15], t); }
    }
  });

  // 4. Сила толчка: пунктир и кольцо показывают расчётную остановку до отпускания.
  game('bullstrength', 'bullImpulse', 'Сила толчка', {
    init() { this.round = 0; this.targets = [650, 820, 1000]; this.placed = []; this.reset(); },
    reset() { this.b = { x: 250, y: 485, rot: 0 }; this.drag = false; this.power = 0; this.state = 'aim'; this.rollT = 0; this.stopX = 250; },
    down(x, y) { if (this.state === 'aim' && dist(x, y, this.b.x, this.b.y) < 95) { this.drag = true; this.power = 0; } },
    move(x) { if (this.drag) this.power = clamp((this.b.x - x) * 4, 0, 740); },
    up() {
      if (!this.drag) return; this.drag = false; if (this.power < 55) { this.power = 0; return; }
      this.stopX = this.b.x + this.power; this.startX = this.b.x; this.rollT = 0; this.state = 'rolling';
    },
    tick(dt) {
      if (this.state === 'rolling') {
        this.rollT = Math.min(1, this.rollT + dt * 1.15); const k = 1 - Math.pow(1 - this.rollT, 3);
        this.b.x = this.startX + (this.stopX - this.startX) * k; this.b.rot = (this.b.x - 250) / 48;
        if (this.rollT >= 1) {
          const target = this.targets[this.round];
          if (Math.abs(this.stopX - target) <= 66) {
            this.placed.push(target); this.score++; pop(target, 485, GREEN, 18); this.round++;
            if (this.round >= 3) { this.state = 'done'; this.win('Три опоры готовы!'); }
            else this.reset();
          } else { this.state = 'return'; this.rollT = 0; Sound.boing(); }
        }
      } else if (this.state === 'return') {
        this.rollT += dt * 1.5; this.b.x += (250 - this.b.x) * Math.min(1, dt * 5); this.b.rot -= dt * 6;
        if (this.rollT > 0.75) this.reset();
      }
    },
    render(ctx, t) {
      header(ctx, this, this.score / 3);
      ctx.beginPath(); ctx.moveTo(110, 540); ctx.quadraticCurveTo(560, 500, 1170, 535); ctx.lineTo(1170, 630); ctx.lineTo(110, 630); ctx.closePath(); ctx.fillStyle = '#536f5f'; ctx.fill();
      for (let i = 0; i < 3; i++) {
        const x = this.targets[i], got = this.placed.includes(x), active = i === this.round && this.state !== 'done';
        ctx.save(); ctx.globalAlpha = got || active ? 1 : 0.32;
        Art.ell(ctx, x, 522, active ? 70 + Math.sin(t * 5) * 5 : 70, 22, got ? '#fff3a0' : 'rgba(255,243,160,0.18)'); ctx.lineWidth = active ? 7 : 5; ctx.strokeStyle = got ? GREEN : GOLD; ctx.stroke();
        if (active) Art.roundStar(ctx, x, 445, 15 + Math.sin(t * 4) * 2, GOLD, '#ffffff');
        if (got) stone(ctx, x, 480, 53, '#a8949f', 0.4); ctx.restore();
      }
      if (this.state === 'aim' && this.power > 0) {
        const end = this.b.x + this.power;
        ctx.save(); ctx.setLineDash([7, 13]); ctx.beginPath(); ctx.moveTo(this.b.x + 50, 480); ctx.lineTo(end, 480); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(end, 485, 42 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = Math.abs(end - this.targets[this.round]) <= 66 ? GREEN : '#ffffff'; ctx.stroke(); ctx.restore();
      }
      if (this.state !== 'done') stone(ctx, this.b.x, this.b.y, 53, '#a8949f', this.b.rot);
      if (this.drag) { ctx.beginPath(); ctx.moveTo(this.b.x - 65, 485); ctx.lineTo(this.b.x - 65 - this.power / 4, 485); ctx.lineWidth = 12; ctx.strokeStyle = ORANGE; ctx.stroke(); }
      actor(ctx, this, this.b.x - 130, 550, 0.32);
      if (!this.score && this.state === 'aim' && !this.drag && this.power === 0) hand(ctx, [250, 485], [145, 485], t);
    }
  });

  // 5. Живые опоры: растение само показывает, нужна ли ему вода или свет.
  game('bullseeds', 'bullGrow', 'Ростки-опоры', {
    init() {
      this.plants = [400, 640, 880].map(x => ({ x, y: 480, stage: 0, charge: 0, needs: ['water', 'sun', 'water'], wobble: 0 }));
      this.tools = { water: { x: 230, y: 180, hx: 230, hy: 180 }, sun: { x: 1050, y: 180, hx: 1050, hy: 180 } };
      this.drag = null; this.total = 0;
    },
    down(x, y) {
      for (const key of ['water', 'sun']) { const o = this.tools[key]; if (dist(x, y, o.x, o.y) < 95) { this.drag = key; break; } }
    },
    move(x, y) { if (this.drag) { const o = this.tools[this.drag]; o.x = x; o.y = y; } },
    up() { if (!this.drag) return; const o = this.tools[this.drag]; o.x = o.hx; o.y = o.hy; this.drag = null; },
    tick(dt) {
      for (const p of this.plants) p.wobble = Math.max(0, p.wobble - dt * 3);
      if (!this.drag) return; const o = this.tools[this.drag];
      let touched = false;
      for (const p of this.plants) {
        if (p.stage >= 3 || dist(o.x, o.y, p.x, p.y - 45) > 110) continue; touched = true;
        if (p.needs[p.stage] === this.drag) {
          p.charge += dt * 0.95;
          if (p.charge >= 1) {
            p.charge = 0; p.stage++; this.total++; this.score = this.total; pop(p.x, p.y - 70, this.drag === 'water' ? BLUE : GOLD, 10);
            if (this.total === 9) { this.drag = null; this.win('Мост вырос!');
            }
          }
        } else p.wobble = 1;
      }
      if (!touched) for (const p of this.plants) p.charge = Math.max(0, p.charge - dt * 0.1);
    },
    render(ctx, t) {
      header(ctx, this, this.total / 9);
      Art.ell(ctx, 640, 550, 490, 80, '#364f58');
      const growth = this.total / 9;
      ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(250, 535); ctx.bezierCurveTo(450, 535 - growth * 75, 820, 535 - growth * 75, 1030, 535); ctx.lineWidth = 18 + growth * 18; ctx.strokeStyle = '#7cb868'; ctx.stroke(); ctx.restore();
      for (const p of this.plants) {
        const h = 30 + p.stage * 48, wobble = Math.sin(t * 24) * p.wobble * 0.08;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(wobble);
        for (let i = 0; i < p.stage; i++) { ctx.beginPath(); ctx.moveTo(0, 15); ctx.quadraticCurveTo((i - 1) * 60, 40 + i * 12, (i - 1) * 100, 62); ctx.lineWidth = 10; ctx.strokeStyle = '#7cb868'; ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(0, 15); ctx.quadraticCurveTo(-8, -h * 0.45, 0, -h); ctx.lineWidth = 13; ctx.strokeStyle = '#4e9f67'; ctx.stroke();
        for (let i = 0; i < p.stage; i++) { const side = i % 2 ? 1 : -1; Art.ell(ctx, side * 22, -30 - i * 35, 28, 13, '#85d77b', side * 0.45); }
        if (p.stage === 3) for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; Art.ell(ctx, Math.cos(a) * 26, -h + Math.sin(a) * 20, 19, 10, GOLD, a); }
        ctx.restore();
        if (p.stage < 3) {
          Art.ell(ctx, p.x, 290, 55, 48, 'rgba(255,255,255,0.88)');
          ctx.beginPath(); ctx.moveTo(p.x - 12, 330); ctx.lineTo(p.x + 8, 355); ctx.lineTo(p.x + 20, 328); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill();
          if (p.needs[p.stage] === 'water') drop(ctx, p.x, 292, 0.85); else sun(ctx, p.x, 290, 0.72, t);
          if (p.charge > 0) { ctx.beginPath(); ctx.arc(p.x, 290, 61, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.charge); ctx.lineWidth = 6; ctx.strokeStyle = GREEN; ctx.stroke(); }
        }
      }
      const w = this.tools.water, s = this.tools.sun; cloud(ctx, w.x, w.y, 0.9, this.drag === 'water', t); sun(ctx, s.x, s.y, 1, t);
      actor(ctx, this, 120, 620, 0.29);
      if (!this.total && !this.drag) hand(ctx, [230, 185], [400, 410], t);
    }
  });

  function gear(ctx, x, y, r, rot, color, aligned) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI * 2 / 24, rr = i % 2 ? r * 0.86 : r;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = aligned ? '#e7c96d' : color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#5d526c'; ctx.stroke();
    Art.ell(ctx, 0, 0, r * 0.62, r * 0.62, '#4b4d6d'); Art.ell(ctx, 0, 0, r * 0.2, r * 0.2, '#fff3a0');
    ctx.beginPath(); ctx.moveTo(0, -r * 0.18); ctx.lineTo(0, -r * 0.77); ctx.lineWidth = 13; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    Art.roundStar(ctx, 0, -r * 0.7, 13, aligned ? GREEN : GOLD, '#ffffff'); ctx.restore();
  }

  // 6. Боковые шестерёнки связаны с центральной: каждый ход меняет два канала.
  game('bullarches', 'bullGears', 'Звёздный механизм', {
    init() { this.rot = [1, 0, 1]; this.drag = -1; this.startX = 0; this.preview = 0; this.moves = 0; },
    down(x, y) { this.drag = [410, 640, 870].findIndex((gx, i) => dist(x, y, gx, 345) < 115); if (this.drag >= 0) { this.startX = x; this.preview = 0; } },
    move(x) { if (this.drag >= 0) this.preview = clamp((x - this.startX) / 110, -1, 1); },
    up(x) {
      if (this.drag < 0) return; const i = this.drag, dx = x - this.startX; this.drag = -1; this.preview = 0;
      if (Math.abs(dx) < 35) return; const dir = dx > 0 ? 1 : -1;
      this.rot[i] = norm4(this.rot[i] + dir); if (i !== 1) this.rot[1] = norm4(this.rot[1] - dir);
      this.moves++; this.score = this.rot.filter(v => v === 0).length; Sound.pop(0.8 + this.score * 0.1);
      if (this.rot.every(v => v === 0)) { pop(640, 340, GOLD, 26); this.win('Механизм заработал!'); }
    },
    render(ctx, t) {
      header(ctx, this, this.score / 3);
      ctx.save(); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(410, 345); ctx.lineTo(640, 345); ctx.lineTo(870, 345); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.stroke(); ctx.restore();
      for (let i = 0; i < 3; i++) {
        const x = [410, 640, 870][i], preview = this.drag === i ? this.preview : 0;
        const linkedPreview = this.drag !== -1 && this.drag !== 1 && i === 1 ? -this.preview : 0;
        gear(ctx, x, 345, 112, (this.rot[i] + preview + linkedPreview) * Math.PI / 2, ['#a38ba5', '#b29aaf', '#a38ba5'][i], this.rot[i] === 0);
        ctx.beginPath(); ctx.moveTo(x - 18, 178); ctx.lineTo(x, 157); ctx.lineTo(x + 18, 178); ctx.lineWidth = 7; ctx.strokeStyle = GREEN; ctx.stroke();
      }
      for (const x of [525, 755]) { ctx.save(); ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(x, 345, 37, -1.1, 1.1); ctx.lineWidth = 4; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 25, 370); ctx.lineTo(x + 38, 371); ctx.lineTo(x + 34, 358); ctx.stroke(); ctx.restore(); }
      if (this.rot.every(v => v === 0)) { ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(t * 5) * 0.2; ctx.beginPath(); ctx.moveTo(410, 160); ctx.lineTo(870, 160); ctx.lineWidth = 9; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore(); }
      actor(ctx, this, 145, 620, 0.31);
      if (!this.moves && this.drag < 0) hand(ctx, [465, 345], [345, 345], t);
    }
  });

  function machinePart(ctx, type, x, y, s, active, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (type === 'ramp') {
      ctx.beginPath(); ctx.moveTo(-65, 45); ctx.lineTo(60, 45); ctx.lineTo(60, -45); ctx.closePath(); ctx.fillStyle = active ? GOLD : '#a8949f'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#5b4b62'; ctx.stroke();
      for (let i = 0; i < 4; i++) { Art.ell(ctx, 25 - i * 23, 24 - i * 15, 7, 7, '#fff3a0'); }
    } else if (type === 'bell') bell(ctx, 0, -10, 1.05, active ? Math.sin(t * 13) * 0.24 : 0, active);
    else gear(ctx, 0, 0, 65, active ? t * 3 : 0.2, '#a38ba5', active);
    ctx.restore();
  }

  // 7. Финальная машина: собираем цепь, затем сами запускаем звезду и наблюдаем последствия.
  game('bullchimes', 'bullChain', 'Большой мост', {
    init() {
      this.parts = [
        { type: 'bell', x: 350, y: 610, sx: 350, sy: 610, tx: 640, ty: 330, done: false },
        { type: 'ramp', x: 640, y: 610, sx: 640, sy: 610, tx: 400, ty: 440, done: false },
        { type: 'gear', x: 930, y: 610, sx: 930, sy: 610, tx: 870, ty: 440, done: false }
      ];
      this.drag = -1; this.ready = false; this.star = { x: 205, y: 455 }; this.dragStar = false; this.running = false; this.runT = 0;
    },
    down(x, y) {
      if (this.ready && dist(x, y, this.star.x, this.star.y) < 95) { this.dragStar = true; return; }
      if (!this.ready) this.drag = this.parts.findIndex(p => !p.done && dist(x, y, p.x, p.y) < 85);
    },
    move(x, y) {
      if (this.drag >= 0) { const p = this.parts[this.drag]; p.x = x; p.y = y; }
      if (this.dragStar) { this.star.x = clamp(x, 205, 390); this.star.y = clamp(y, 385, 500); }
    },
    up(x, y) {
      if (this.drag >= 0) {
        const p = this.parts[this.drag]; this.drag = -1;
        if (dist(x, y, p.tx, p.ty) < 105) { p.done = true; p.x = p.tx; p.y = p.ty; this.score++; pop(p.x, p.y, GOLD, 12); }
        else { p.x = p.sx; p.y = p.sy; Sound.boing(); }
        this.ready = this.parts.every(q => q.done);
      }
      if (this.dragStar) {
        this.dragStar = false;
        if (this.star.x > 305) { this.running = true; this.runT = 0; Sound.magic(); }
        else { this.star.x = 205; this.star.y = 455; }
      }
    },
    tick(dt) {
      if (!this.running) return; this.runT = Math.min(1, this.runT + dt * 0.27);
      const k = this.runT; this.star.x = 205 + k * 875;
      this.star.y = 440 - Math.sin(k * Math.PI) * 170 + (k > 0.55 ? Math.sin((k - 0.55) * 18) * 18 : 0);
      if (k > 0.28 && !this.hit1) { this.hit1 = true; pop(400, 430, ORANGE, 10); }
      if (k > 0.52 && !this.hit2) { this.hit2 = true; pop(640, 350, GOLD, 18); }
      if (k > 0.76 && !this.hit3) { this.hit3 = true; pop(870, 430, GREEN, 16); }
      if (k >= 1) this.win('Большой перезвон!');
    },
    render(ctx, t) {
      header(ctx, this, this.running ? 0.75 + this.runT * 0.25 : this.score / 4);
      Art.ell(ctx, 640, 555, 520, 65, '#3e555c');
      ctx.beginPath(); ctx.moveTo(155, 490); ctx.quadraticCurveTo(590, 390, 1120, 490); ctx.lineWidth = 24; ctx.strokeStyle = '#8f7b83'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(155, 475); ctx.quadraticCurveTo(590, 375, 1120, 475); ctx.lineWidth = 6; ctx.strokeStyle = '#e8cc86'; ctx.stroke();
      for (const p of this.parts) if (!p.done) {
        ctx.save(); ctx.globalAlpha = 0.18 + Math.sin(t * 4) * 0.04; machinePart(ctx, p.type, p.tx, p.ty, 1, false, t); ctx.restore();
        machinePart(ctx, p.type, p.x, p.y, 0.75, false, t);
      } else {
        const active = this.running && ((p.type === 'ramp' && this.runT > 0.28) || (p.type === 'bell' && this.runT > 0.52) || (p.type === 'gear' && this.runT > 0.76));
        machinePart(ctx, p.type, p.tx, p.ty, 1, active, t);
      }
      Art.roundStar(ctx, 1110, 400, 46 + Math.sin(t * 4) * 4, this.runT >= 1 ? '#ffffff' : GOLD, '#fff3a0');
      Art.roundStar(ctx, this.star.x, this.star.y, 34, '#fff3a0', '#ffffff');
      if (this.ready && !this.running) { ctx.save(); ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(220, 455); ctx.lineTo(375, 420); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); }
      actor(ctx, this, 115, 615, 0.3);
      if (!this.score && this.drag < 0) { const p = this.parts.find(q => q.type === 'ramp'); hand(ctx, [p.x, p.y], [p.tx, p.ty], t); }
      else if (this.ready && !this.running && !this.dragStar) hand(ctx, [205, 455], [375, 420], t);
    }
  });
})();
