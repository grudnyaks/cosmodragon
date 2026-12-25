// Лентосветия: длинное тело Ленты — лассо, мост, батут, транспортёр и гирлянда.
// Семь самостоятельных механик и собственный финал без общей сцены «три опоры и звезда».
'use strict';
(function () {
  const ID = CAT_PLANET.id, BLUE = '#397bc5', ICE = '#7ee8ff', WHITE = '#f4fbff', PINK = '#ff9ad5', GOLD = '#fff3a0', GREEN = '#41d982';
  const clamp = M.clamp, dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
  function game(key, mode, title, def) {
    def.noDragon = true; def.sfWorld = ID; def.sfMode = mode; def.decor = true; def.say = ''; def.title = title;
    def.icon = function (ctx, t) { gameIcon(ctx, key, t || 0); }; MG.game(key, def);
  }
  function header(ctx, sc, k, title) {
    Art.rr(ctx, 398, 21, 484, 62, 28); ctx.fillStyle = 'rgba(24,29,72,0.78)'; ctx.fill();
    UI.text(ctx, title || sc.title || '', 640, 45, 23, WHITE, 'center', true);
    Art.rr(ctx, 433, 65, 414, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    if (k > 0) { Art.rr(ctx, 433, 65, 414 * clamp(k, 0, 1), 8, 4); ctx.fillStyle = ICE; ctx.fill(); }
  }
  function hand(ctx, a, b, t) {
    const phase = (t * 0.52) % 1, k = phase < 0.72 ? G.ease.inOutQuad(phase / 0.72) : 1;
    const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
    ctx.save(); ctx.globalAlpha = phase > 0.86 ? (1 - phase) / 0.14 : 0.78; ctx.setLineDash([7, 10]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 7, y + 13); ctx.lineTo(x + 23, y + 40); ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  }
  function handLoop(ctx, x, y, r, t) {
    const a = t * 1.25, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    ctx.save(); ctx.globalAlpha = 0.55; ctx.setLineDash([7, 10]); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(px, py, 22, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  }
  function pop(x, y, color, n) { Sound.chime(0.95 + Math.random() * 0.25); G.burst(x, y, { kind: 'star', n: n || 14, colors: [color || ICE, '#ffffff'], speed: 145 }); }
  function island(ctx, x, y, s, color, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (glow) { ctx.globalAlpha = 0.24; Art.ell(ctx, 0, 0, 145, 65, color || ICE); ctx.globalAlpha = 1; }
    Art.ell(ctx, 0, 18, 110, 32, '#537bb8'); Art.ell(ctx, 0, 0, 116, 40, color || '#d8fbff');
    for (let i = 0; i < 5; i++) Art.ell(ctx, -72 + i * 36, -10 - (i % 2) * 10, 33, 25, color || '#d8fbff');
    ctx.beginPath(); ctx.moveTo(-70, 25); ctx.lineTo(-30, 74); ctx.lineTo(4, 30); ctx.lineTo(38, 65); ctx.lineTo(72, 24); ctx.closePath(); ctx.fillStyle = '#6687b8'; ctx.fill(); ctx.restore();
  }
  function samples(pts, sag) {
    if (pts.length < 2) return pts.map(p => [p[0], p[1]]); const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], steps = 18;
      for (let j = 0; j < steps; j++) { const u = j / steps; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + (sag || 0) * Math.sin(Math.PI * u)]); }
    }
    const last = pts[pts.length - 1]; out.push([last[0], last[1]]); return out;
  }
  function makeLamps(pts) { const lamps = []; for (let i = 0; i < 14; i++) lamps.push(pts[Math.floor(i * (pts.length - 1) / 13)]); return lamps; }
  function strokePath(ctx, pts, color, width, dash) {
    if (pts.length < 2) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
  }
  function catHead(ctx, x, y, s, angle, happy, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-42, -30); ctx.lineTo(-32, -82); ctx.lineTo(2, -47); ctx.closePath(); ctx.fillStyle = BLUE; ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -48); ctx.lineTo(52, -82); ctx.lineTo(56, -25); ctx.closePath(); ctx.fillStyle = BLUE; ctx.fill();
    Art.ell(ctx, 5, -20, 57, 51, BLUE); Art.ell(ctx, 11, 0, 40, 28, WHITE);
    for (const side of [-1, 1]) { Art.ell(ctx, 5 + side * 22, -28, 13, 17, '#ffffff'); Art.ell(ctx, 7 + side * 22, -27, 6, 11, '#56b59f'); Art.ell(ctx, 8 + side * 22, -26, 3, 7, '#17314c'); Art.ell(ctx, 3 + side * 22, -33, 3, 3, '#ffffff'); }
    Art.heart(ctx, 12, 1, 9, '#31517d'); ctx.beginPath(); ctx.arc(12, 8, happy ? 18 : 12, 0.15, Math.PI - 0.15); ctx.lineWidth = 3; ctx.strokeStyle = '#31517d'; ctx.stroke();
    if (happy) Art.sparkle(ctx, 51, -63, 12, GOLD); ctx.restore();
  }
  function catBody(ctx, pts, t, opt) {
    opt = opt || {}; const pts2 = opt.raw ? pts : samples(pts, opt.sag || 0); if (pts2.length < 2) return;
    strokePath(ctx, pts2, opt.dim ? '#6687b8' : BLUE, opt.width || 48); strokePath(ctx, pts2, opt.dim ? '#b8d7e8' : WHITE, (opt.width || 48) * 0.56);
    for (let i = 5; i < pts2.length - 3; i += 7) { const p = pts2[i], q = pts2[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]); Art.ell(ctx, p[0], p[1], 5, 16, '#75bce8', a); }
    const end = pts2[pts2.length - 1], before = pts2[Math.max(0, pts2.length - 4)], a = Math.atan2(end[1] - before[1], end[0] - before[0]);
    ctx.save(); ctx.translate(end[0], end[1]); ctx.rotate(a); const tw = opt.width || 48; ctx.beginPath(); ctx.moveTo(0, -tw * 0.38); ctx.lineTo(tw * 0.9, 0); ctx.lineTo(0, tw * 0.38); ctx.closePath(); ctx.fillStyle = BLUE; ctx.fill(); ctx.restore();
    if (opt.head !== false) { const st = pts2[0], nx = pts2[Math.min(3, pts2.length - 1)]; catHead(ctx, st[0], st[1], opt.headScale || 0.62, Math.atan2(nx[1] - st[1], nx[0] - st[0]) * 0.18, opt.happy, t); }
  }
  function pointInPoly(x, y, poly) {
    let inside = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (((a[1] > y) !== (b[1] > y)) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] || 0.0001) + a[0]) inside = !inside; } return inside;
  }
  function pathLength(p) { let n = 0; for (let i = 1; i < p.length; i++) n += dist(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]); return n; }
  function creature(ctx, x, y, s, color, happy) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); Art.ell(ctx, 0, 0, 35, 31, color); Art.ell(ctx, -22, -22, 14, 22, color, -0.4); Art.ell(ctx, 22, -22, 14, 22, color, 0.4);
    for (const side of [-1, 1]) { Art.ell(ctx, side * 12, -4, 7, 9, '#fff'); Art.ell(ctx, side * 12, -3, 3, 5, '#263657'); }
    ctx.beginPath(); ctx.arc(0, 8, happy ? 14 : 9, 0.15, Math.PI - 0.15); ctx.lineWidth = 3; ctx.strokeStyle = '#4d5370'; ctx.stroke(); ctx.restore();
  }
  function parcel(ctx, x, y, type, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s || 1, s || 1); Art.rr(ctx, -30, -27, 60, 54, 12); ctx.fillStyle = '#f2c891'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#9a6d75'; ctx.stroke();
    if (type === 0) Art.roundStar(ctx, 0, 0, 16, GOLD, '#ffffff'); else if (type === 1) Art.heart(ctx, 0, 0, 18, PINK); else { Art.rr(ctx, -14, -14, 28, 28, 5); ctx.fillStyle = ICE; ctx.fill(); }
    ctx.restore();
  }
  function gameIcon(ctx, key, t) {
    if (key === 'catribbons') { catBody(ctx, [[-30, 20], [-5, -18], [22, 15]], t, { raw: true, head: false, width: 15 }); Art.ell(ctx, 25, -18, 9, 9, GOLD); }
    else if (key === 'catstars') { ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.lineWidth = 9; ctx.strokeStyle = WHITE; ctx.stroke(); Art.roundStar(ctx, 2, 0, 14, GOLD, '#ffffff'); }
    else if (key === 'catpath') { catBody(ctx, [[-33, -10], [0, 20], [33, -10]], t, { raw: true, head: false, width: 15 }); creature(ctx, 0, -9, 0.35, PINK, true); }
    else if (key === 'catstretch') { catBody(ctx, [[-32, 0], [0, 24], [32, 0]], t, { raw: true, head: false, width: 14 }); Art.roundStar(ctx, 0, -22, 13, GOLD, '#ffffff'); }
    else if (key === 'catparcels') { parcel(ctx, -17, 5, 0, 0.65); catBody(ctx, [[0, 15], [28, -18]], t, { raw: true, head: false, width: 12 }); }
    else if (key === 'catknots') { catBody(ctx, [[-30, -15], [25, 22], [-20, 22], [30, -15]], t, { raw: true, head: false, width: 13 }); Art.ell(ctx, 0, 3, 8, 8, PINK); }
    else { catBody(ctx, [[-32, -12], [0, 18], [32, -12]], t, { raw: true, head: false, width: 13 }); for (let i = 0; i < 3; i++) Art.roundStar(ctx, -22 + i * 22, 4 + (i === 1 ? 14 : 0), 7, GOLD, '#ffffff'); }
  }

  // 1. Тело закрепляется за якоря, острова после каждой петли сближаются.
  game('catribbons', 'catAnchors', 'Свяжи острова', {
    init() { this.anchors = [[390, 210], [555, 475], [750, 205], [925, 465]]; this.path = [[155, 350]]; this.next = 0; this.tail = [155, 350]; this.drag = false; },
    target() { return this.next < this.anchors.length ? this.anchors[this.next] : [1110, 340]; },
    down(x, y) { if (dist(x, y, this.tail[0], this.tail[1]) < 105) this.drag = true; },
    move(x, y) {
      if (!this.drag) return; this.tail = [clamp(x, 90, 1190), clamp(y, 145, 575)]; const q = this.target();
      if (dist(this.tail[0], this.tail[1], q[0], q[1]) < 62) { this.path.push([q[0], q[1]]); this.tail = [q[0], q[1]]; this.next++; this.score = this.next; pop(q[0], q[1], ICE, 15); if (this.next === 5) this.win('Острова связаны!'); }
    },
    up() { this.drag = false; },
    render(ctx, t) {
      header(ctx, this, this.next / 5);
      for (let i = 0; i < 6; i++) { const x = 150 + i * 195, linked = i <= this.next; island(ctx, x, i % 2 ? 510 : 335, 0.7, linked ? WHITE : '#8ca8c5', linked); }
      const q = this.target(); ctx.save(); ctx.setLineDash([8, 9]); ctx.beginPath(); ctx.arc(q[0], q[1], 53 + Math.sin(t * 5) * 5, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.stroke(); ctx.restore();
      catBody(ctx, this.path.concat([this.tail]), t, { raw: true, happy: this.won });
      if (!this.next && !this.drag) hand(ctx, this.tail, this.anchors[0], t);
    }
  });

  // 2. Лассо: замкнутая петля ловит только звезду, оказавшуюся внутри неё.
  game('catstars', 'catLasso', 'Звёздные петли', {
    init() { this.stars = [[455, 255], [760, 405], [1010, 235]]; this.caught = []; this.flights = []; this.path = []; this.drawing = false; },
    starPos(i, t) { const q = this.stars[i]; return [q[0] + Math.sin(t * 0.65 + i * 2) * 28, q[1] + Math.cos(t * 0.55 + i) * 18]; },
    down(x, y) { if (y > 135) { this.drawing = true; this.path = [[x, y]]; } },
    move(x, y) {
      if (!this.drawing) return; const last = this.path[this.path.length - 1]; if (dist(x, y, last[0], last[1]) > 7) this.path.push([x, y]);
      if (this.path.length > 14 && pathLength(this.path) > 250 && dist(x, y, this.path[0][0], this.path[0][1]) < 48) {
        for (let i = 0; i < 3; i++) { if (this.caught.includes(i)) continue; const q = this.starPos(i, G.t); if (pointInPoly(q[0], q[1], this.path)) {
          this.caught.push(i); this.flights.push({ i, from: q, to: [520 + this.score * 240, 175], t: 0 }); this.score++; this.drawing = false; this.path = []; pop(q[0], q[1], GOLD, 20); if (this.score === 3) this.win('Созвездие собрано!'); break;
        } }
      }
    },
    up() { if (this.drawing) { this.drawing = false; this.path = []; } },
    anim(dt) { for (const f of this.flights) f.t = Math.min(1, f.t + dt * 0.8); },
    render(ctx, t) {
      header(ctx, this, this.score / 3);
      for (let i = 0; i < 3; i++) if (!this.caught.includes(i)) { const q = this.starPos(i, t); Art.roundStar(ctx, q[0], q[1], 31 + Math.sin(t * 3 + i) * 3, GOLD, '#ffffff'); Art.sparkle(ctx, q[0], q[1], 48, ICE); }
      for (const f of this.flights) { const k = G.ease.outQuad(f.t), x = f.from[0] + (f.to[0] - f.from[0]) * k, y = f.from[1] + (f.to[1] - f.from[1]) * k - Math.sin(k * Math.PI) * 100; Art.roundStar(ctx, x, y, 28, GOLD, '#ffffff'); }
      if (this.path.length > 1) catBody(ctx, [[155, 535], [220, 500]].concat(this.path), t, { raw: true, headScale: 0.55 });
      else catBody(ctx, [[155, 535], [225, 505], [275, 530]], t, { raw: true, headScale: 0.55 });
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = i < this.score ? 1 : 0.2; Art.roundStar(ctx, 520 + i * 240, 175, 25, GOLD, '#ffffff'); ctx.restore(); }
      if (!this.score && !this.drawing) { const q = this.starPos(0, t); handLoop(ctx, q[0], q[1], 82, t); }
    }
  });

  // 3. Мост реагирует на вес жителя; две опоры можно поправлять до и во время перехода.
  game('catpath', 'catBridge', 'Кот-мост', {
    init() { this.handles = [[460, 510], [820, 510]]; this.needs = [450, 410, 370]; this.index = 0; this.drag = -1; this.stable = 0; this.walking = false; this.progress = 0; this.crossed = []; },
    pts(sag) { return samples([[160, 350], this.handles[0], this.handles[1], [1120, 350]], sag || 0); },
    down(x, y) { this.drag = this.handles.findIndex(h => dist(x, y, h[0], h[1]) < 90); },
    move(x, y) { if (this.drag >= 0) this.handles[this.drag][1] = clamp(y, 300, 535); },
    up() { this.drag = -1; },
    tick(dt) {
      if (this.index >= 3) return;
      if (!this.walking) {
        if (this.handles.every(h => Math.abs(h[1] - this.needs[this.index]) < 48)) this.stable += dt; else this.stable = 0;
        if (this.stable > 0.75) { this.walking = true; this.progress = 0; }
      } else {
        this.progress += dt * (0.43 - this.index * 0.035);
        if (this.progress >= 1) { this.crossed.push(this.index); this.index++; this.score = this.index; this.walking = false; this.stable = 0; pop(1080, 300, GREEN, 16); if (this.index === 3) this.win('Все перешли!'); }
      }
    },
    render(ctx, t) {
      header(ctx, this, this.index / 3);
      island(ctx, 145, 390, 0.9, WHITE); island(ctx, 1135, 390, 0.9, WHITE, this.index === 3);
      if (this.index < 3 && !this.walking) { const y = this.needs[this.index], ghost = samples([[160, 350], [460, y], [820, y], [1120, 350]], 0); strokePath(ctx, ghost, 'rgba(255,255,255,0.55)', 5, [8, 10]); }
      const sag = this.walking ? 10 + this.index * 7 : 0, pts = this.pts(sag); catBody(ctx, pts, t, { raw: true, happy: this.won });
      for (const h of this.handles) { ctx.beginPath(); ctx.arc(h[0], h[1], 28 + Math.sin(t * 5) * 3, 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); }
      if (this.index < 3) {
        if (this.walking) { const p = pts[Math.min(pts.length - 1, Math.floor(this.progress * (pts.length - 1)))]; creature(ctx, p[0], p[1] - 48, 0.72, [PINK, ICE, GOLD][this.index], true); }
        else creature(ctx, 210, 305, 0.72, [PINK, ICE, GOLD][this.index], false);
      }
      this.crossed.forEach((v, i) => creature(ctx, 1030 + i * 45, 325 - (i % 2) * 20, 0.55, [PINK, ICE, GOLD][v], true));
      if (!this.index && !this.walking && this.drag < 0) hand(ctx, this.handles[0], [460, this.needs[0]], t);
    }
  });

  // 4. Упругий батут: положение тела задаёт точку отскока и дугу полёта.
  game('catstretch', 'catTrampoline', 'Пушистый батут', {
    init() { this.starts = [500, 800, 650]; this.targets = [[1080, 330], [200, 330], [1080, 330]]; this.index = 0; this.center = [640, 445]; this.drag = false; this.state = 'fall'; this.flight = 0; this.reset(); },
    reset() { this.c = { x: this.starts[this.index], y: 155 }; this.state = 'fall'; this.flight = 0; },
    down(x, y) { if (dist(x, y, this.center[0], this.center[1]) < 115) this.drag = true; },
    move(x, y) { if (this.drag) { this.center[0] = clamp(x, 360, 920); this.center[1] = clamp(y, 370, 535); } },
    up() { this.drag = false; },
    tick(dt) {
      if (this.state === 'fall') {
        this.c.y += dt * (82 + this.index * 8);
        if (this.c.y >= this.center[1] - 62 && Math.abs(this.c.x - this.center[0]) < 155) { this.state = 'fly'; this.flight = 0; this.from = [this.c.x, this.c.y]; Sound.pop(1.25); pop(this.c.x, this.c.y, ICE, 10); }
        else if (this.c.y > 620) { this.c.y = 155; this.c.x = this.starts[this.index]; Sound.boing(); }
      } else {
        this.flight += dt * 0.72;
        if (this.flight >= 1) { this.score++; this.index++; pop(this.targets[this.index - 1][0], this.targets[this.index - 1][1], GOLD, 18); if (this.index >= 3) { this.state = 'done'; this.win('Все на островах!'); } else this.reset(); }
      }
    },
    render(ctx, t) {
      header(ctx, this, this.score / 3);
      island(ctx, 175, 385, 0.8, WHITE); island(ctx, 1105, 385, 0.8, WHITE);
      const target = this.targets[Math.min(this.index, 2)];
      if (this.index < 3 && this.state === 'fall') {
        const arc = []; for (let i = 0; i <= 20; i++) { const u = i / 20; arc.push([this.center[0] + (target[0] - this.center[0]) * u, this.center[1] - 70 + (target[1] - this.center[1] + 70) * u - Math.sin(u * Math.PI) * 190]); }
        strokePath(ctx, arc, 'rgba(255,255,255,0.35)', 4, [6, 11]);
      }
      catBody(ctx, [[280, 370], this.center, [1000, 370]], t, { raw: true, happy: this.won });
      if (this.index < 3) {
        if (this.state === 'fall') creature(ctx, this.c.x, this.c.y, 0.75, [PINK, ICE, GOLD][this.index], false);
        else { const u = clamp(this.flight, 0, 1), q = this.targets[this.index], x = this.from[0] + (q[0] - this.from[0]) * u, y = this.from[1] + (q[1] - this.from[1]) * u - Math.sin(u * Math.PI) * 190; creature(ctx, x, y, 0.75, [PINK, ICE, GOLD][this.index], true); }
      }
      for (let i = 0; i < this.score; i++) { const q = this.targets[i]; creature(ctx, q[0], q[1] - 15 - i * 12, 0.55, [PINK, ICE, GOLD][i], true); }
      if (!this.score && this.state === 'fall' && !this.drag) hand(ctx, this.center, [this.starts[0], 445], t);
    }
  });

  // 5. Живой транспортёр: развилку можно перестраивать, пока посылка уже движется.
  game('catparcels', 'catConveyor', 'Посылочный маршрут', {
    init() { this.types = [0, 1, 2, 1, 0, 2]; this.index = 0; this.lanes = [[1060, 205], [1100, 360], [1060, 515]]; this.junction = [600, 360]; this.lane = 1; this.drag = false; this.stage = 'in'; this.T = 0; },
    down(x, y) { if (dist(x, y, this.junction[0], this.junction[1]) < 105) this.drag = true; },
    move(x, y) { if (this.drag) { let best = 0; for (let i = 1; i < 3; i++) if (Math.abs(y - this.lanes[i][1]) < Math.abs(y - this.lanes[best][1])) best = i; this.lane = best; this.junction[1] = this.lanes[best][1]; } },
    up() { this.drag = false; },
    tick(dt) {
      if (this.index >= 6) return; this.T += dt * (this.stage === 'in' ? 0.62 : this.stage === 'out' ? 0.78 : 0.9);
      if (this.T < 1) return; this.T = 0;
      if (this.stage === 'in') this.stage = 'out';
      else if (this.stage === 'out') {
        if (this.lane === this.types[this.index]) { this.score++; this.index++; pop(this.lanes[this.lane][0], this.lanes[this.lane][1], GREEN, 14); if (this.index >= 6) this.win('Все посылки дома!'); else this.stage = 'in'; }
        else { this.stage = 'return'; Sound.boing(); }
      } else this.stage = 'in';
    },
    parcelPos() {
      const type = this.types[Math.min(this.index, 5)], q = this.lanes[this.lane], u = clamp(this.T, 0, 1);
      if (this.stage === 'in') return [140 + (this.junction[0] - 140) * u, 330 + (this.junction[1] - 330) * u - Math.sin(u * Math.PI) * 35, type];
      if (this.stage === 'out') return [this.junction[0] + (q[0] - this.junction[0]) * u, this.junction[1] + (q[1] - this.junction[1]) * u, type];
      return [q[0] + (this.junction[0] - q[0]) * u, q[1] + (this.junction[1] - q[1]) * u, type];
    },
    render(ctx, t) {
      header(ctx, this, this.score / 6);
      island(ctx, 135, 370, 0.72, WHITE);
      for (let i = 0; i < 3; i++) { const q = this.lanes[i]; island(ctx, q[0], q[1] + 35, 0.65, i === this.lane ? WHITE : '#8ca8c5', i === this.lane); if (i === 0) Art.roundStar(ctx, q[0], q[1] - 45, 20, GOLD, '#fff'); else if (i === 1) Art.heart(ctx, q[0], q[1] - 45, 22, PINK); else parcel(ctx, q[0], q[1] - 45, 2, 0.65); }
      for (let i = 0; i < 3; i++) if (i !== this.lane) strokePath(ctx, [this.junction, this.lanes[i]], 'rgba(190,230,255,0.2)', 18);
      catBody(ctx, [[140, 330], this.junction, this.lanes[this.lane]], t, { raw: true, happy: this.won });
      ctx.beginPath(); ctx.arc(this.junction[0], this.junction[1], 32 + Math.sin(t * 5) * 3, 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke();
      if (this.index < 6) { const p = this.parcelPos(); parcel(ctx, p[0], p[1] - 38, p[2], 0.82); }
      if (!this.score && !this.drag && this.stage === 'in') hand(ctx, this.junction, [600, this.lanes[this.types[0]][1]], t);
    }
  });

  function segmentHit(a, b, c, d) {
    const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]); if (Math.abs(den) < 0.001) return null;
    const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den, u = -((a[0] - b[0]) * (a[1] - c[1]) - (a[1] - b[1]) * (a[0] - c[0])) / den;
    if (t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98) return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; return null;
  }
  function crossings(pts) {
    const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = i + 2; j < pts.length - 1; j++) { if (i === 0 && j === pts.length - 2) continue; const q = segmentHit(pts[i], pts[i + 1], pts[j], pts[j + 1]); if (q) out.push(q); } return out;
  }

  // 6. Топология вместо цветового пазла: пересечения исчезают только от реального движения узлов.
  game('catknots', 'catUntangle', 'Распутай Ленту', {
    init() { this.pts = [[200, 360], [600, 180], [760, 500], [780, 170], [650, 520], [1080, 360]]; this.solved = [[200, 360], [390, 175], [575, 255], [760, 335], [940, 420], [1080, 360]]; this.drag = -1; this.moved = false; this.stable = 0; this.initial = crossings(this.pts).length; },
    down(x, y) { let best = 70; for (let i = 1; i < this.pts.length - 1; i++) { const d = dist(x, y, this.pts[i][0], this.pts[i][1]); if (d < best) { best = d; this.drag = i; } } },
    move(x, y) { if (this.drag > 0) { this.pts[this.drag] = [clamp(x, 120, 1160), clamp(y, 140, 570)]; this.moved = true; } },
    up() { this.drag = -1; },
    tick(dt) { const n = crossings(this.pts).length; this.score = Math.max(0, this.initial - n); if (this.moved && n === 0) this.stable += dt; else this.stable = 0; if (this.stable > 0.65) this.win('Ни одного узла!'); },
    render(ctx, t) {
      const cross = crossings(this.pts); header(ctx, this, this.initial ? (this.initial - cross.length) / this.initial : 1);
      catBody(ctx, this.pts, t, { raw: true, happy: this.won });
      for (let i = 1; i < this.pts.length - 1; i++) { const p = this.pts[i]; Art.ell(ctx, p[0], p[1], 24, 24, 'rgba(255,255,255,0.28)'); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
      for (const q of cross) { ctx.beginPath(); ctx.arc(q[0], q[1], 28 + Math.sin(t * 7) * 5, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = PINK; ctx.stroke(); }
      if (!this.moved && this.drag < 0) hand(ctx, this.pts[2], this.solved[2], t);
    }
  });

  // 7. Гирлянда — задача о распределении веса, а не о касании шести огней.
  game('catlights', 'catGarland', 'Ровная гирлянда', {
    init() { this.lights = [{ w: 1, u: 0.5 }, { w: 1, u: 0.85 }, { w: 2, u: 0.15 }, { w: 2, u: 0.55 }, { w: 3, u: 0.2 }, { w: 3, u: 0.9 }]; this.drag = -1; this.stable = 0; },
    sums() { const s = [0, 0, 0]; for (const l of this.lights) s[Math.min(2, Math.floor(l.u * 3))] += l.w; return s; },
    controls() { const s = this.sums(); return [[200, 260], [376, 260 + s[0] * 12], [640, 260 + s[1] * 12], [904, 260 + s[2] * 12], [1080, 260]]; },
    pos(l) { const p = this.controls(), x = 200 + 880 * l.u; for (let i = 0; i < p.length - 1; i++) if (x >= p[i][0] && x <= p[i + 1][0]) { const u = (x - p[i][0]) / (p[i + 1][0] - p[i][0]); return [x, p[i][1] + (p[i + 1][1] - p[i][1]) * u + 48]; } return [x, 330]; },
    down(x, y) { let best = 62; this.lights.forEach((l, i) => { const p = this.pos(l), d = dist(x, y, p[0], p[1]); if (d < best) { best = d; this.drag = i; } }); },
    move(x) { if (this.drag >= 0) this.lights[this.drag].u = clamp((x - 200) / 880, 0.04, 0.96); },
    up() { this.drag = -1; },
    tick(dt) { const s = this.sums(), balanced = s.every(v => v === 4); this.score = 6 - s.reduce((n, v) => n + Math.abs(v - 4) / 2, 0); if (balanced) this.stable += dt; else this.stable = 0; if (this.stable > 0.75) this.win('Гирлянда сияет!'); },
    render(ctx, t) {
      const s = this.sums(); header(ctx, this, clamp(this.score / 6, 0, 1));
      island(ctx, 175, 305, 0.7, WHITE); island(ctx, 1105, 305, 0.7, WHITE);
      const ghost = [[200, 260], [376, 308], [640, 308], [904, 308], [1080, 260]]; strokePath(ctx, samples(ghost, 0), 'rgba(255,255,255,0.4)', 4, [7, 10]);
      catBody(ctx, this.controls(), t, { raw: true, happy: this.won });
      this.lights.forEach((l, i) => { const p = this.pos(l), glow = s.every(v => v === 4); ctx.beginPath(); ctx.moveTo(p[0], p[1] - 40); ctx.lineTo(p[0], p[1] - 18); ctx.lineWidth = 4; ctx.strokeStyle = '#e9f6ff'; ctx.stroke(); Art.ell(ctx, p[0], p[1], 14 + l.w * 5, 17 + l.w * 5, glow ? GOLD : [ICE, PINK, '#b07cff'][l.w - 1]); for (let j = 0; j < l.w; j++) Art.roundStar(ctx, p[0] + (j - (l.w - 1) / 2) * 10, p[1], 4, '#ffffff', '#ffffff'); });
      if (this.drag < 0 && this.sums().join() === '5,3,4') { const l = this.lights[2], p = this.pos(l), target = this.pos({ u: 0.5, w: 2 }); hand(ctx, p, target, t); }
    }
  });

  // Собственный финал Лентосветии: связать дальние острова, провести жителей и зажечь тело-гирлянду.
  G.scenes[Starfrontier.finaleScene(ID)] = {
    enter() {
      this.replay = Starfrontier.data(ID).finale; this.phase = this.replay ? 3 : 0;
      this.path = [[170, 360]]; this.anchors = [[430, 250], [760, 455], [1100, 340]]; this.tail = [170, 360]; this.nextAnchor = 0; this.dragTail = false;
      this.tailY = 340; this.sag = 160; this.needs = [125, 80, 40]; this.resident = 0; this.crossed = []; this.walking = false; this.progress = 0; this.stable = 0;
      this.light = 0; this.trace = false; this.finalPts = [];
      if (this.replay) { this.path = [[170, 360]].concat(this.anchors); this.tailY = 460; this.sag = 40; this.resident = 3; this.crossed = [0, 1, 2]; this.finalPts = samples(this.path, 40); this.lamps = makeLamps(this.finalPts); this.light = 14; }
      UI.homeButton(this); this.nextBtn = UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: GREEN, pulse: true, hidden: !this.replay, onTap: () => G.go('home') });
      if (this.replay) Voice.say(SF_CONFIG[ID].finale);
    },
    down(x, y) {
      if ((this.phase === 0 || this.phase === 1) && dist(x, y, this.tail[0], this.tail[1]) < 110) { this.dragTail = true; return; }
      if (this.phase === 2) {
        const q = this.lamps[Math.min(this.light, this.lamps.length - 1)]; if (q && dist(x, y, q[0], q[1]) < 85) { this.trace = true; if (this.light === 0) this.light = 1; }
      }
    },
    move(x, y) {
      if (this.dragTail && this.phase === 0) {
        this.tail = [clamp(x, 90, 1190), clamp(y, 145, 575)]; const q = this.anchors[this.nextAnchor];
        if (q && dist(x, y, q[0], q[1]) < 68) {
          this.path.push([q[0], q[1]]); this.tail = [q[0], q[1]]; this.nextAnchor++; pop(q[0], q[1], ICE, 16);
          if (this.nextAnchor === 3) { this.phase = 1; this.tailY = q[1]; this.sag = 500 - this.tailY; }
        }
      } else if (this.dragTail && this.phase === 1) { this.tailY = clamp(y, 260, 500); this.tail = [1100, this.tailY]; this.sag = 500 - this.tailY; this.path[3] = [1100, this.tailY]; }
      if (this.trace && this.phase === 2) {
        let q = this.lamps[this.light]; while (q && dist(x, y, q[0], q[1]) < 72) { this.light++; pop(q[0], q[1], GOLD, 6); q = this.lamps[this.light]; }
        if (this.light >= 14) this.complete();
      }
    },
    up() { this.dragTail = false; this.trace = false; },
    complete() {
      if (this.phase === 3) return; this.phase = 3; Starfrontier.finish(ID); this.nextBtn.hidden = false; Sound.win();
      G.burst(640, 330, { kind: 'confetti', n: 110, colors: [ICE, PINK, GOLD, '#ffffff'], speed: 360 }); Voice.say(SF_CONFIG[ID].finale);
    },
    update(dt) {
      if (this.phase !== 1 || this.resident >= 3) return;
      if (!this.walking) {
        if (Math.abs(this.sag - this.needs[this.resident]) < 22) this.stable += dt; else this.stable = 0;
        if (this.stable > 0.65) { this.walking = true; this.progress = 0; }
      } else {
        this.progress += dt * (0.42 - this.resident * 0.035);
        if (this.progress >= 1) {
          this.crossed.push(this.resident); this.resident++; this.walking = false; this.stable = 0; pop(1080, 280, GREEN, 18);
          if (this.resident === 3) { this.phase = 2; this.sag = 40; this.tailY = 460; this.path[3] = [1100, 460]; this.finalPts = samples(this.path, 40); this.lamps = makeLamps(this.finalPts); this.light = 0; }
        }
      }
    },
    draw(ctx) {
      const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
      const progress = this.phase === 0 ? this.nextAnchor / 8 : this.phase === 1 ? (3 + this.resident) / 8 : this.phase === 2 ? (6 + this.light / 14 * 2) / 8 : 1;
      header(ctx, this, progress, 'Большой переход');
      island(ctx, 150, 405, 0.9, WHITE); island(ctx, 1130, 405, 0.9, WHITE, this.phase === 3); island(ctx, 430, 295, 0.55, '#c9efff'); island(ctx, 760, 500, 0.55, '#c9efff');
      if (this.phase === 0) {
        const q = this.anchors[this.nextAnchor]; if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 48 + Math.sin(t * 5) * 5, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.stroke(); }
        catBody(ctx, this.path.concat([this.tail]), t, { raw: true });
        if (!this.dragTail && q) hand(ctx, this.tail, q, t);
      } else {
        if (this.phase === 1 && !this.walking && this.resident < 3) strokePath(ctx, samples(this.path, this.needs[this.resident]), 'rgba(255,255,255,0.5)', 5, [8, 10]);
        const pts = samples(this.path, this.sag); catBody(ctx, pts, t, { raw: true, happy: this.phase === 3 });
        if (this.phase === 1) {
          ctx.beginPath(); ctx.arc(1100, this.tailY, 31 + Math.sin(t * 5) * 3, 0, Math.PI * 2); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.stroke();
          if (this.resident < 3) {
            if (this.walking) { const q = pts[Math.min(pts.length - 1, Math.floor(this.progress * (pts.length - 1)))]; creature(ctx, q[0], q[1] - 48, 0.72, [PINK, ICE, GOLD][this.resident], true); }
            else { creature(ctx, 220, 305, 0.72, [PINK, ICE, GOLD][this.resident], false); if (!this.dragTail) hand(ctx, [1100, this.tailY], [1100, 500 - this.needs[this.resident]], t); }
          }
        }
        this.crossed.forEach((v, i) => creature(ctx, 1030 + i * 45, 325 - (i % 2) * 20, 0.55, [PINK, ICE, GOLD][v], true));
        if (this.phase >= 2) {
          const lamps = this.lamps;
          lamps.forEach((q, i) => Art.roundStar(ctx, q[0], q[1], i < this.light ? 15 + Math.sin(t * 5 + i) * 2 : 10, i < this.light ? GOLD : '#6687b8', '#ffffff'));
          if (this.phase === 2 && !this.trace && this.light < 14) { const a = lamps[Math.min(this.light, 13)], b = lamps[Math.min(this.light + 1, 13)]; hand(ctx, a, b, t); }
        }
      }
    }
  };
})();
