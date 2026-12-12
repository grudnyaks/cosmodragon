// Семь подводных игр Перлии. Драконьего помощника, таймеров поражения и потери прогресса нет.
'use strict';
(function () {
  const TAU = Math.PI * 2;
  function merGame(key, def) { def.noDragon = true; MG.game(key, def); }
  function merFish(ctx, x, y, s, color, t, glow) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + x * 0.01) * 5); ctx.scale(s, s);
    if (glow) { ctx.save(); ctx.globalAlpha = 0.28; Art.ell(ctx, 0, 0, 75, 58); ctx.fillStyle = Art.rg(ctx, 0, 0, 75, color, 'rgba(126,232,255,0)', 0, 0); ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(-43, 0); ctx.lineTo(-76, -28); ctx.lineTo(-72, 28); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    Art.ell(ctx, 0, 0, 51, 32, color); ctx.lineWidth = 4; ctx.strokeStyle = '#244866'; ctx.stroke();
    Art.ell(ctx, 22, -8, 10, 12, '#ffffff'); Art.ell(ctx, 25, -7, 5, 7, '#173b62');
    ctx.beginPath(); ctx.arc(28, 8, 13, 0.15, Math.PI * 0.75); ctx.lineWidth = 3; ctx.strokeStyle = '#244866'; ctx.stroke();
    Art.ell(ctx, -6, -27, 18, 10, 'rgba(255,255,255,0.45)', -0.3); ctx.restore();
  }
  function merDrop(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.bezierCurveTo(r, -r * 0.15, r * 0.9, r, 0, r); ctx.bezierCurveTo(-r * 0.9, r, -r, -r * 0.15, 0, -r * 1.25); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); Art.ell(ctx, -r * 0.25, -r * 0.25, r * 0.18, r * 0.3, 'rgba(255,255,255,0.65)', -0.4); ctx.restore();
  }
  function merShell(ctx, x, y, r, angle, color, aligned) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); Art.ell(ctx, 0, 0, r + 10, r + 10, aligned ? 'rgba(255,243,160,0.24)' : 'rgba(20,45,80,0.28)');
    ctx.beginPath(); ctx.moveTo(-r * 0.85, r * 0.55); ctx.quadraticCurveTo(-r, -r * 0.65, 0, -r); ctx.quadraticCurveTo(r, -r * 0.65, r * 0.85, r * 0.55); ctx.quadraticCurveTo(0, r * 0.95, -r * 0.85, r * 0.55); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = aligned ? '#fff3a0' : '#345776'; ctx.stroke();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, r * 0.55); ctx.lineTo(i * r * 0.34, -r * (0.72 - Math.abs(i) * 0.09)); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -r * 0.1); ctx.lineTo(0, -r * 1.45); ctx.lineWidth = 7; ctx.strokeStyle = aligned ? '#fff3a0' : '#7ee8ff'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -r * 1.55); ctx.lineTo(-10, -r * 1.25); ctx.lineTo(10, -r * 1.25); ctx.closePath(); ctx.fillStyle = aligned ? '#fff3a0' : '#7ee8ff'; ctx.fill(); ctx.restore();
  }

  const CURRENT = [[155,440],[295,300],[445,430],[590,255],[745,410],[895,270],[1080,405]];
  merGame('mercurrent', {
    icon(ctx) { ctx.beginPath(); ctx.moveTo(-43,24); ctx.bezierCurveTo(-10,-40,12,45,43,-22); ctx.lineWidth = 8; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); for (let i = 0; i < 3; i++) Art.ell(ctx, -30 + i * 30, 15 - i * 15, 8, 8, '#fff3a0'); },
    init() { this.step = 0; this.drag = false; },
    say: 'Проведи по течению через светящиеся кольца, начиная с самого яркого. Можно отпускать палец: пройденные кольца останутся!',
    down(x, y) { this.drag = true; this.move(x, y); },
    move(x, y) {
      if (!this.drag || this.step >= CURRENT.length) return;
      const p = CURRENT[this.step]; if (Math.hypot(x - p[0], y - p[1]) > 68) return;
      this.step++; this.score = this.step; Sound.chime(0.75 + this.step * 0.07); G.burst(p[0], p[1], { kind: 'dot', n: 12, colors: ['#7ee8ff','#ff9ad5'], speed: 120 });
      if (this.step === CURRENT.length) this.win('Течение снова движется! Оно принесло первую блестящую чешуйку из коллекции Блика.');
    },
    up() { this.drag = false; },
    render(ctx, t) {
      merStroke(ctx, CURRENT, 'rgba(126,232,255,0.35)', 20); merStroke(ctx, CURRENT.slice(0, this.step), '#7ee8ff', 12);
      CURRENT.forEach((p, i) => { const past = i < this.step, next = i === this.step; ctx.save(); ctx.globalAlpha = past ? 0.85 : next ? 1 : 0.35; Art.ell(ctx, p[0], p[1], next ? 43 + Math.sin(t * 5) * 5 : 34, next ? 43 + Math.sin(t * 5) * 5 : 34, past ? '#fff3a0' : 'rgba(20,70,100,0.25)'); ctx.lineWidth = next ? 8 : 5; ctx.strokeStyle = next ? '#ffffff' : '#7ee8ff'; ctx.stroke(); if (next) UI.text(ctx, i ? 'Сюда' : 'Начни', p[0], p[1] - 65, 20, '#ffffff', 'center', true); ctx.restore(); });
      for (let i = 0; i < 5; i++) merFish(ctx, 190 + i * 220, 555, 0.33, MER_COLORS[i], t + i, false);
      MG.bar(ctx, this.step / CURRENT.length, 'Кольца течения: ' + this.step + ' / ' + CURRENT.length, '#7ee8ff'); MG.hint(ctx, 'Веди к яркому кольцу • Отпускание ничего не стирает', 106);
    },
  });

  const CORAL_ORDER = [2,5,0,4,1,3];
  merGame('mercoral', {
    icon(ctx) { merDrop(ctx, -20, 2, 20, '#ff7eb6'); ctx.beginPath(); ctx.moveTo(17,35); ctx.lineTo(17,-25); ctx.moveTo(17,2); ctx.lineTo(40,-18); ctx.lineWidth = 9; ctx.strokeStyle = '#ff7eb6'; ctx.stroke(); },
    init() { this.items = MER_COLORS.map((color, i) => ({ color, x: 210 + i * 170, y: 210, hx: 210 + i * 170, hy: 210, target: CORAL_ORDER.indexOf(i), on: false })); this.active = null; },
    say: 'Перетащи каждую цветную каплю к кораллу такого же цвета. Если отпустить не там, вернётся только эта капля!',
    down(x, y) { this.active = this.items.find(o => !o.on && Math.hypot(x - o.x, y - o.y) < 62) || null; },
    move(x, y) { if (this.active) { this.active.x = x; this.active.y = y; } },
    up(x, y) {
      const o = this.active; this.active = null; if (!o) return; const tx = 210 + o.target * 170, ty = 455;
      if (Math.hypot(x - tx, y - ty) < 100) { o.on = true; o.x = tx; o.y = ty; this.score++; Sound.magic(); G.burst(tx, ty, { kind: 'star', n: 14, colors: [o.color,'#ffffff'], speed: 140 }); if (this.score === 6) this.win('Все кораллы проснулись и вернули свои цвета! Среди веточек блеснул ещё один след.'); }
      else { o.x = o.hx; o.y = o.hy; Sound.boing(); }
    },
    render(ctx, t) {
      for (let i = 0; i < 6; i++) { const x = 210 + i * 170, item = this.items[CORAL_ORDER[i]], awake = item.on; merCoralShape(ctx, x, 535, 1.05, awake ? item.color : Art.mix('#50677b', item.color, 0.25), t, i); Art.ell(ctx, x, 455, 52, 52, 'rgba(15,50,75,0.2)'); ctx.save(); ctx.setLineDash([7,8]); ctx.lineWidth = 5; ctx.strokeStyle = item.color; ctx.stroke(); ctx.restore(); }
      for (const o of this.items) if (!o.on || this.active === o) merDrop(ctx, o.x, o.y, 28, o.color);
      MG.bar(ctx, this.score / 6, 'Кораллы проснулись: ' + this.score + ' / 6', '#ff7eb6'); MG.hint(ctx, 'Соедини каплю и коралл одного цвета', 106);
    },
  });

  const RESCUE_FISH = [[390,265],[585,430],[775,245],[950,440],[1100,300]];
  merGame('merrescue', {
    icon(ctx) { Art.bubble(ctx, -22, -6, 24, 0); merFish(ctx, 20, 10, 0.45, '#41d982', 0, false); },
    init() { this.helped = [false,false,false,false,false]; this.drag = false; this.x = 155; this.y = 390; },
    say: 'Рыбам нужны пузырьки с воздухом! Перетаскивай пузырьки из большого источника слева к каждой рыбе. Источник никогда не заканчивается.',
    down(x, y) { if (Math.hypot(x - 155, y - 390) < 105) { this.drag = true; this.x = x; this.y = y; Sound.pop(0.9); } },
    move(x, y) { if (this.drag) { this.x = x; this.y = y; } },
    up(x, y) {
      if (!this.drag) return; this.drag = false; let hit = -1;
      RESCUE_FISH.forEach((p, i) => { if (!this.helped[i] && Math.hypot(x - p[0], y - p[1]) < 90) hit = i; });
      if (hit >= 0) { this.helped[hit] = true; this.score++; Sound.chime(0.9 + this.score * 0.08); G.burst(RESCUE_FISH[hit][0], RESCUE_FISH[hit][1], { kind: 'dot', n: 16, colors: ['#7ee8ff','#ffffff'], speed: 120, g: -40 }); if (this.score === 5) this.win('Все пять рыб получили пузырьки и снова плывут весело! Они показали безопасный путь вглубь.'); }
      else Sound.boing(); this.x = 155; this.y = 390;
    },
    render(ctx, t) {
      Art.ell(ctx, 155, 390, 85 + Math.sin(t * 3) * 5, 85 + Math.sin(t * 3) * 5, 'rgba(126,232,255,0.16)'); Art.bubble(ctx, 155, 390, 62, t); UI.text(ctx, 'Бесконечные', 155, 485, 20, '#ffffff', 'center', true); UI.text(ctx, 'пузырьки', 155, 512, 20, '#ffffff', 'center', true);
      RESCUE_FISH.forEach((p, i) => { merFish(ctx, p[0], p[1], 0.72, this.helped[i] ? MER_COLORS[i] : '#7390a5', t + i, this.helped[i]); if (this.helped[i]) for (let k = 0; k < 3; k++) Art.bubble(ctx, p[0] - 35 + k * 30, p[1] - 65 - k * 22, 10 + k * 3, t + k); else Art.sparkle(ctx, p[0], p[1] - 62, 17 + Math.sin(t * 4 + i) * 3, '#7ee8ff'); });
      if (this.drag) Art.bubble(ctx, this.x, this.y, 42, t);
      MG.bar(ctx, this.score / 5, 'Пузырьки рыбам: ' + this.score + ' / 5', '#41d982'); MG.hint(ctx, 'Перетащи пузырёк от источника к любой рыбе', 106);
    },
  });

  const COMPASS_TARGETS = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 6; return [640 + Math.cos(a) * 155, 345 + Math.sin(a) * 155]; });
  merGame('mercompass', {
    icon(ctx) { Art.ell(ctx, 0, 0, 43, 43, 'rgba(126,232,255,0.18)'); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); Art.roundStar(ctx, 0, 0, 27, '#ffffff', '#345776'); },
    init() { this.parts = MER_COLORS.map((color, i) => ({ color, x: 220 + i * 168, y: 590, hx: 220 + i * 168, hy: 590, on: false })); this.active = null; },
    say: 'Собери жемчужный компас! Перетащи шесть цветных частей в контуры такого же цвета. Все места всегда видны.',
    down(x, y) { this.active = this.parts.find(o => !o.on && Math.hypot(x - o.x, y - o.y) < 60) || null; },
    move(x, y) { if (this.active) { this.active.x = M.clamp(x, 80, 1200); this.active.y = M.clamp(y, 150, 625); } },
    up(x, y) {
      const o = this.active, i = this.parts.indexOf(o); this.active = null; if (!o) return; const p = COMPASS_TARGETS[i];
      if (Math.hypot(x - p[0], y - p[1]) < 78) { o.on = true; o.x = p[0]; o.y = p[1]; this.score++; Sound.chime(0.85 + this.score * 0.09); G.burst(p[0], p[1], { kind: 'star', n: 12, colors: [o.color,'#ffffff'], speed: 110 }); if (this.score === 6) this.win('Жемчужный компас собран! Его стрелка указывает на чернильный след Блика.'); }
      else { o.x = o.hx; o.y = o.hy; Sound.boing(); }
    },
    render(ctx, t) {
      Art.ell(ctx, 640, 345, 225, 225, 'rgba(15,45,80,0.35)'); ctx.lineWidth = 8; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); Art.ell(ctx, 640, 345, 72, 72, 'rgba(255,255,255,0.12)'); merPearl(ctx, 640, 345, 45, t, this.score === 6);
      COMPASS_TARGETS.forEach((p, i) => { const o = this.parts[i]; if (!o.on) { ctx.save(); ctx.setLineDash([7,8]); Art.ell(ctx, p[0], p[1], 43, 43); ctx.lineWidth = 5; ctx.strokeStyle = o.color; ctx.stroke(); ctx.restore(); Art.roundStar(ctx, p[0], p[1], 15, o.color, '#ffffff'); } });
      for (const o of this.parts) if (o.on || this.active === o) { Art.ell(ctx, o.x, o.y, 38, 38, o.color); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); Art.ell(ctx, o.x - 11, o.y - 13, 9, 7, 'rgba(255,255,255,0.65)'); }
      if (this.score === 6) { ctx.beginPath(); ctx.moveTo(640,345); ctx.lineTo(735,220); ctx.lineWidth = 10; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); Art.roundStar(ctx, 735, 220, 20, '#fff3a0', '#345776'); }
      MG.bar(ctx, this.score / 6, 'Части компаса: ' + this.score + ' / 6', '#ffd23f'); MG.hint(ctx, 'Перенеси часть в контур того же цвета', 106);
    },
  });

  const INK_SPOTS = [[190,280],[385,455],[555,245],[730,445],[875,265],[1045,445],[1130,220]];
  merGame('merink', {
    icon(ctx) { for (let i = 0; i < 4; i++) Art.ell(ctx, -25 + i * 17, Math.sin(i) * 15, 22, 20, '#29213f'); Art.sparkle(ctx, 25, -25, 17, '#7ee8ff'); },
    init() { this.clean = INK_SPOTS.map(() => 0); this.drag = false; this.last = null; },
    say: 'Сотри семь чернильных облачков движением пальца. Водичка делает их светлее. Можно отпустить палец — очищенная часть сохранится!',
    down(x, y) { this.drag = true; this.last = null; this.scrub(x, y); },
    move(x, y) { if (this.drag) this.scrub(x, y); },
    up() { this.drag = false; this.last = null; },
    scrub(x, y) {
      if (this.last && Math.hypot(x - this.last[0], y - this.last[1]) < 9) return; this.last = [x,y]; let touched = false;
      INK_SPOTS.forEach((p, i) => { if (this.clean[i] < 1 && Math.hypot(x - p[0], y - p[1]) < 100) { this.clean[i] = Math.min(1, this.clean[i] + 0.22); touched = true; if (this.clean[i] === 1) { this.score++; Sound.chime(0.8 + this.score * 0.07); G.burst(p[0], p[1], { kind: 'dot', n: 18, colors: ['#7ee8ff','#b07cff'], speed: 150 }); } } });
      if (touched) Sound.pop(0.72); if (this.score === 7) this.win('Все чернильные облачка растворились! Теперь видна дорога к гроту Блика.');
    },
    render(ctx, t) {
      INK_SPOTS.forEach((p, i) => { const left = 1 - this.clean[i]; if (left > 0) { ctx.save(); ctx.globalAlpha = 0.25 + left * 0.65; for (let k = 0; k < 6; k++) Art.ell(ctx, p[0] + Math.cos(k) * 33, p[1] + Math.sin(k * 1.7) * 28, 48, 42, '#29213f'); ctx.restore(); Art.sparkle(ctx, p[0], p[1], 15 + Math.sin(t * 3 + i) * 3, '#b07cff'); } else { Art.roundStar(ctx, p[0], p[1], 19, '#7ee8ff', '#ffffff'); for (let k = 0; k < 2; k++) Art.bubble(ctx, p[0] - 15 + k * 35, p[1] - 40 - k * 22, 10, t + k); } });
      if (this.drag) { Art.ell(ctx, this.last ? this.last[0] : 0, this.last ? this.last[1] : 0, 42, 42, 'rgba(126,232,255,0.22)'); }
      MG.bar(ctx, this.score / 7, 'Очищено облачков: ' + this.score + ' / 7', '#b07cff'); MG.hint(ctx, 'Води пальцем по чернильным облачкам', 106);
    },
  });

  const LIGHT_FISH = [[170,245],[350,420],[510,240],[665,440],[815,265],[975,430],[1110,250],[1080,555]];
  merGame('merlights', {
    icon(ctx) { merFish(ctx, 0, 5, 0.5, '#ff9a3c', 0, true); Art.sparkle(ctx, 30, -27, 14, '#fff3a0'); },
    init() { this.on = LIGHT_FISH.map(() => false); },
    say: 'Восемь рыб-фонариков спят в тёмной воде. Коснись каждой, чтобы зажечь её свет. Здесь нет таймера — можно не спешить!',
    down(x, y) {
      for (let i = 0; i < LIGHT_FISH.length; i++) if (!this.on[i] && Math.hypot(x - LIGHT_FISH[i][0], y - LIGHT_FISH[i][1]) < 85) {
        this.on[i] = true; this.score++; Sound.chime(0.72 + this.score * 0.08); G.burst(LIGHT_FISH[i][0], LIGHT_FISH[i][1], { kind: 'star', n: 13, colors: ['#fff3a0','#ff9a3c'], speed: 120 }); if (this.score === 8) this.win('Все рыбы-фонарики сияют! Их свет показывает вход в глубокий грот.'); return;
      }
    },
    render(ctx, t) {
      LIGHT_FISH.forEach((p, i) => { const on = this.on[i]; merFish(ctx, p[0], p[1], 0.63, on ? ['#ff9a3c','#ffd23f','#ff7eb6'][i % 3] : '#435775', t + i, on); if (!on) Art.sparkle(ctx, p[0] + 42, p[1] - 35, 11 + Math.sin(t * 3 + i) * 2, '#7ee8ff'); });
      MG.bar(ctx, this.score / 8, 'Рыбы-фонарики: ' + this.score + ' / 8', '#ff9a3c'); MG.hint(ctx, 'Касайся спящих рыб • Тёмные ещё ждут света', 106);
    },
  });

  const SHELLS = [[190,410],[395,270],[610,420],[825,260],[1045,405]];
  const BEAM_END = [1150,205];
  merGame('merbeam', {
    icon(ctx) { merShell(ctx, -12, 12, 24, -0.5, '#ff9ad5', true); ctx.beginPath(); ctx.moveTo(5,-15); ctx.lineTo(43,-38); ctx.lineWidth = 6; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); },
    init() {
      this.targets = SHELLS.map((p, i) => { const q = i < SHELLS.length - 1 ? SHELLS[i + 1] : BEAM_END; return Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; });
      const offsets = [2,3,1,4,2]; this.angles = this.targets.map((a, i) => a + offsets[i] * Math.PI / 4); this.lit = 0;
    },
    say: 'Поворачивай пять ракушек касаниями. Стрелка каждой ракушки должна совпасть с пунктирной дорожкой к следующей. Когда все направления верные, луч дойдёт до жемчужины!',
    down(x, y) {
      for (let i = 0; i < SHELLS.length; i++) if (Math.hypot(x - SHELLS[i][0], y - SHELLS[i][1]) < 78) {
        this.angles[i] += Math.PI / 4; Sound.pop(0.85 + i * 0.07); this.lit = this.prefix();
        if (this.lit === 5) { Sound.magic(); this.win('Луч прошёл через все пять ракушек! Грот Блика освещён, а Жемчужина Жизни найдена!'); }
        else Voice.say(this.aligned(i) ? 'Эта ракушка направила луч правильно!' : 'Поворачивай дальше, пока стрелка не совпадёт с пунктиром.'); return;
      }
    },
    aligned(i) { const d = Math.atan2(Math.sin(this.angles[i] - this.targets[i]), Math.cos(this.angles[i] - this.targets[i])); return Math.abs(d) < 0.05; },
    prefix() { let n = 0; while (n < 5 && this.aligned(n)) n++; return n; },
    render(ctx, t) {
      this.lit = this.prefix(); const path = [[90,490]].concat(SHELLS).concat([BEAM_END]);
      ctx.save(); ctx.setLineDash([8,11]); merStroke(ctx, path, 'rgba(255,243,160,0.58)', 5); ctx.restore();
      merPearl(ctx, 90, 490, 34, t, true); merPearl(ctx, BEAM_END[0], BEAM_END[1], 42, t, this.lit === 5);
      if (this.lit > 0) merStroke(ctx, path.slice(0, this.lit + 2), '#fff3a0', 10);
      SHELLS.forEach((p, i) => { const aligned = this.aligned(i); merShell(ctx, p[0], p[1], 43, this.angles[i], MER_COLORS[i], aligned); ctx.save(); ctx.translate(p[0],p[1]); ctx.rotate(this.targets[i]); ctx.setLineDash([5,7]); ctx.beginPath(); ctx.moveTo(0,-58); ctx.lineTo(0,-100); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); if (aligned) Art.roundStar(ctx, p[0] + 50, p[1] - 48, 14, '#fff3a0', '#345776'); });
      MG.bar(ctx, this.lit / 5, 'Ракушки направили луч: ' + this.lit + ' / 5', '#7ee8ff'); MG.hint(ctx, 'Касайся ракушек • Совпади стрелкой с пунктиром', 106);
    },
  });
})();
