// Семь игр Кострании: огонь и вода помогают друг другу, ошибки не отнимают прогресс.
'use strict';

function kostDragItems(sc, x, y) {
  for (let i = sc.items.length - 1; i >= 0; i--) { const o = sc.items[i]; if (!o.done && Math.hypot(x - o.x, y - o.y) < o.r + 18) { sc.drag = i; return true; } }
  return false;
}
function kostSparkIcon(ctx) { kostFlame(ctx, 0, 30, 0.38, 0, true); }
function kostWaterIcon(ctx) { kostJet(ctx, -35, -25, 30, 20, 0, 1); Art.ell(ctx, 30, 24, 13, 8, '#7ee8ff'); }

MG.game('kostspark', {
  icon: kostSparkIcon,
  say: 'Блуждающие искры потеряли свои костры! Перетащи каждую искру в каменный круг такого же цвета. Если отпустишь не там, искра просто вернётся.',
  init() {
    const src = [[190, 180], [190, 290], [190, 400], [190, 510], [390, 180], [390, 510]];
    const dst = [[780, 185], [1030, 185], [780, 350], [1030, 350], [780, 515], [1030, 515]];
    this.items = src.map((p, i) => ({ x: p[0], y: p[1], sx: p[0], sy: p[1], tx: dst[i][0], ty: dst[i][1], r: 28, color: KOST_COLORS[i], done: false })); this.drag = -1;
  },
  down(x, y) { kostDragItems(this, x, y); },
  move(x, y) { if (this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 70, 1210); o.y = M.clamp(y, 120, 610); } },
  up(x, y) {
    if (this.drag < 0) return; this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
    if (Math.hypot(o.x - o.tx, o.y - o.ty) < 76) { o.x = o.tx; o.y = o.ty; o.done = true; this.score++; Sound.fire(); G.burst(o.x, o.y, { kind: 'star', n: 12, colors: [o.color, '#fff3a0'] }); if (this.score === 6) this.win('Все искры дома! Каждый костёр горит только внутри своего каменного круга.'); }
    else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Это другой круг. Ищи кольцо такого же цвета, как искра!'); }
  },
  render(ctx, t) {
    MG.bar(ctx, this.score / 6, 'Искры в безопасных кругах: ' + this.score + ' / 6', '#ff9a3c'); MG.hint(ctx, 'Перетаскивай искры по цвету', 105);
    this.items.forEach((o, i) => { if (!o.done) { ctx.save(); ctx.globalAlpha = 0.35; Art.ell(ctx, o.tx, o.ty, 68, 68); ctx.lineWidth = 10; ctx.strokeStyle = o.color; ctx.stroke(); ctx.restore(); } kostFlame(ctx, o.tx, o.ty + 38, 0.55, t + i, o.done); });
    this.items.forEach((o, i) => { if (o.done) return; Art.roundStar(ctx, o.x, o.y, 31 + Math.sin(t * 4 + i) * 3, o.color, '#6c4059'); if (this.drag === i) Art.sparkle(ctx, o.x, o.y, 40, '#ffffff'); });
  },
});

MG.game('kostwater', {
  icon: kostWaterIcon,
  say: 'Удерживай палец на опасных огоньках. Плеск направит туда воду и погасит их. Можно отпустить и продолжить: уже набранное охлаждение сохранится!',
  init() {
    const pts = [[500, 220], [700, 210], [920, 230], [470, 445], [710, 430], [960, 455]];
    this.fires = pts.map(p => ({ x: p[0], y: p[1], heat: 1 })); this.target = -1;
  },
  pick(x, y) { let best = -1, dist = 82; this.fires.forEach((f, i) => { const d = Math.hypot(x - f.x, y - f.y); if (f.heat > 0 && d < dist) { best = i; dist = d; } }); this.target = best; },
  down(x, y) { this.pick(x, y); if (this.target < 0) Voice.say('Коснись одного из шести огоньков и держи палец, пока он не станет прохладным.'); },
  move(x, y) { if (this.target >= 0 && Math.hypot(x - this.fires[this.target].x, y - this.fires[this.target].y) > 115) this.pick(x, y); },
  up() { this.target = -1; },
  tick(dt) {
    if (this.target < 0) return; const f = this.fires[this.target]; f.heat = Math.max(0, f.heat - dt * 1.5);
    if (f.heat === 0) { this.score++; Sound.pop(0.75); G.burst(f.x, f.y, { kind: 'dot', n: 14, colors: ['#7ee8ff', '#d8fbff'] }); this.target = -1; if (this.score === 6) this.win('Ш-ш-ш! Все опасные огоньки погашены. Добрые костры в каменных кругах остались нетронутыми.'); }
  },
  render(ctx, t) {
    MG.bar(ctx, this.score / 6, 'Опасные огоньки: ' + this.score + ' / 6', '#7ee8ff'); MG.hint(ctx, 'Нажми на огонёк и удерживай', 105);
    Art.dragon(ctx, 205, 610, 0.72, { kind: 'plesk', t, happy: this.won, mouth: this.target >= 0 ? 1 : 0 });
    kostFlame(ctx, 230, 460, 0.65, t, true); UI.text(ctx, 'Добрый костёр не трогаем', 230, 545, 19, '#fff3c0', 'center', true);
    this.fires.forEach((f, i) => {
      if (f.heat > 0) { ctx.save(); ctx.globalAlpha = 0.35 + f.heat * 0.65; kostFlame(ctx, f.x, f.y + 45, 0.55 + f.heat * 0.15, t + i, true); ctx.restore(); Art.rr(ctx, f.x - 40, f.y + 75, 80, 12, 6); ctx.fillStyle = '#25354e'; ctx.fill(); Art.rr(ctx, f.x - 39, f.y + 76, 78 * f.heat, 10, 5); ctx.fillStyle = '#ff9a3c'; ctx.fill(); }
      else { Art.ell(ctx, f.x, f.y + 25, 50, 18, '#528ca5'); for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = 0.3; Art.ell(ctx, f.x - 20 + k * 20, f.y - 20 - (t * 16 + k * 19) % 45, 15, 22, '#d8fbff'); ctx.restore(); } }
    });
    if (this.target >= 0) { const f = this.fires[this.target]; kostJet(ctx, 295, 430, f.x, f.y + 15, t, 1); Art.sparkle(ctx, f.x, f.y, 42, '#ffffff'); }
  },
});

MG.game('kostwood', {
  icon(ctx) { Art.rr(ctx, -35, -8, 70, 16, 8); ctx.fillStyle = '#87503a'; ctx.fill(); kostFlame(ctx, 0, 20, 0.25, 0, true); },
  say: 'Сложи три безопасных костра. Перетаскивай поленья из нижней кучи в любой каменный круг. В каждом должно быть по три полена!',
  init() {
    this.camps = [350, 640, 930].map(x => ({ x, y: 390, logs: 0 }));
    this.items = Array.from({ length: 9 }, (_, i) => ({ x: 250 + (i % 5) * 175, y: 565 + Math.floor(i / 5) * 55, sx: 0, sy: 0, r: 40, angle: (i % 3 - 1) * 0.18, done: false }));
    this.items.forEach(o => { o.sx = o.x; o.sy = o.y; }); this.drag = -1;
  },
  down(x, y) { kostDragItems(this, x, y); },
  move(x, y) { if (this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 70, 1210); o.y = M.clamp(y, 140, 625); } },
  up(x, y) {
    if (this.drag < 0) return; this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
    let camp = null; for (const c of this.camps) if (c.logs < 3 && Math.hypot(o.x - c.x, o.y - c.y) < 105) { camp = c; break; }
    if (camp) {
      const slot = camp.logs++; o.done = true; o.x = camp.x; o.y = camp.y + 18 - slot * 8; o.angle = slot % 2 ? -0.45 : 0.45; this.score++; Sound.bump();
      if (camp.logs === 3) { Sound.fire(); G.burst(camp.x, camp.y - 65, { kind: 'star', n: 16, colors: ['#ffd23f', '#ff9a3c'] }); }
      if (this.score === 9) this.win('Три костра сложены! Поленья лежат внутри каменных кругов, а пламя — ровное и безопасное.');
    } else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Положи полено в каменный круг, где ещё меньше трёх поленьев.'); }
  },
  render(ctx, t) {
    MG.bar(ctx, this.score / 9, 'Поленья на своих местах: ' + this.score + ' / 9', '#ff9a3c'); MG.hint(ctx, 'Три полена в каждый круг', 105);
    this.camps.forEach((c, i) => { kostFlame(ctx, c.x, c.y + 35, 0.95, t + i, c.logs >= 3); UI.text(ctx, c.logs + ' / 3', c.x, c.y + 105, 23, '#fff3c0', 'center', true); });
    this.items.forEach(o => { if (o.done && o.y < 500) return; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.angle); Art.rr(ctx, -57, -14, 114, 28, 13); ctx.fillStyle = '#87503a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#543044'; ctx.stroke(); Art.ell(ctx, 48, 0, 12, 11, '#d69a64'); ctx.restore(); });
    this.camps.forEach(c => this.items.filter(o => o.done && Math.abs(o.x - c.x) < 2).forEach(o => { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.angle); Art.rr(ctx, -57, -14, 114, 28, 13); ctx.fillStyle = '#87503a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#543044'; ctx.stroke(); ctx.restore(); }));
  },
});

MG.game('kostchannels', {
  icon(ctx) { ctx.beginPath(); ctx.moveTo(-38, -25); ctx.bezierCurveTo(25, -35, -30, 25, 38, 25); ctx.lineWidth = 12; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); Art.roundStar(ctx, 35, -25, 13, '#41d982', null); },
  say: 'Проведи три ручья от голубых родников к сухим садам. Можно отпускать палец и продолжать с последней точки. Вода пойдёт только в конце пути!',
  init() {
    this.routes = [
      { start: [190, 210], end: [1050, 220], color: '#7ee8ff', path: [], active: false, done: false },
      { start: [190, 375], end: [1050, 385], color: '#41d982', path: [], active: false, done: false },
      { start: [190, 540], end: [1050, 550], color: '#ff7eb6', path: [], active: false, done: false },
    ]; this.active = -1;
  },
  down(x, y) {
    for (let i = 0; i < this.routes.length; i++) { const r = this.routes[i]; if (r.done) continue; const last = r.path.length ? r.path[r.path.length - 1] : r.start; if (Math.hypot(x - last[0], y - last[1]) < 90) { this.active = i; r.active = true; if (!r.path.length) r.path.push(r.start.slice()); return; } }
  },
  move(x, y) {
    if (this.active < 0) return; const r = this.routes[this.active], last = r.path[r.path.length - 1]; if (Math.hypot(x - last[0], y - last[1]) < 10) return;
    r.path.push([M.clamp(x, 120, 1150), M.clamp(y, r.start[1] - 80, r.start[1] + 80)]); if (r.path.length > 100) r.path.splice(1, 1);
  },
  up(x, y) {
    if (this.active < 0) return; this.move(x, y); const i = this.active, r = this.routes[i]; r.active = false; this.active = -1; const last = r.path[r.path.length - 1];
    if (last && Math.hypot(last[0] - r.end[0], last[1] - r.end[1]) < 100 && merLen(r.path) > 650) {
      r.done = true; r.path = [r.start.slice(), [430, r.start[1] + 20], [730, r.end[1] - 15], r.end.slice()]; this.score++; Sound.pop(0.8 + i * 0.12); G.burst(r.end[0], r.end[1], { kind: 'heart', n: 10, colors: [r.color, '#41d982'], up: true, g: -30 }); if (this.score === 3) this.win('Три ручья добрались до садов! Вода Плеска больше не пропадает — она помогает тёплым растениям расти.');
    } else Voice.say('Ручей сохранён! Продолжай с его светящегося конца до сада такого же цвета.');
  },
  render(ctx, t) {
    MG.bar(ctx, this.score / 3, 'Ручьи добрались до садов: ' + this.score + ' / 3', '#7ee8ff'); MG.hint(ctx, 'Веди воду слева направо', 105);
    this.routes.forEach((r, i) => {
      if (!r.path.length) { ctx.save(); ctx.setLineDash([9, 11]); ctx.beginPath(); ctx.moveTo(r.start[0], r.start[1]); ctx.bezierCurveTo(430, r.start[1] - 45, 760, r.end[1] + 45, r.end[0], r.end[1]); ctx.lineWidth = 5; ctx.strokeStyle = r.color; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.restore(); }
      if (r.path.length > 1) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(r.path[0][0], r.path[0][1]); r.path.slice(1).forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineWidth = 22; ctx.strokeStyle = '#315f82'; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = r.color; ctx.stroke(); }
      Art.ell(ctx, r.start[0], r.start[1], 43, 43, '#315f82'); Art.ell(ctx, r.start[0], r.start[1], 29, 29, r.color); Art.bubble(ctx, r.start[0], r.start[1] - 45, 14, t + i);
      Art.ell(ctx, r.end[0], r.end[1] + 35, 90, 28, r.done ? '#6b7654' : '#625461'); for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(r.end[0] + k * 38, r.end[1] + 25); ctx.lineTo(r.end[0] + k * 38, r.end[1] - (r.done ? 45 : 5)); ctx.lineWidth = 10; ctx.strokeStyle = r.done ? '#41b982' : '#777080'; ctx.stroke(); if (r.done) Art.roundStar(ctx, r.end[0] + k * 38, r.end[1] - 55, 18, r.color, '#59405d'); }
      if (!r.done) Art.sparkle(ctx, r.end[0], r.end[1], 32 + Math.sin(t * 3 + i) * 5, r.color);
    });
  },
});

MG.game('kostshield', {
  icon(ctx) { ctx.beginPath(); ctx.arc(0, 0, 38, Math.PI, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = '#b07cff'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 38); ctx.stroke(); Art.sparkle(ctx, 0, -15, 15, '#ffd23f'); },
  say: 'Двигай волшебный зонт пальцем влево и вправо. Лови десять летящих искр, пока они не спугнули светлячков. Пропущенная искра просто вернётся наверх!',
  init() { this.shieldX = 640; this.sparks = Array.from({ length: 4 }, (_, i) => ({ x: 300 + i * 220, y: 120 - i * 100, speed: 90 + i * 12 })); this.caught = 0; this.flies = [360, 500, 640, 780, 920, 1060]; },
  down(x) { this.shieldX = M.clamp(x, 170, 1110); },
  move(x) { this.shieldX = M.clamp(x, 170, 1110); },
  tick(dt) {
    for (const s of this.sparks) {
      s.y += s.speed * dt;
      if (s.y > 505 && s.y < 570 && Math.abs(s.x - this.shieldX) < 105) { this.caught++; this.score = this.caught; Sound.pop(0.9 + this.caught % 5 * 0.08); G.burst(s.x, 510, { kind: 'star', n: 8, colors: ['#ffd23f', '#b07cff'] }); s.y = 105; s.x = 260 + M.rnd(0, 760); s.speed = 90 + Math.min(55, this.caught * 3); if (this.caught >= 10) { this.win('Десять искр пойманы! Светлячки спокойно танцуют, а опасные искры снова стали добрыми огоньками.'); return; } }
      else if (s.y > 585) { s.y = 105; s.x = 260 + M.rnd(0, 760); Sound.boing(); }
    }
  },
  render(ctx, t) {
    MG.bar(ctx, this.caught / 10, 'Зонт поймал искры: ' + this.caught + ' / 10', '#b07cff'); MG.hint(ctx, 'Двигай зонт внизу экрана', 105);
    this.flies.forEach((x, i) => { Art.sparkle(ctx, x, 390 + Math.sin(t * 2 + i) * 35, 16, '#fff3a0'); Art.ell(ctx, x, 390 + Math.sin(t * 2 + i) * 35, 8, 12, '#ff9a3c'); });
    for (const s of this.sparks) { Art.roundStar(ctx, s.x, s.y, 18, '#ff9a3c', '#74384e'); ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.moveTo(s.x, s.y - 45); ctx.lineTo(s.x, s.y - 15); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(this.shieldX - 110, 535); ctx.quadraticCurveTo(this.shieldX, 445, this.shieldX + 110, 535); ctx.quadraticCurveTo(this.shieldX + 55, 505, this.shieldX, 535); ctx.quadraticCurveTo(this.shieldX - 55, 505, this.shieldX - 110, 535); ctx.fillStyle = '#b07cff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff3c0'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(this.shieldX, 530); ctx.lineTo(this.shieldX, 610); ctx.lineWidth = 10; ctx.strokeStyle = '#fff3c0'; ctx.stroke();
  },
});

MG.game('kostkettles', {
  icon(ctx) { Art.rr(ctx, -32, -25, 64, 58, 16); ctx.fillStyle = '#ff7eb6'; ctx.fill(); ctx.beginPath(); ctx.arc(32, 0, 24, -1.2, 1.2); ctx.lineWidth = 8; ctx.strokeStyle = '#fff3c0'; ctx.stroke(); Art.ell(ctx, -8, -34, 9, 13, '#d8fbff'); },
  say: 'Наполни четыре чайника до зелёной отметки. Удерживай палец на чайнике, а в нужный момент отпусти. Если воды мало или много, попробуй ещё — готовые чайники не остынут!',
  init() { this.kettles = [280, 520, 760, 1000].map((x, i) => ({ x, y: 390, level: 0, dir: 1, done: false, phase: i * 0.2 })); this.active = -1; },
  down(x, y) { for (let i = 0; i < 4; i++) { const k = this.kettles[i]; if (!k.done && Math.abs(x - k.x) < 100 && Math.abs(y - k.y) < 145) { this.active = i; return; } } },
  up() {
    if (this.active < 0) return; const k = this.kettles[this.active]; this.active = -1;
    if (k.level >= 0.62 && k.level <= 0.9) { k.done = true; this.score++; Sound.chime(0.9 + this.score * 0.1); G.burst(k.x, k.y - 100, { kind: 'heart', n: 8, colors: ['#ff7eb6', '#7ee8ff'], up: true, g: -40 }); if (this.score === 4) this.win('Все чайники наполнены! Тёплый чай готов для жителей костровых полян.'); }
    else { Sound.boing(); Voice.say(k.level < 0.62 ? 'Пока мало воды. Удерживай палец чуть дольше, до зелёной полосы!' : 'Воды многовато. Подожди, пока уровень опустится до зелёной полосы, и отпусти!'); }
  },
  tick(dt) { this.kettles.forEach(k => { if (k.done) return; if (this.active >= 0 && this.kettles[this.active] === k) k.level += dt * 0.52 * k.dir; else k.level += dt * 0.18 * k.dir; if (k.level >= 1) { k.level = 1; k.dir = -1; } if (k.level <= 0) { k.level = 0; k.dir = 1; } }); },
  render(ctx, t) {
    MG.bar(ctx, this.score / 4, 'Чайники готовы: ' + this.score + ' / 4', '#ff7eb6'); MG.hint(ctx, 'Держи палец → отпусти на зелёной полосе', 105);
    this.kettles.forEach((k, i) => {
      Art.rr(ctx, k.x - 78, 185, 156, 28, 12); ctx.fillStyle = 'rgba(35,30,60,0.65)'; ctx.fill(); Art.rr(ctx, k.x - 70, 189, 140 * k.level, 20, 9); ctx.fillStyle = '#7ee8ff'; ctx.fill();
      Art.rr(ctx, k.x - 85, k.y - 90, 170, 180, 35); ctx.fillStyle = k.done ? '#ff9ad5' : '#775f91'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff3c0'; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(k.x - 72, k.y - 75, 144, 150); ctx.clip(); Art.rr(ctx, k.x - 72, k.y + 75 - 150 * k.level, 144, 150 * k.level, 10); ctx.fillStyle = '#59c7df'; ctx.fill(); ctx.restore();
      Art.rr(ctx, k.x - 75, k.y - 75 + 150 * (1 - 0.9), 150, 150 * 0.28, 4); ctx.fillStyle = 'rgba(65,217,130,0.25)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#41d982'; ctx.stroke();
      ctx.beginPath(); ctx.arc(k.x + 85, k.y, 52, -1.25, 1.25); ctx.lineWidth = 16; ctx.strokeStyle = '#fff3c0'; ctx.stroke();
      if (k.done) { UI.text(ctx, 'ГОТОВ', k.x, k.y + 125, 22, '#fff3c0', 'center', true); for (let j = 0; j < 2; j++) { ctx.save(); ctx.globalAlpha = 0.3; Art.ell(ctx, k.x - 15 + j * 30, k.y - 130 - (t * 15 + j * 20) % 40, 15, 22, '#d8fbff'); ctx.restore(); } }
      else if (this.active === i) Art.sparkle(ctx, k.x, k.y, 70, '#ffffff');
    });
  },
});

MG.game('koststeam', {
  icon(ctx) { for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.6; Art.ell(ctx, -25 + i * 25, 15 - i * 18, 15, 20, '#d8fbff'); ctx.restore(); } Art.roundStar(ctx, 0, 15, 18, '#ffd23f', null); },
  say: 'Поверни пять вентилей к светящимся стрелкам. Касайся вентиль, пока его труба не совпадёт с зелёной меткой. Правильный вентиль зафиксируется сам!',
  init() { const pts = [[300, 245, 1], [640, 200, 2], [980, 245, 3], [440, 480, 0], [840, 480, 1]]; this.valves = pts.map((p, i) => ({ x: p[0], y: p[1], want: p[2], rot: (p[2] + 1 + i % 2) % 4, done: false })); },
  down(x, y) {
    for (const v of this.valves) if (!v.done && Math.hypot(x - v.x, y - v.y) < 90) {
      v.rot = (v.rot + 1) % 4; Sound.boing(); if (v.rot === v.want) { v.done = true; this.score++; Sound.chime(0.85 + this.score * 0.1); G.burst(v.x, v.y, { kind: 'dot', n: 10, colors: ['#d8fbff', '#41d982'] }); if (this.score === 5) this.win('Все вентили открыты! Тёплый пар дошёл до цветка — теперь Кострания готова к большому финалу!'); }
      return;
    }
  },
  render(ctx, t) {
    MG.bar(ctx, this.score / 5, 'Паровые вентили: ' + this.score + ' / 5', '#41d982'); MG.hint(ctx, 'Совмести трубу с зелёной стрелкой', 105);
    kostFlower(ctx, 640, 625, 0.62, t, this.won);
    this.valves.forEach((v, i) => {
      const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI], a = angles[v.rot], wantA = angles[v.want];
      ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(640, 380); ctx.lineWidth = 18; ctx.strokeStyle = v.done ? 'rgba(126,232,255,0.65)' : 'rgba(100,90,120,0.45)'; ctx.stroke();
      ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(wantA); ctx.beginPath(); ctx.moveTo(48, 0); ctx.lineTo(85, 0); ctx.lineTo(68, -16); ctx.moveTo(85, 0); ctx.lineTo(68, 16); ctx.lineWidth = 7; ctx.strokeStyle = '#41d982'; ctx.stroke(); ctx.restore();
      Art.ell(ctx, v.x, v.y, 64, 64, v.done ? '#3b9ca8' : '#675477'); ctx.lineWidth = 7; ctx.strokeStyle = v.done ? '#d8fbff' : '#c4b2d0'; ctx.stroke();
      ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(a); Art.rr(ctx, 0, -11, 75, 22, 10); ctx.fillStyle = v.done ? '#d8fbff' : '#ff9a3c'; ctx.fill(); ctx.restore();
      Art.ell(ctx, v.x, v.y, 17, 17, '#fff3c0'); if (!v.done) UI.text(ctx, 'КАСАЙСЯ', v.x, v.y + 100, 19, '#fff3c0', 'center', true);
      if (v.done) for (let k = 0; k < 2; k++) { ctx.save(); ctx.globalAlpha = 0.3; Art.ell(ctx, v.x - 15 + k * 30, v.y - 90 - (t * 18 + k * 23) % 45, 17, 25, '#d8fbff'); ctx.restore(); }
    });
  },
});
