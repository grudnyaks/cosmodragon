// Перлия: подводная планета русалок и похищенная Жемчужина Жизни. Драконов в этом мире нет.
'use strict';

const MER_COLORS = ['#ff7eb6', '#ffd23f', '#41d982', '#7ee8ff', '#b07cff', '#ff9a3c'];
const MER_GIFTS = ['star', 'moon', 'fish'];
function merLen(pts) {
  let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return n;
}
function merStroke(ctx, pts, color, width, dash) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineWidth = width || 6; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
}
function merPearl(ctx, x, y, r, t, bright) {
  ctx.save(); const glow = bright === false ? 0.12 : 0.42 + Math.sin(t * 2.5) * 0.08;
  ctx.globalAlpha = glow; Art.ell(ctx, x, y, r * 2.1, r * 2.1); ctx.fillStyle = Art.rg(ctx, x, y, r * 2.1, '#fffbd8', 'rgba(126,232,255,0)', 0, 0); ctx.fill(); ctx.restore();
  Art.ell(ctx, x, y, r, r); ctx.fillStyle = Art.rg(ctx, x - r * 0.25, y - r * 0.3, r * 1.5, bright === false ? '#a7b7c5' : '#ffffff', bright === false ? '#52677f' : '#9bd8e8', 0, 0); ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.08); ctx.strokeStyle = bright === false ? '#506078' : '#fff4c8'; ctx.stroke();
  Art.ell(ctx, x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.16, 'rgba(255,255,255,0.75)', -0.5);
}
function merMermaid(ctx, x, y, s, t, o) {
  o = o || {}; const happy = !!o.happy, variant = o.variant || 0;
  const skin = variant ? '#b97965' : '#f3b89e', hair = variant ? '#183f66' : '#6c2f78', tail = variant ? '#ff8fc8' : '#32c9bd';
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.7 + variant) * 4); ctx.scale(s, s);
  // Волосы и плавники образуют отдельные слои, без изображений и внешних ресурсов.
  ctx.save(); ctx.globalAlpha = 0.24; Depth.shadow(ctx, 0, 12, 105, 20, 0.8); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-45, -105); ctx.quadraticCurveTo(-20, -35, -78, 15); ctx.quadraticCurveTo(-28, 4, 0, -20); ctx.quadraticCurveTo(34, 5, 80, 12); ctx.quadraticCurveTo(30, -40, 42, -105); ctx.closePath();
  ctx.fillStyle = tail; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#164d6b'; ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-18 + (i % 2) * 34, -76 + Math.floor(i / 2) * 27, 17, 0, Math.PI); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-42, -162); ctx.quadraticCurveTo(-82, -102, -55, -25); ctx.quadraticCurveTo(-100, -60, -90, -180); ctx.quadraticCurveTo(-75, -260, 0, -262); ctx.quadraticCurveTo(80, -255, 90, -165); ctx.quadraticCurveTo(90, -60, 52, -25); ctx.quadraticCurveTo(75, -115, 38, -165); ctx.closePath(); ctx.fillStyle = hair; ctx.fill();
  Art.rr(ctx, -43, -184, 86, 100, 34); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#713f5b'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-39, -118); ctx.quadraticCurveTo(-95, -95, -105 + Math.sin(t * 2) * 8, -135); ctx.moveTo(39, -118); ctx.quadraticCurveTo(95, -95, 105 - Math.sin(t * 2) * 8, -135); ctx.lineWidth = 17; ctx.strokeStyle = skin; ctx.stroke();
  Art.ell(ctx, -25, -139, 25, 18, variant ? '#7ee8ff' : '#ff9ad5', -0.3); Art.ell(ctx, 25, -139, 25, 18, variant ? '#ff9ad5' : '#7ee8ff', 0.3);
  Art.ell(ctx, 0, -218, 58, 64, skin); ctx.lineWidth = 4; ctx.strokeStyle = '#713f5b'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-56, -235); ctx.quadraticCurveTo(-35, -300, 22, -276); ctx.quadraticCurveTo(62, -264, 58, -220); ctx.quadraticCurveTo(18, -250, -56, -235); ctx.fillStyle = hair; ctx.fill();
  const look = M.clamp(o.look || 0, -1, 1) * 4, iris = variant ? '#8464c8' : '#25a7b8';
  // Радужка и зрачок остаются видимыми и в счастливом, прищуренном выражении.
  [-21, 21].forEach(ex => {
    const px = ex + 1 + look;
    Art.ell(ctx, ex, -219, 13, happy ? 8 : 17, '#ffffff');
    Art.ell(ctx, px, happy ? -218 : -216, happy ? 6 : 7, happy ? 5 : 10, iris);
    Art.ell(ctx, px, happy ? -218 : -215, happy ? 3 : 3.5, happy ? 3.5 : 7, '#173b62');
    Art.ell(ctx, px + 2, happy ? -220 : -220, 2, happy ? 1.8 : 3, '#ffffff');
    if (happy) { ctx.beginPath(); ctx.arc(ex, -219, 13, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.lineWidth = 2.5; ctx.strokeStyle = '#713f5b'; ctx.stroke(); }
  });
  ctx.beginPath(); ctx.arc(0, -190, happy ? 20 : 14, 0.12, Math.PI - 0.12); ctx.lineWidth = 4; ctx.strokeStyle = '#9a4564'; ctx.stroke();
  Art.roundStar(ctx, 43, -263, 14, '#ffd23f', '#7a4b6c'); Art.ell(ctx, -42, -187, 12, 6, 'rgba(255,110,150,0.25)'); Art.ell(ctx, 42, -187, 12, 6, 'rgba(255,110,150,0.25)');
  ctx.restore();
}
function merBlick(ctx, x, y, s, t, o) {
  o = o || {}; ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5) * 5); ctx.scale(s, s);
  for (let i = 0; i < 8; i++) { const a = (i - 3.5) * 0.25; ctx.beginPath(); ctx.moveTo((i - 3.5) * 17, -45); ctx.quadraticCurveTo((i - 3.5) * 30, 20, (i - 3.5) * 31 + Math.sin(t * 2 + i) * 9, 40); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = i % 2 ? '#8d69c7' : '#a77cda'; ctx.stroke(); }
  Art.ell(ctx, 0, -90, 86, 92); ctx.fillStyle = Art.rg(ctx, -25, -125, 130, '#d2b3f2', '#7451a5', 0, 0); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#3c315f'; ctx.stroke();
  Art.ell(ctx, -30, -94, 25, 30, '#ffffff'); Art.ell(ctx, 30, -94, 25, 30, '#ffffff'); Art.ell(ctx, -26, -90, 9, 13, '#27355d'); Art.ell(ctx, 34, -90, 9, 13, '#27355d');
  ctx.beginPath(); if (o.friend) ctx.arc(0, -49, 25, 0.1, Math.PI - 0.1); else ctx.arc(0, -35, 18, Math.PI + 0.2, Math.PI * 2 - 0.2); ctx.lineWidth = 5; ctx.strokeStyle = '#53335f'; ctx.stroke();
  Art.ell(ctx, -52, -55, 16, 8, 'rgba(255,150,200,0.25)'); Art.ell(ctx, 52, -55, 16, 8, 'rgba(255,150,200,0.25)');
  if (o.gift) { const c = o.gift === 'moon' ? '#fff3a0' : o.gift === 'fish' ? '#7ee8ff' : '#ffd23f'; Art.ell(ctx, 85, 10, 34, 34, 'rgba(255,243,160,0.2)'); if (o.gift === 'star') Art.roundStar(ctx, 85, 10, 22, c, '#5b3a8c'); else if (o.gift === 'moon') { Art.ell(ctx, 85, 10, 22, 22, c); Art.ell(ctx, 95, 2, 20, 20, '#7654a7'); } else { Art.ell(ctx, 85, 10, 25, 15, c); ctx.beginPath(); ctx.moveTo(60, 10); ctx.lineTo(43, -4); ctx.lineTo(43, 24); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); } }
  ctx.restore();
}
function merHeart(ctx, x, y, s, t, alive, pearl) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); Depth.shadow(ctx, 0, 14, 100, 18, 0.22);
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 28, 0); ctx.quadraticCurveTo(i * 35, -65, i * 40 + Math.sin(t + i) * 4, -115 - Math.abs(i) * 12); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.strokeStyle = alive ? ['#ff7eb6', '#ff9a3c', '#b07cff'][Math.abs(i) % 3] : '#617582'; ctx.stroke(); }
  Art.ell(ctx, 0, -100, 73, 45, alive ? '#8ff5e8' : '#435b70'); ctx.lineWidth = 5; ctx.strokeStyle = '#23445f'; ctx.stroke();
  if (pearl) merPearl(ctx, 0, -150, 44, t, alive); else { ctx.save(); ctx.setLineDash([8, 8]); Art.ell(ctx, 0, -150, 46, 46); ctx.lineWidth = 4; ctx.strokeStyle = '#9ab4c2'; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

const Mermaid = {
  data() { return S.data.mermaid; },
  available() { return Malyandria.data().finale; },
  normalize() {
    const d = this.data(); d.chapter = M.clamp(Math.floor(Number(d.chapter) || 0), 0, 4);
    if (!['', 'star', 'moon', 'fish'].includes(d.gift)) d.gift = '';
  },
  mapPlanets() { const list = Malyandria.mapPlanets(); return this.data().open ? list.concat([MERMAID_PLANET]) : list; },
  count() { return MERMAID_PLANET.games.filter(g => (PS(MERMAID_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && this.count() >= 7; },
  afterWin(key) {
    if (!MERMAID_PLANET.games.some(g => g.scene === key)) return;
    const d = this.data(); if (d.finale) { Ach.check(); S.save(); return; }
    const n = this.count(), chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, from = G.scene;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    d.stage = this.finalDue() ? 'finale' : 'play'; Ach.check(); S.save();
    G.wait(2.8, () => { if (G.scene !== from || d.finale) return; if (this.finalDue()) G.go('mermaidFinale'); else if (d.pending) G.go('mermaidStory', { chapter: d.chapter }); });
  },
  open() {
    const d = this.data(); if (d.open) return; d.open = true; d.stage = 'awakened';
    if (!S.data.unlocked.includes(MERMAID_PLANET.id)) S.data.unlocked.push(MERMAID_PLANET.id);
    stat('mermaidOpen'); Ach.check(); S.save();
  },
  meet() { const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'play'; if (d.finale) { d.friend = true; d.pending = false; d.chapter = 4; } PS(MERMAID_PLANET.id).visited = true; S.save(); },
  finish() {
    const d = this.data(); if (d.finale) return; d.finale = true; d.friend = true; d.gift = d.gift || 'star'; d.pending = false; d.stage = 'done'; d.chapter = 4;
    stat('mermaidDone'); Ach.check(); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Марина: Жемчужина Жизни вернулась, море снова живое! Блик светит своим ночником, а ты можешь играть в любимые игры.';
    if (this.finalDue()) return 'Все семь следов привели к гроту Блика. Коснись Кораллового сердца — пора вернуть Жемчужину Жизни!';
    if (d.pending) return 'Марина узнала что-то новое. Коснись Кораллового сердца и послушай следующую главу!';
    return 'Восстановлено следов: ' + n + ' из 7. Выбирай любые игры: частичный прогресс и уже заработанное не исчезают.';
  },
  planet(ctx, x, y, r, t) {
    Depth.planet(ctx, x, y, r, '#79f2e2', '#176b91', 'rgba(126,232,255,0.75)', t);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.clip();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.45 + i * r * 0.28); ctx.quadraticCurveTo(x, y - r * 0.6 + i * r * 0.28 + Math.sin(t + i) * 3, x + r, y - r * 0.45 + i * r * 0.28); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(210,255,250,0.55)'; ctx.stroke(); }
    ctx.restore(); merPearl(ctx, x + r * 0.18, y + r * 0.05, r * 0.18, t, this.data().finale);
  },
  bathy(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3) * 5); ctx.scale(s, s); Depth.shadow(ctx, 0, 52, 110, 20, 0.18);
    Art.ell(ctx, 0, 0, 112, 92); ctx.fillStyle = Art.rg(ctx, -30, -45, 150, '#fff3a0', '#e59142', 0, 0); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#23445f'; ctx.stroke();
    Art.ell(ctx, 20, -20, 52, 52, '#7ee8ff'); ctx.lineWidth = 8; ctx.strokeStyle = '#345776'; ctx.stroke(); Art.ell(ctx, 2, -36, 18, 12, 'rgba(255,255,255,0.65)', -0.4);
    Art.rr(ctx, -122, -12, 38, 60, 12); ctx.fillStyle = '#ff9a3c'; ctx.fill(); Art.rr(ctx, 84, -12, 38, 60, 12); ctx.fillStyle = '#ff9a3c'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-30, -85); ctx.lineTo(-30, -125); ctx.lineTo(25, -125); ctx.lineWidth = 9; ctx.strokeStyle = '#345776'; ctx.stroke(); Art.ell(ctx, 30, -125, 15, 15, '#ff7eb6');
    for (let i = 0; i < 3; i++) Art.bubble(ctx, -90 + i * 80, -115 - i * 22 - (t * 15 + i * 13) % 35, 9 + i * 2, t + i);
    ctx.restore();
  },
};
Mermaid.normalize();

G.scenes.mermaidAwaken = {
  enter() {
    this.signals = []; this.phase = 0; this.path = []; this.active = false;
    this.pts = [[445, 250], [650, 180], [800, 350]]; UI.homeButton(this);
    Voice.say('Из глубокого космоса пришли три пузырька с просьбой о помощи. Коснись каждого светящегося сигнала!');
  },
  down(x, y) {
    if (this.phase === 0) {
      for (let i = 0; i < this.pts.length; i++) if (!this.signals.includes(i) && Math.hypot(x - this.pts[i][0], y - this.pts[i][1]) < 72) {
        this.signals.push(i); Sound.pop(0.9 + this.signals.length * 0.12); G.burst(this.pts[i][0], this.pts[i][1], { kind: 'dot', n: 10, colors: ['#7ee8ff', '#ff9ad5'] });
        if (this.signals.length === 3) { this.phase = 1; Voice.say('Сигнал говорит: «Помогите русалкам Перлии! Украли Жемчужину Жизни». Проведи маршрут от космонавта к голубой планете. Можно отпустить палец и продолжить.'); Sound.magic(); }
        return;
      }
    } else if (this.phase === 1) {
      const last = this.path.length ? this.path[this.path.length - 1] : [300, 445];
      if (Math.hypot(x - last[0], y - last[1]) < 85) { this.active = true; if (!this.path.length) this.path.push(last); }
    }
  },
  move(x, y) {
    if (this.phase !== 1 || !this.active) return; const last = this.path[this.path.length - 1]; if (Math.hypot(x - last[0], y - last[1]) < 10) return;
    this.path.push([M.clamp(x, 285, 1010), M.clamp(y, 145, 555)]); if (this.path.length > 100) this.path.splice(1, 1);
  },
  up(x, y) {
    if (!this.active) return; this.move(x, y); this.active = false;
    const last = this.path[this.path.length - 1];
    if (last && last[0] >= 925 && merLen(this.path) >= 480) {
      this.phase = 2; Mermaid.open(); Sound.magic(); Voice.say('Маршрут открыт! Впереди Перлия — подводная планета русалок. Космик подождёт на орбите, а космонавт спустится в батискафе.');
      G.wait(1.8, () => { if (G.scene === this) G.go('map', { reveal: MERMAID_PLANET.id }); });
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, bg = ctx.createLinearGradient(0, v.y0, 0, v.y1); bg.addColorStop(0, '#070a2c'); bg.addColorStop(1, '#253f72');
    ctx.fillStyle = bg; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Depth.layer(ctx, 0.22, () => Art.stars(ctx, 2207, 100, t));
    UI.text(ctx, this.phase === 0 ? 'Три сигнала из океана: ' + this.signals.length + ' / 3' : this.phase === 1 ? 'Проведи маршрут к Перлии' : 'Перлия открыта!', 640, 55, 36, '#fff3c0', 'center', true);
    Art.astronaut(ctx, 215, 535, 0.9, { t, anim: 'wave', at: t }); Art.rr(ctx, 125, 555, 185, 40, 20); ctx.fillStyle = '#345776'; ctx.fill();
    Mermaid.planet(ctx, 1050, 350, 105, t);
    this.pts.forEach((p, i) => {
      if (this.signals.includes(i)) { Art.roundStar(ctx, p[0], p[1], 23, '#7ee8ff', '#23445f'); return; }
      Art.bubble(ctx, p[0], p[1] + Math.sin(t * 2 + i) * 9, 45 + Math.sin(t * 3 + i) * 4, t + i); Art.sparkle(ctx, p[0], p[1], 24, '#ff9ad5');
    });
    if (this.phase >= 1) {
      merStroke(ctx, this.path, '#7ee8ff', 8); Art.roundStar(ctx, 300, 445, 20, '#ffd23f', '#23445f');
      if (!this.path.length) { Art.sparkle(ctx, 300, 445, 35 + Math.sin(t * 4) * 5, '#ffd23f'); merStroke(ctx, [[340, 440], [510, 500], [720, 420], [920, 365]], 'rgba(126,232,255,0.45)', 4, [8, 12]); }
      const last = this.path[this.path.length - 1]; if (last && this.phase === 1) Art.sparkle(ctx, last[0], last[1], 19, '#ffffff');
    }
    Depth.atmosphere(ctx, t);
  },
};

G.scenes.mermaidIntro = {
  enter() {
    this.i = 0; this.lines = [
      'Привет! Я Марина, русалка планеты Перлия. Здесь живут русалки, рыбы, крабы и осьминоги. Драконов на нашей планете нет.',
      'Жемчужина Жизни давала морю свет, тепло и движение. Без неё течения остановились, кораллы засыпают, а вода темнеет.',
      'Ночью осьминог Блик унёс жемчужину в глубокий грот. Он испугался и оставил за собой чернильные пятна и блестящие следы.',
      'Поможешь нам? Семь игр восстановят море и приведут к Блику. Ошибаться можно: набранные шаги и заработанные награды не исчезнут.'
    ]; UI.homeButton(this); UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() }); Voice.say(this.lines[0]);
  },
  next() { if (this.i < this.lines.length - 1) { this.i++; Voice.say(this.lines[this.i]); } else { Mermaid.meet(); G.go('mermaidHome'); } },
  down(x, y) { if (y > 530 && x > 150 && x < 1130) this.next(); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    merMermaid(ctx, 365, 590, 0.86, t, { happy: this.i >= 3 }); Art.astronaut(ctx, 865, 600, 0.95, { t, anim: 'wave', at: t });
    Art.rr(ctx, 145, 495, 990, 175, 34); ctx.fillStyle = 'rgba(235,255,250,0.95)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#38d6c3'; ctx.stroke();
    UI.wrap(ctx, this.lines[this.i], 640, 535, 900, 24, '#214d67', 32);
  },
};

const MER_STORIES = {
  1: ['Первое течение снова движется! В нём появились крошечные блестящие чешуйки — такие остаются возле коллекции осьминога Блика.', 'Марина вспомнила: Блик живёт очень глубоко, куда почти не попадает свет. Но зачем ему понадобилась вся Жемчужина Жизни?'],
  2: ['Три следа восстановлены! Чернильные пятна оказались не ловушками: так Блик пугается, когда не знает, что происходит.', 'В его гроте темно и тихо. Похоже, он унёс жемчужину как огромный ночник, не подумав о жителях наверху.'],
  3: ['Пять следов ведут к самому гроту. Марина хочет не ссориться, а объяснить Блику: без жемчужины засыпает вся планета.', 'Мы вернём Жемчужину Жизни в Коралловое сердце, а для Блика найдём отдельный свет. Делиться светом лучше, чем забирать его без спроса!']
};
G.scenes.mermaidStory = {
  enter(args) {
    this.ch = M.clamp((args && args.chapter) || Mermaid.data().chapter, 1, 3); this.i = 0;
    Mermaid.data().pending = false; S.save(); UI.homeButton(this);
    UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#7ee8ff', pulse: true, onTap: () => this.next() }); Voice.say(MER_STORIES[this.ch][0]);
  },
  next() { if (this.i === 0) { this.i = 1; Voice.say(MER_STORIES[this.ch][1]); } else G.go('mermaidHome'); },
  down(x, y) { if (y > 525 && x > 150 && x < 1130) this.next(); },
  draw(ctx) {
    const t = G.t; World.bg(ctx, t, { noDecor: true, noBeacon: true }); merMermaid(ctx, 275, 595, 0.75, t, { happy: true });
    if (this.ch >= 2) merBlick(ctx, 1010, 570, 0.55, t, { friend: false }); else { for (let i = 0; i < 5; i++) merPearl(ctx, 850 + i * 55, 430 - i * 30, 10, t + i, true); }
    Art.rr(ctx, 145, 510, 990, 160, 32); ctx.fillStyle = 'rgba(235,255,250,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff7eb6'; ctx.stroke();
    UI.text(ctx, 'Глава ' + this.ch, 640, 100, 35, '#fff3c0', 'center', true); UI.wrap(ctx, MER_STORIES[this.ch][this.i], 640, 548, 900, 24, '#214d67', 32);
  },
};

G.scenes.mermaidFinale = {
  enter() {
    this.replay = Mermaid.data().finale; this.phase = this.replay ? 4 : 0; this.clouds = this.replay ? 4 : 0; this.cleared = [false, false, false, false];
    if (this.replay) this.cleared.fill(true); this.returned = this.replay; this.dragPearl = false; this.px = 880; this.py = 320;
    UI.homeButton(this); this.nextBtn = UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.replay, onTap: () => G.go('mermaidHome') });
    Voice.say(this.replay ? 'Жемчужина Жизни на месте, а у Блика есть собственный ночник. Можно ещё раз посмотреть на живое море или вернуться к играм!' : 'Вот грот Блика! Коснись четырёх чернильных облачков, чтобы убрать их и поговорить с ним.');
  },
  down(x, y) {
    if (this.phase === 0) {
      const pts = [[755, 295], [955, 280], [785, 445], [1000, 430]];
      for (let i = 0; i < 4; i++) if (!this.cleared[i] && Math.hypot(x - pts[i][0], y - pts[i][1]) < 90) {
        this.cleared[i] = true; this.clouds++; Sound.pop(0.8 + i * 0.1); G.burst(pts[i][0], pts[i][1], { kind: 'dot', n: 14, colors: ['#7ee8ff', '#b07cff'] });
        if (this.clouds === 4) { this.phase = 1; Voice.say('Блик: Простите! Я взял жемчужину, потому что в моём гроте совсем темно. Я не знал, что без неё засыпает всё море. Пожалуйста, верните её в Коралловое сердце!'); }
        return;
      }
    } else if (this.phase === 1 && Math.hypot(x - this.px, y - this.py) < 90) { this.dragPearl = true; return; }
    else if (this.phase === 2) {
      for (let i = 0; i < 3; i++) if (Math.hypot(x - (500 + i * 140), y - 590) < 62) {
        const d = Mermaid.data(); d.gift = MER_GIFTS[i]; S.save(); this.phase = 3; Sound.chime(1.15); Voice.say('Теперь у Блика есть собственный свет! Осталось коснуться Жемчужины Жизни в Коралловом сердце и разбудить планету.'); return;
      }
    } else if (this.phase === 3 && Math.hypot(x - 400, y - 315) < 105) {
      this.phase = 4; this.returned = true; Mermaid.finish(); this.nextBtn.hidden = false; Sound.win(); G.burst(400, 315, { kind: 'confetti', n: 70, colors: MER_COLORS, speed: 330 });
      Voice.say('Ура! Жемчужина Жизни вернулась! Течения, тепло и цвета ожили. Блик извинился и больше не останется в темноте. Перлия спасена вместе!');
    }
  },
  move(x, y) { if (this.dragPearl) { this.px = M.clamp(x, 100, 1180); this.py = M.clamp(y, 140, 570); } },
  up(x, y) {
    if (!this.dragPearl) return; this.move(x, y); this.dragPearl = false;
    if (Math.hypot(this.px - 400, this.py - 315) < 125) {
      this.returned = true; this.phase = 2; this.px = 400; this.py = 315; Sound.magic(); Voice.say('Жемчужина снова в Коралловом сердце! Выбери для Блика маленький ночник: звезду, луну или светящуюся рыбку.');
    } else { this.px = 880; this.py = 320; Voice.say('Перенеси большую жемчужину к светящемуся Коралловому сердцу слева. Чернила уже очищены, можно продолжить!'); }
  },
  draw(ctx) {
    const t = G.t, alive = this.phase >= 4; World.bg(ctx, t, { noDecor: true, noBeacon: true });
    const title = this.phase === 0 ? 'Очисти чернильные облачка: ' + this.clouds + ' / 4' : this.phase === 1 ? 'Перенеси жемчужину в сердце слева' : this.phase === 2 ? 'Выбери ночник для Блика' : this.phase === 3 ? 'Коснись жемчужины и разбуди Перлию' : 'Перлия снова живая!';
    UI.text(ctx, title, 640, 55, 35, '#fff3c0', 'center', true);
    merMermaid(ctx, 205, 620, 0.67, t, { happy: this.phase >= 2 }); merHeart(ctx, 400, 500, 0.92, t, alive || this.returned, this.returned);
    merBlick(ctx, 885, 555, 0.86, t, { friend: this.phase >= 2, gift: this.phase >= 3 ? Mermaid.data().gift || 'star' : '' });
    if (!this.returned || this.dragPearl) merPearl(ctx, this.px, this.py, 53, t, true);
    if (this.phase === 0) {
      const pts = [[755, 295], [955, 280], [785, 445], [1000, 430]];
      pts.forEach((p, i) => { if (this.cleared[i]) return; ctx.save(); ctx.globalAlpha = 0.88; for (let k = 0; k < 6; k++) Art.ell(ctx, p[0] + Math.cos(k) * 35, p[1] + Math.sin(k * 1.7) * 30, 53, 45, '#29213f'); ctx.restore(); Art.sparkle(ctx, p[0], p[1], 24 + Math.sin(t * 3 + i) * 4, '#b07cff'); });
    }
    if (this.phase === 2) {
      MER_GIFTS.forEach((gift, i) => { const x = 500 + i * 140; Art.ell(ctx, x, 590, 52, 52, ['#ffd23f', '#fff3a0', '#7ee8ff'][i]); ctx.lineWidth = 5; ctx.strokeStyle = '#345776'; ctx.stroke(); if (gift === 'star') Art.roundStar(ctx, x, 590, 27, '#ffffff', '#8a6520'); else if (gift === 'moon') { Art.ell(ctx, x, 590, 27, 27, '#ffffff'); Art.ell(ctx, x + 12, 580, 24, 24, '#fff3a0'); } else { Art.ell(ctx, x, 590, 30, 18, '#ffffff'); ctx.beginPath(); ctx.moveTo(x - 25, 590); ctx.lineTo(x - 48, 572); ctx.lineTo(x - 48, 608); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); } });
    }
    if (this.phase === 3) Art.sparkle(ctx, 400, 315, 66 + Math.sin(t * 3) * 7, '#ffffff');
    if (this.phase === 4) { for (let i = 0; i < 8; i++) Art.bubble(ctx, 170 + i * 140, 210 + Math.sin(t + i) * 45, 12 + i % 3 * 5, t + i); UI.text(ctx, 'Жемчужина вернулась • У Блика есть свой свет', 640, 635, 25, '#fff3c0', 'center', true); }
  },
};

// Отдельный главный экран без PD(), кормления, имён, гардероба и драконьей игры вдвоём.
G.scenes.mermaidHome = {
  enter() {
    PS(MERMAID_PLANET.id).visited = true; S.data.planet = MERMAID_PLANET.id; S.save(); Sound.preload();
    this.bc = { light: 0 }; this.as = { anim: 'idle', at: 0, until: 0 }; this.happy = 0; this.busy = false; this.taps = 0;
    const games = MERMAID_PLANET.games, step = 100, x0 = 640 - (games.length - 1) * step / 2;
    this.gameBtns = games.map((game, i) => UI.add(this, { x: x0 + i * step, y: 674, r: 40, icon: game.icon, color: game.color, bob: true, iconScale: 1.1, onTap: () => { Voice.stop(); G.go(game.scene); } }));
    const tx = i => G.view.x0 + 52 + i * 78;
    UI.add(this, { x: tx(0), y: 56, r: 33, icon: S.data.music ? 'music' : 'musicOff', color: '#38d6c3', onTap() { Sound.setMusic(!S.data.music); this.icon = S.data.music ? 'music' : 'musicOff'; } });
    this.mapBtn = UI.add(this, { x: tx(1), y: 56, r: 33, icon: 'galaxy', color: '#8f6cf2', onTap: () => { Voice.stop(); G.go('map'); } });
    UI.add(this, { x: tx(2), y: 56, r: 33, icon: 'book', color: '#ff9a3c', onTap: () => { Voice.stop(); G.go('mermaidIntro'); } });
    UI.add(this, { x: tx(3), y: 56, r: 33, icon: 'trophy', color: '#ff7eb6', onTap: () => { Voice.stop(); G.go('ach'); } });
    UI.add(this, { x: tx(4), y: 56, r: 33, icon: 'memory', color: '#7ee8ff', pulse: true, onTap: () => { Voice.stop(); G.go('adventures'); } });
    this.updBtn = UI.add(this, { x: tx(5), y: 56, r: 33, icon: 'update', color: '#41d982', pulse: true, hidden: !G.updateReady, onTap: () => { if (window.Android && Android.reload) Android.reload(); else location.reload(); } });
    this.beaconBtn = UI.add(this, { x: 640, y: 180, w: 440, h: 84, label: 'Зажечь маяк!', icon: 'star', iconX: -165, fontSize: 32, color: '#ffb23a', pulse: true, hidden: true, onTap: () => this.lightBeacon() });
    this.finaleBtn = UI.add(this, { x: 640, y: 180, w: 480, h: 80, label: 'Жемчужный праздник', icon: 'glow', iconX: -188, fontSize: 29, color: '#38d6c3', pulse: true, hidden: true, onTap: () => G.go('mermaidFinale') });
    setTimeout(() => { if (G.scene !== this || this.busy) return; if (Mermaid.finalDue()) G.go('mermaidFinale'); else if (Mermaid.data().pending) G.go('mermaidStory', { chapter: Mermaid.data().chapter }); else this.hello(); }, 900);
  },
  hello() {
    if (G.scene !== this || this.busy) return; const d = Mermaid.data(), ps = PS();
    if (d.finale && !ps.beacon) { const left = Math.max(0, BEACON_GOAL - (ps.earned || 0)); Voice.say(left ? 'Перлия спасена! Собери ещё ' + left + ' морских бусинок для местного маяка. Можно повторять любимые игры!' : 'Все бусинки собраны! Нажми большую кнопку и зажги маяк Перлии!'); return; }
    Voice.say(Mermaid.homeLine());
  },
  down(x, y) {
    if (this.busy) return;
    if (Math.abs(x - 790) < 115 && y > 315 && y < 640) { this.taps++; this.happy = 2; Sound.chime(0.9 + this.taps % 5 * 0.08); G.burst(790, 390, { kind: 'heart', n: 6, colors: ['#ff7eb6', '#7ee8ff'], up: true, g: -40 }); Voice.say(this.taps % 3 === 0 ? 'Марина: Жемчужина Жизни должна сиять для всего моря!' : 'Марина: Спасибо, что помогаешь Перлии!'); return; }
    if (Math.abs(x - 1140) < 125 && y > 340 && y < 650) { Sound.chime(1.1); if (Mermaid.data().pending) return G.go('mermaidStory', { chapter: Mermaid.data().chapter }); if (Mermaid.finalDue() || Mermaid.data().finale) return G.go('mermaidFinale'); return Voice.say('Здесь жила Жемчужина Жизни. Каждая пройденная игра возвращает морю частичку силы!'); }
    if (Math.abs(x - 430) < 70 && y > 390 && y < 640) { this.as.anim = ASTRO_ANIMS[(ASTRO_ANIMS.indexOf(this.as.anim) + 1) % ASTRO_ANIMS.length]; this.as.at = 0; this.as.until = 1.5; Sound.boing(); stat('astro'); Voice.say('Космонавт: Батискаф готов! Под водой тоже можно исследовать целую планету!'); return; }
    if (Math.abs(x - 292) < 58 && y > 300 && y < 540) return this.tapBeacon();
    if (Math.abs(x - 160) < 125 && y > 350 && y < 640) { Sound.whoosh(); Voice.say('Батискаф: Свет включён, иллюминатор чистый, друзья на орбите ждут нашего возвращения!'); G.burst(155, 500, { kind: 'dot', n: 12, colors: ['#7ee8ff', '#ffffff'], speed: 90, g: -65 }); }
  },
  tapBeacon() {
    const ps = PS(), left = Math.max(0, BEACON_GOAL - (ps.earned || 0)); Sound.chime(ps.beacon ? 1.2 : 0.7);
    if (!Mermaid.data().finale) return Voice.say('Сначала верни Жемчужину Жизни и заверши историю. После финала собери ' + BEACON_GOAL + ' морских бусинок для местного маяка!');
    if (ps.beacon) return Voice.say('Маяк Перлии сияет! Его луч проходит сквозь яркие течения.'); if (!left) return this.lightBeacon();
    Voice.say('Для маяка нужно ещё ' + left + ' морских бусинок. Выбирай любимые игры!');
  },
  lightBeacon() {
    const ps = PS(); if (ps.beacon || this.busy || !Mermaid.data().finale || (ps.earned || 0) < BEACON_GOAL) return;
    ps.beacon = true; this.bc.light = 0; stat('beacons'); S.save(); this.busy = true; Sound.magic(); G.tween(this.bc, { light: 1 }, 2, G.ease.inOutQuad, () => { this.busy = false; });
    for (let i = 0; i < 7; i++) setTimeout(() => { G.burst(M.rnd(220, 1080), M.rnd(100, 390), { kind: 'star', n: 24, speed: 300, g: -30 }); Sound.chime(M.rnd(0.8, 1.4)); }, i * 320); Voice.say(MERMAID_PLANET.beaconText);
  },
  update(dt) {
    this.happy = Math.max(0, this.happy - dt); this.as.at += dt; if (this.as.anim !== 'idle' && this.as.at > this.as.until) this.as.anim = 'idle'; this.updBtn.hidden = !G.updateReady;
    const ps = PS(); this.beaconBtn.hidden = !(!ps.beacon && Mermaid.data().finale && (ps.earned || 0) >= BEACON_GOAL && !this.busy);
    this.finaleBtn.hidden = !(Mermaid.data().finale && this.beaconBtn.hidden && !this.busy); this.mapBtn.pulse = Mermaid.available() && !Mermaid.data().open;
  },
  drawBeacon(ctx, t) {
    const ps = PS(), d = Mermaid.data(), value = d.finale ? (ps.earned || 0) : Mermaid.count(), goal = d.finale ? BEACON_GOAL : 7, k = Math.min(1, value / goal);
    Art.beacon(ctx, 292, 520, 0.72, ps.beacon, t, MERMAID_PLANET.beacon);
    if (!ps.beacon) { Art.rr(ctx, 284, 350, 16, 120, 8); ctx.fillStyle = 'rgba(20,35,70,0.65)'; ctx.fill(); if (k > 0) { Art.rr(ctx, 285, 468 - 116 * k, 14, Math.max(7, 116 * k), 7); ctx.fillStyle = '#ffd23f'; ctx.fill(); } Art.rr(ctx, 248, 500, 88, 28, 14); ctx.fillStyle = 'rgba(20,35,70,0.7)'; ctx.fill(); UI.text(ctx, Math.min(goal, value) + '/' + goal, 292, 515, 19, '#ffe9a8', 'center', false); }
    if (this.bc.light > 0 && this.bc.light < 1) { ctx.save(); ctx.globalAlpha = Math.sin(this.bc.light * Math.PI) * 0.55; ctx.fillStyle = '#fffbd8'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore(); }
  },
  draw(ctx) {
    const t = G.t, d = Mermaid.data(); World.bg(ctx, t, { noBeacon: true }); this.drawBeacon(ctx, t);
    Mermaid.bathy(ctx, 155, 555, 0.65, t); Art.astronaut(ctx, 430, 610, 0.95, { t, anim: this.as.anim, at: this.as.at, look: M.clamp((G.pointer.x - 430) / 500, -1, 1) });
    merMermaid(ctx, 790, 620, 0.78, t, { happy: this.happy > 0 || d.finale, look: (G.pointer.x - 790) / 500 });
    merMermaid(ctx, 605, 590, 0.48, t + 1.2, { happy: d.finale, variant: 1 });
    merHeart(ctx, 1140, 625, 0.75, t, d.finale, d.finale);
    if (d.friend) merBlick(ctx, 995, 615, 0.43, t, { friend: true, gift: d.gift });
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); ctx.save(); ctx.globalAlpha = 0.45; UI.text(ctx, 'версия ' + G.webVersion, G.view.x1 - 20, G.view.y1 - 18, 18, '#fff', 'right', false); ctx.restore(); },
};

// Подводный 2.5D-фон: световые столбы, дальние рифы, средние кораллы и ближний песок.
function merCoralShape(ctx, x, y, s, color, t, seed) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 18, -38, i * 25 + Math.sin(t * 1.4 + seed + i) * 4, -70 - (2 - Math.abs(i)) * 22); ctx.lineWidth = 15 - Math.abs(i) * 2; ctx.strokeStyle = color; ctx.stroke(); }
  ctx.restore();
}
const merOldBg = World.bg;
World.bg = function (ctx, t, opt) {
  opt = opt || {}; const pd = PLANET_BY_ID[opt.planet || S.data.planet];
  if (!pd || !pd.mermaid) return merOldBg.call(World, ctx, t, opt);
  const v = G.view, d = Mermaid.data(), life = d.finale ? 1 : Mermaid.count() / 7;
  const water = ctx.createLinearGradient(0, v.y0, 0, 650); water.addColorStop(0, life > 0.7 ? '#087f9f' : '#153b68'); water.addColorStop(0.58, life > 0.5 ? '#125c88' : '#233e64'); water.addColorStop(1, '#102f55');
  ctx.fillStyle = water; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  Depth.layer(ctx, 0.16, () => {
    ctx.save(); ctx.globalAlpha = 0.12 + life * 0.12; for (let i = 0; i < 6; i++) { const x = 80 + i * 235; ctx.beginPath(); ctx.moveTo(x, v.y0); ctx.lineTo(x + 155, 560); ctx.lineTo(x + 260, 560); ctx.lineTo(x + 50, v.y0); ctx.closePath(); ctx.fillStyle = '#b8fff0'; ctx.fill(); } ctx.restore();
    for (let i = 0; i < 9; i++) { const x = 70 + i * 155, y = 115 + Math.sin(t * 0.6 + i) * 28; ctx.beginPath(); ctx.moveTo(x - 25, v.y0 + 30); ctx.quadraticCurveTo(x + 30, y - 20, x + 95, v.y0 + 30); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(180,255,245,0.38)'; ctx.stroke(); }
  });
  Depth.layer(ctx, 0.3, () => {
    for (let i = 0; i < 10; i++) { const x = 60 + i * 145 + Math.sin(t * 0.4 + i) * 18, y = 245 + (i % 3) * 55; ctx.save(); ctx.globalAlpha = 0.2; Art.ell(ctx, x, y, 28, 12, '#8ff5e8'); ctx.beginPath(); ctx.moveTo(x - 23, y); ctx.lineTo(x - 46, y - 15); ctx.lineTo(x - 46, y + 15); ctx.closePath(); ctx.fillStyle = '#8ff5e8'; ctx.fill(); ctx.restore(); }
    for (let i = 0; i < 16; i++) Art.bubble(ctx, 45 + i * 83, 150 + (i * 67 + t * 12) % 350, 5 + i % 4 * 2, t + i);
  });
  Depth.layer(ctx, 0.48, () => {
    ctx.beginPath(); ctx.moveTo(v.x0 - 30, 560); for (let x = v.x0 - 30; x <= v.x1 + 30; x += 45) ctx.lineTo(x, 470 + Math.sin(x * 0.011) * 35 + Math.sin(x * 0.027) * 12); ctx.lineTo(v.x1 + 30, 650); ctx.lineTo(v.x0 - 30, 650); ctx.closePath(); ctx.fillStyle = '#214e6c'; ctx.fill();
    for (let i = 0; i < 7; i++) merCoralShape(ctx, 70 + i * 205, 525, 0.75, Art.mix('#40596c', '#487e91', life * 0.7), t, i);
  });
  Depth.haze(ctx, t);
  const sand = ctx.createLinearGradient(0, 520, 0, 680); sand.addColorStop(0, Art.mix('#567986', '#e6d39f', 0.35 + life * 0.45)); sand.addColorStop(1, '#34758a');
  ctx.beginPath(); ctx.moveTo(v.x0 - 30, 590); ctx.quadraticCurveTo(320, 510, 630, 580); ctx.quadraticCurveTo(950, 500, v.x1 + 30, 565); ctx.lineTo(v.x1 + 30, v.y1 + 30); ctx.lineTo(v.x0 - 30, v.y1 + 30); ctx.closePath(); ctx.fillStyle = sand; ctx.fill();
  for (let i = 0; i < 9; i++) { const color = Art.mix('#536573', MER_COLORS[i % MER_COLORS.length], 0.25 + life * 0.75); merCoralShape(ctx, 65 + i * 155, 610 + (i % 2) * 22, 0.55 + i % 3 * 0.1, color, t, i * 0.7); }
  for (let i = 0; i < 12; i++) { Art.ell(ctx, 40 + i * 110, 625 + Math.sin(i * 2.2) * 22, 18 + i % 3 * 7, 8 + i % 2 * 3, i % 2 ? '#7eb5ae' : '#cfbc99'); }
  if (d.finale) { ctx.save(); ctx.globalAlpha = 0.18; Art.ell(ctx, 640, 360, 560, 300); ctx.fillStyle = Art.rg(ctx, 640, 360, 560, '#8ff5e8', 'rgba(20,80,100,0)', 0, 0); ctx.fill(); ctx.restore(); }
  if (!opt.noDecor) Depth.layer(ctx, 1.1, () => { for (let i = 0; i < 8; i++) { const x = 25 + i * 185; ctx.beginPath(); ctx.moveTo(x, 690); ctx.quadraticCurveTo(x - 25 + Math.sin(t + i) * 12, 625, x + 5, 575); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = Art.mix('#315f69', '#41d982', 0.3 + life * 0.6); ctx.stroke(); } });
  Depth.atmosphere(ctx, t); if (!opt.noDecor) Depth.foreground(ctx, t, pd);
};
