// Семь творческих игр Маляндрии. Здесь нет неправильного рисунка или потери прогресса.
'use strict';

function malGamePanel(ctx, title, n, total, color) {
  MG.bar(ctx, n / total, title + ' • ' + n + ' / ' + total, color);
}
function malPalette(ctx, selected, y) {
  MAL_COLORS.forEach((c, i) => {
    const x = 430 + i * 84; Art.ell(ctx, x, y || 625, 29, 29, c); ctx.lineWidth = selected === i ? 7 : 3; ctx.strokeStyle = selected === i ? '#ffffff' : '#553b68'; ctx.stroke();
    if (selected === i) Art.sparkle(ctx, x, (y || 625) - 38, 11, '#ffffff');
  });
}
function malPaletteHit(x, y, yy) { const row = yy || 625; if (Math.abs(y - row) > 45) return -1; for (let i = 0; i < MAL_COLORS.length; i++) if (Math.hypot(x - (430 + i * 84), y - row) < 43) return i; return -1; }
function malShape(ctx, shape, x, y, size, color) {
  if (shape === 'heart') Art.heart(ctx, x, y, size * 1.5, color);
  else if (shape === 'dot') Art.ell(ctx, x, y, size * 0.62, size * 0.62, color);
  else Art.roundStar(ctx, x, y, size, color, '#694b82');
}

MG.game('malpaint', {
  init() { this.color = 0; this.hills = [null, null, null, null, null, null]; },
  say: 'Выбери любую краску и касайся белых холмов. Можно раскрасить каждый по-своему — неправильных сочетаний нет!',
  down(x, y) {
    const ci = malPaletteHit(x, y); if (ci >= 0) { this.color = ci; Sound.pop(1); return; }
    const pts = [[280, 280], [540, 250], [830, 285], [370, 470], [670, 450], [990, 465]];
    for (let i = 0; i < pts.length; i++) if (!this.hills[i] && Math.abs(x - pts[i][0]) < 125 && Math.abs(y - pts[i][1]) < 85) {
      this.hills[i] = MAL_COLORS[this.color]; Sound.pop(0.9 + i * 0.05); G.burst(x, y, { kind: 'dot', n: 9, colors: [this.hills[i], '#ffffff'], speed: 90 });
      Malyandria.remember('hills', this.hills.filter(Boolean)); if (this.hills.every(Boolean)) this.win('Все холмы получили твои цвета! Они уже появились на планете.'); return;
    }
  },
  render(ctx, t) {
    malGamePanel(ctx, 'Раскрась холмы', this.hills.filter(Boolean).length, 6, '#ff7eb6'); MG.hint(ctx, 'Выбери краску • Коснись любого белого холма', 105);
    const pts = [[280, 280], [540, 250], [830, 285], [370, 470], [670, 450], [990, 465]];
    pts.forEach((p, i) => {
      ctx.save(); ctx.shadowColor = 'rgba(55,30,75,0.25)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 7;
      ctx.beginPath(); ctx.moveTo(p[0] - 115, p[1] + 55); ctx.quadraticCurveTo(p[0], p[1] - 115, p[0] + 115, p[1] + 55); ctx.closePath(); ctx.fillStyle = this.hills[i] || '#fffdf4'; ctx.fill(); ctx.restore();
      ctx.lineWidth = 4; ctx.strokeStyle = '#79588d'; if (!this.hills[i]) ctx.setLineDash([9, 8]); ctx.stroke(); ctx.setLineDash([]);
      if (!this.hills[i]) Art.sparkle(ctx, p[0], p[1], 16 + Math.sin(t * 3 + i) * 3, '#b07cff');
    });
    malPalette(ctx, this.color); MG.buddy(ctx, this, 1120, 610, 0.4);
  },
});

MG.game('malbridge', {
  init() { this.paths = [null, null, null]; this.active = -1; this.current = null; },
  say: 'Нарисуй три моста через реки. Веди линию от светящегося берега к другому. Можно отпустить палец и продолжить с конца линии!',
  down(x, y) {
    for (let i = 0; i < 3; i++) {
      if (this.paths[i] && this.paths[i].done) continue;
      const p = this.paths[i], target = p ? p.pts[p.pts.length - 1] : [285, 275 + i * 140];
      if (Math.hypot(x - target[0], y - target[1]) < 75) { this.active = i; this.current = p ? p.pts : [[285, 275 + i * 140]]; if (!p) this.current.push([x, y]); return; }
    }
  },
  move(x, y) {
    if (this.active < 0 || !this.current) return; const last = this.current[this.current.length - 1];
    if (Math.hypot(x - last[0], y - last[1]) < 10) return;
    this.current.push([M.clamp(x, 250, 1020), M.clamp(y, 170, 610)]); if (this.current.length > 90) this.current.splice(1, 1);
  },
  up(x, y) {
    if (this.active < 0 || !this.current) return; this.move(x, y);
    const i = this.active, done = this.current[this.current.length - 1][0] >= 930 && malLength(this.current) > 350;
    this.paths[i] = { pts: malSimplify(this.current, 28), done };
    if (done) { Sound.chime(1 + i * 0.1); G.burst(x, y, { kind: 'star', n: 10, colors: ['#ffd23f', '#7ee8ff'] }); }
    Malyandria.remember('bridges', this.paths.filter(p => p && p.done).map(p => p.pts));
    this.active = -1; this.current = null;
    if (this.paths.filter(p => p && p.done).length === 3) this.win('Три авторских моста готовы! По ним уже можно пройти на планете.');
  },
  render(ctx, t) {
    const done = this.paths.filter(p => p && p.done).length; malGamePanel(ctx, 'Нарисуй мосты', done, 3, '#ffd23f'); MG.hint(ctx, 'Веди слева направо • Отпускание не стирает линию', 105);
    for (let i = 0; i < 3; i++) {
      const y = 275 + i * 140; Art.rr(ctx, 430, y - 45, 420, 90, 35); ctx.fillStyle = '#7ecfee'; ctx.fill();
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(450, y - 24 + k * 24); ctx.quadraticCurveTo(640, y - 35 + k * 24 + Math.sin(t + i) * 5, 830, y - 24 + k * 24); ctx.lineWidth = 3; ctx.strokeStyle = '#d8fbff'; ctx.stroke(); }
      const p = this.paths[i], start = p ? p.pts[p.pts.length - 1] : [285, y];
      Art.ell(ctx, 285, y, 28, 28, p && p.done ? '#41d982' : '#ffd23f'); Art.ell(ctx, 960, y, 28, 28, '#fff3a0');
      if (!p || !p.done) Art.sparkle(ctx, start[0], start[1], 20 + Math.sin(t * 4 + i) * 3, '#ff7eb6');
      if (p) malStroke(ctx, p.pts, p.done ? '#ffd8a8' : '#ff9a3c', 13);
      if (p && p.done) Art.roundStar(ctx, 960, y, 15, '#41d982', '#694b82');
    }
    if (this.current && this.active >= 0) malStroke(ctx, this.current, '#ff9a3c', 13); MG.buddy(ctx, this, 1120, 620, 0.38);
  },
});

MG.game('malmix', {
  init() { this.pots = ['#ff5e9a', '#ffd23f', '#41bfff', '#b07cff']; this.selected = []; this.mixes = []; },
  say: 'Выбирай любые два разных цвета и смешивай новые краски. Создай четыре разных сочетания. Повтор просто можно заменить другим!',
  down(x, y) {
    for (let i = 0; i < 4; i++) if (Math.hypot(x - (350 + i * 195), y - 565) < 72) {
      if (this.selected.includes(i)) { this.selected = this.selected.filter(v => v !== i); Sound.pop(0.8); return; }
      this.selected.push(i); Sound.pop(0.9 + i * 0.08);
      if (this.selected.length === 2) {
        const pair = this.selected.slice().sort((a, b) => a - b), key = pair.join('-');
        if (!this.mixes.some(m => m.key === key)) {
          const mixColors = { '0-1': '#ff9a3c', '0-2': '#b07cff', '0-3': '#ff7eb6', '1-2': '#41d982', '1-3': '#d69aff', '2-3': '#7ee8ff' };
          this.mixes.push({ key, color: mixColors[key] }); Malyandria.remember('mixes', this.mixes.map(m => m.key)); Sound.magic(); G.burst(640, 325, { kind: 'star', n: 16, colors: [mixColors[key], '#ffffff'] });
          if (this.mixes.length === 4) this.win('Четыре новые краски! Теперь у жителей есть твоя собственная палитра.');
        } else G.toast('Такая краска уже есть. Выбери другую пару!', 'star');
        this.selected = [];
      }
      return;
    }
  },
  render(ctx, t) {
    malGamePanel(ctx, 'Волшебные краски', this.mixes.length, 4, '#b07cff'); MG.hint(ctx, 'Выбери два разных цвета • Повтор ничего не отнимает', 105);
    Art.ell(ctx, 640, 330, 125, 105, '#fffdf4'); ctx.lineWidth = 8; ctx.strokeStyle = '#79588d'; ctx.stroke();
    const last = this.mixes[this.mixes.length - 1]; Art.ell(ctx, 640, 350, 95, 55, last ? last.color : '#eee4f2');
    this.selected.forEach((v, i) => Art.ell(ctx, 610 + i * 60, 315, 30, 30, this.pots[v]));
    if (!last && !this.selected.length) Art.sparkle(ctx, 640, 335, 32 + Math.sin(t * 3) * 5, '#b07cff');
    this.mixes.forEach((m, i) => { Art.rr(ctx, 180 + i * 240, 160, 180, 62, 25); ctx.fillStyle = m.color; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); });
    this.pots.forEach((c, i) => { const x = 350 + i * 195; Art.ell(ctx, x, 565, 60, 52, c); ctx.lineWidth = this.selected.includes(i) ? 8 : 4; ctx.strokeStyle = this.selected.includes(i) ? '#ffffff' : '#553b68'; ctx.stroke(); Art.ell(ctx, x - 15, 548, 13, 8, 'rgba(255,255,255,0.5)'); });
  },
});

MG.game('malflag', {
  init() { this.color = 0; this.shape = 0; this.stamps = []; },
  say: 'Укрась флаг планеты своими знаками. Выбирай цвет и форму, затем касайся ткани. Шесть любых отметин — и флаг готов!',
  down(x, y) {
    const ci = malPaletteHit(x, y, 640); if (ci >= 0) { this.color = ci; Sound.pop(1); return; }
    for (let i = 0; i < 3; i++) if (Math.hypot(x - (150 + i * 95), y - 630) < 43) { this.shape = i; Sound.pop(0.85 + i * 0.08); return; }
    if (x > 400 && x < 920 && y > 180 && y < 500 && this.stamps.length < 12) {
      const o = { x: Math.round(x), y: Math.round(y), shape: MAL_SHAPES[this.shape], color: MAL_COLORS[this.color] }; this.stamps.push(o); Sound.pop(0.9 + this.stamps.length * 0.04);
      G.burst(x, y, { kind: 'star', n: 5, colors: [o.color, '#ffffff'], speed: 70 }); Malyandria.remember('flag', this.stamps.slice());
      if (this.stamps.length === 6) this.win('Флаг готов! Он поднялся над планетой и сохранил твои знаки.');
    }
  },
  render(ctx, t) {
    malGamePanel(ctx, 'Флаг планеты', Math.min(6, this.stamps.length), 6, '#ff9a3c'); MG.hint(ctx, 'Форма слева • Цвет справа • Касайся флага', 105);
    ctx.lineWidth = 13; ctx.strokeStyle = '#8b5d75'; ctx.beginPath(); ctx.moveTo(390, 555); ctx.lineTo(390, 145); ctx.stroke(); Art.roundStar(ctx, 390, 140, 22, '#ffd23f', '#694b82');
    ctx.save(); ctx.shadowColor = 'rgba(45,25,70,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 9; Art.rr(ctx, 400, 180, 520, 320, 15); ctx.fillStyle = '#fff3c0'; ctx.fill(); ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = '#79588d'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(410, 220 + i * 48); ctx.quadraticCurveTo(650, 205 + i * 48 + Math.sin(t + i) * 4, 910, 220 + i * 48); ctx.lineWidth = 3; ctx.strokeStyle = '#b07cff'; ctx.stroke(); } ctx.restore();
    this.stamps.forEach(o => malShape(ctx, o.shape, o.x, o.y, 25, o.color));
    for (let i = 0; i < 3; i++) { Art.ell(ctx, 150 + i * 95, 630, 37, 37, this.shape === i ? '#b07cff' : '#674d80'); malShape(ctx, MAL_SHAPES[i], 150 + i * 95, 630, 20, '#ffffff'); }
    malPalette(ctx, this.color, 640); MG.buddy(ctx, this, 1110, 610, 0.4);
  },
});

MG.game('malstars', {
  init() { this.stars = []; },
  say: 'Касайся неба и ставь семь звёзд где захочешь. Они сами соединятся в твоё собственное созвездие!',
  down(x, y) {
    if (x < 140 || x > 1140 || y < 140 || y > 565 || this.stars.length >= 7) return;
    if (this.stars.some(p => Math.hypot(x - p[0], y - p[1]) < 48)) { Sound.pop(0.7); return; }
    this.stars.push([Math.round(x), Math.round(y)]); Sound.chime(0.8 + this.stars.length * 0.08); G.burst(x, y, { kind: 'star', n: 8, colors: ['#fff3a0', '#7ee8ff'] });
    Malyandria.remember('stars', this.stars.slice()); if (this.stars.length === 7) this.win('Новое созвездие сияет! Его теперь видно над планетой.');
  },
  render(ctx, t) {
    ctx.save(); ctx.fillStyle = 'rgba(20,12,55,0.72)'; ctx.fillRect(100, 120, 1080, 480); ctx.restore(); Art.stars(ctx, 1550, 45, t, 570);
    malGamePanel(ctx, 'Своё созвездие', this.stars.length, 7, '#7ee8ff'); MG.hint(ctx, 'Касайся любых мест на тёмном небе', 105);
    malStroke(ctx, this.stars, '#7ee8ff', 4); this.stars.forEach((p, i) => { Art.ell(ctx, p[0], p[1], 25 + Math.sin(t * 3 + i) * 3, 25 + Math.sin(t * 3 + i) * 3, 'rgba(255,243,160,0.18)'); Art.roundStar(ctx, p[0], p[1], 18, '#fff3a0', '#694b82'); });
    if (!this.stars.length) Art.sparkle(ctx, 640, 355, 55 + Math.sin(t * 3) * 6, '#b07cff'); MG.buddy(ctx, this, 1110, 630, 0.34);
  },
});

MG.game('malislands', {
  init() { this.shape = 0; this.islands = []; this.drag = null; },
  say: 'Перетащи пять разных кусочков суши в небо. Располагай острова как хочешь: здесь нет неправильного места!',
  down(x, y) {
    for (let i = 0; i < 3; i++) if (Math.hypot(x - (390 + i * 250), y - 610) < 85) { this.shape = i; this.drag = { shape: i, x, y }; Sound.pop(0.9 + i * 0.1); return; }
  },
  move(x, y) { if (this.drag) { this.drag.x = x; this.drag.y = y; } },
  up(x, y) {
    if (!this.drag) return; const shape = this.drag.shape; this.drag = null;
    if (x > 150 && x < 1130 && y > 150 && y < 500 && this.islands.length < 5) {
      const o = { x: Math.round(x), y: Math.round(y), shape, color: ['#b8e6d0', '#ffd6a8', '#e2c8ff'][shape] }; this.islands.push(o); Sound.chime(1 + this.islands.length * 0.06);
      Malyandria.remember('islands', this.islands.slice()); G.burst(x, y, { kind: 'dot', n: 12, colors: [o.color, '#ffffff'], speed: 100 }); if (this.islands.length === 5) this.win('Пять островов придуманы! Они уже парят над планетой.');
    }
  },
  render(ctx, t) {
    malGamePanel(ctx, 'Придумай острова', this.islands.length, 5, '#41d982'); MG.hint(ctx, 'Перетащи форму снизу в любое место неба', 105);
    const drawIsland = (x, y, shape, color, s) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(s || 1, s || 1); ctx.shadowColor = 'rgba(45,25,70,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 12;
      ctx.beginPath(); if (shape === 0) { ctx.moveTo(-70, 0); ctx.quadraticCurveTo(0, 120, 70, 0); } else if (shape === 1) { ctx.moveTo(-90, 0); ctx.lineTo(0, 105); ctx.lineTo(90, 0); } else { ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-20, 130, 20, 90); ctx.quadraticCurveTo(70, 70, 60, 0); } ctx.closePath(); ctx.fillStyle = '#9a7da9'; ctx.fill(); ctx.restore();
      Art.ell(ctx, x, y, (shape === 1 ? 92 : 72) * (s || 1), 22 * (s || 1), color); ctx.lineWidth = 3; ctx.strokeStyle = '#76558e'; ctx.stroke();
    };
    this.islands.forEach((o, i) => { drawIsland(o.x, o.y + Math.sin(t + i) * 5, o.shape, o.color, 0.75); Art.roundStar(ctx, o.x, o.y - 28, 12, MAL_COLORS[i], null); });
    for (let i = 0; i < 3; i++) drawIsland(390 + i * 250, 610, i, ['#b8e6d0', '#ffd6a8', '#e2c8ff'][i], 0.65);
    if (this.drag) { ctx.save(); ctx.globalAlpha = 0.85; drawIsland(this.drag.x, this.drag.y, this.drag.shape, ['#b8e6d0', '#ffd6a8', '#e2c8ff'][this.drag.shape], 0.8); ctx.restore(); }
  },
});

MG.game('malcreatures', {
  init() { this.paths = [[], [], []]; this.current = null; this.active = -1; },
  say: 'Дорисуй трёх жителей любыми линиями: ушами, крыльями, хвостами или узорами. Рисуй понемногу — отпускание ничего не стирает!',
  down(x, y) {
    for (let i = 0; i < 3; i++) if (Math.abs(x - (320 + i * 320)) < 135 && y > 180 && y < 555) { this.active = i; this.current = [[x, y]]; return; }
  },
  move(x, y) {
    if (this.active < 0 || !this.current) return; const last = this.current[this.current.length - 1]; if (Math.hypot(x - last[0], y - last[1]) < 8) return;
    const cx = 320 + this.active * 320; this.current.push([M.clamp(x, cx - 135, cx + 135), M.clamp(y, 180, 555)]); if (this.current.length > 70) this.current.splice(1, 1);
  },
  up(x, y) {
    if (this.active < 0 || !this.current) return; this.move(x, y); if (this.current.length > 1) this.paths[this.active].push(malSimplify(this.current, 24));
    Malyandria.remember('creatures', this.paths.map(list => malSimplify(list.flat(), 24))); this.active = -1; this.current = null;
    if (this.paths.every(list => list.reduce((n, p) => n + malLength(p), 0) >= 170)) this.win('Три жителя ожили! У каждого появилась деталь, которую придумал именно ты.');
  },
  render(ctx, t) {
    const counts = this.paths.map(list => Math.min(170, list.reduce((n, p) => n + malLength(p), 0))); malGamePanel(ctx, 'Оживи эскизы', counts.filter(n => n >= 170).length, 3, '#ff7eb6'); MG.hint(ctx, 'Рисуй на каждом листе • Любые детали подходят', 105);
    for (let i = 0; i < 3; i++) {
      const x = 320 + i * 320; ctx.save(); ctx.shadowColor = 'rgba(45,25,70,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 8; Art.rr(ctx, x - 135, 180, 270, 375, 16); ctx.fillStyle = '#fffdf4'; ctx.fill(); ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = '#9b80ad'; ctx.stroke();
      Art.ell(ctx, x, 355, 70, 88, '#f0e7f3'); ctx.lineWidth = 4; ctx.strokeStyle = '#79588d'; ctx.stroke(); Art.ell(ctx, x - 25, 335, 8, 12, '#594368'); Art.ell(ctx, x + 25, 335, 8, 12, '#594368');
      ctx.beginPath(); ctx.arc(x, 365, 24, 0.15, Math.PI - 0.15); ctx.lineWidth = 4; ctx.strokeStyle = '#79588d'; ctx.stroke();
      this.paths[i].forEach(p => malStroke(ctx, p, MAL_COLORS[i], 7));
      UI.progress(ctx, x - 100, 505, 200, 22, counts[i] / 170, MAL_COLORS[i]);
      if (counts[i] >= 170) Art.roundStar(ctx, x + 105, 205, 18, '#ffd23f', '#694b82');
    }
    if (this.current) malStroke(ctx, this.current, MAL_COLORS[this.active], 7);
  },
});
