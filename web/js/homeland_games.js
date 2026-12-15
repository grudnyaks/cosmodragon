// Семь игр Шипляндии: семейная история и большая пещера, без наказаний за ошибки.
'use strict';

function homeFamilyIcon(ctx) { homeSnake(ctx, 0, 37, 0.13, 0, { body: '#7a4aa8', belly: '#d8e88a', accent: '#ffd23f' }); }
function homeKeyShape(ctx, x, y, s, color, teeth) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(-30, 0, 22, 0, Math.PI * 2); ctx.moveTo(-8, 0); ctx.lineTo(55, 0); for (let i = 0; i < teeth; i++) { ctx.moveTo(22 + i * 15, 0); ctx.lineTo(22 + i * 15, 22); } ctx.stroke(); ctx.restore();
}
function homeWave(ctx, x, y, n, color, t) {
  ctx.save(); ctx.translate(x, y); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(0, 0, 12 + i * 10 + Math.sin(t * 3) * 1.5, -0.85, 0.85); ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.stroke(); } ctx.restore();
}

MG.game('familytrail', {
  noDragon: true, bg: false, icon: homeFamilyIcon,
  say: 'Шипун немного волнуется перед встречей с семьёй. Касайся светящихся колец по номерам и проведи его к большой пещере. Неверное касание ничего не отнимает!',
  init() { this.rings = [[220, 500], [350, 365], [510, 465], [650, 300], [810, 420], [970, 275], [1080, 465]]; this.step = 0; this.snake = { x: 110, y: 520 }; },
  down(x, y) {
    const next = this.rings[this.step]; if (!next) return;
    if (Math.hypot(x - next[0], y - next[1]) < 70) {
      this.snake.x = next[0]; this.snake.y = next[1] + 70; this.step++; this.score = this.step; Sound.hiss(); G.burst(next[0], next[1], { kind: 'star', n: 10, colors: ['#d8e88a', '#ff9ad5'] });
      if (this.step === this.rings.length) this.win('Шипун добрался до родной пещеры! Впереди встреча с семьёй — можно идти спокойно, его уже ждут.');
    } else { Sound.boing(); Voice.say('Ищи следующее кольцо с номером ' + (this.step + 1) + '. Оно ярко светится!'); }
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.step / 7, 'Кольца на пути домой: ' + this.step + ' / 7', '#d8e88a'); MG.hint(ctx, 'Касайся колец по номерам', 105);
    homeStroke(ctx, [[110, 500]].concat(this.rings), 'rgba(216,232,138,0.35)', 5, [8, 12]);
    this.rings.forEach((p, i) => { const done = i < this.step, next = i === this.step; Art.ell(ctx, p[0], p[1], 43 + (next ? Math.sin(t * 4) * 5 : 0), 43 + (next ? Math.sin(t * 4) * 5 : 0), done ? '#6d8b6a' : '#4b405f'); ctx.lineWidth = next ? 7 : 4; ctx.strokeStyle = done ? '#d8e88a' : next ? '#fff3a0' : '#8e7aa0'; ctx.stroke(); UI.text(ctx, String(i + 1), p[0], p[1] + 10, 27, '#ffffff', 'center', true); if (next) Art.sparkle(ctx, p[0], p[1], 55, '#ffffff'); });
    homeSnake(ctx, this.snake.x, this.snake.y, 0.23, t, { body: '#7a3ab8', belly: '#d8e88a' }); Art.rr(ctx, 1010, 520, 190, 90, 45); ctx.fillStyle = '#2a203d'; ctx.fill(); UI.text(ctx, 'ДОМ', 1105, 575, 25, '#fff3c0', 'center', true);
  },
});

MG.game('familyecho', {
  noDragon: true, bg: false,
  icon(ctx) { homeWave(ctx, -20, 0, 3, '#7ee8ff', 0); Art.ell(ctx, 22, 0, 13, 13, '#b07cff'); },
  say: 'В пещере эхо рисует волны! Перетащи каждый звук к нише с таким же числом колец. Слушать не обязательно — все подсказки видны.',
  init() {
    const order = [3, 1, 5, 2, 4]; this.items = Array.from({ length: 5 }, (_, i) => ({ n: i + 1, x: 190 + i * 220, y: 225, sx: 190 + i * 220, sy: 225, tx: 190 + i * 220, ty: 490, targetN: order[i], r: 42, done: false })); this.drag = -1;
  },
  down(x, y) { kostDragItems(this, x, y); },
  move(x, y) { if (this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 80, 1200); o.y = M.clamp(y, 150, 600); } },
  up(x, y) {
    if (this.drag < 0) return; this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
    const target = this.items.find(q => q.targetN === o.n);
    if (target && Math.hypot(o.x - target.tx, o.y - target.ty) < 95) { o.done = true; target.filled = true; o.x = target.tx; o.y = target.ty; this.score++; Sound.note(o.n); G.burst(o.x, o.y, { kind: 'dot', n: 12, colors: ['#7ee8ff', '#b07cff'] }); if (this.score === 5) this.win('Всё эхо нашло свои ниши! Теперь пещера отвечает мягко и дружелюбно, а не пугающим гулом.'); }
    else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Посчитай кольца у звука и у ниши. Нужно одинаковое число!'); }
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.score / 5, 'Эхо на своих местах: ' + this.score + ' / 5', '#7ee8ff'); MG.hint(ctx, 'Совпадает число волн, а не место', 105);
    this.items.forEach((o, i) => {
      Art.rr(ctx, o.tx - 75, o.ty - 80, 150, 160, 65); ctx.fillStyle = o.filled ? '#42647a' : '#29243d'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#7f7193'; ctx.stroke(); homeWave(ctx, o.tx - 20, o.ty, o.targetN, o.filled ? '#d8fbff' : '#8c7ba0', t + i); UI.text(ctx, String(o.targetN), o.tx + 43, o.ty + 12, 24, '#fff3c0', 'center', true);
    });
    this.items.forEach((o, i) => { if (o.done) return; Art.ell(ctx, o.x, o.y, 60, 60, '#4a5478'); homeWave(ctx, o.x - 18, o.y, o.n, '#7ee8ff', t + i); UI.text(ctx, String(o.n), o.x + 36, o.y + 10, 25, '#ffffff', 'center', true); });
  },
});

MG.game('familykeys', {
  noDragon: true, bg: false,
  icon(ctx) { homeKeyShape(ctx, 0, 0, 0.6, '#ffd23f', 3); },
  say: 'Шипун принёс связку старых ключей. Перетащи каждый ключ к замку с таким же числом зубцов. Цвет подсказывает, но форма важнее!',
  init() {
    const teeth = [1, 2, 3, 1, 2, 3], colors = ['#ffd23f', '#7ee8ff', '#ff9ad5', '#ffd23f', '#7ee8ff', '#ff9ad5'];
    this.items = teeth.map((n, i) => ({ n, color: colors[i], x: 190 + (i % 3) * 450, y: 490 + Math.floor(i / 3) * 100, sx: 0, sy: 0, tx: 230 + i * 165, ty: 255, r: 52, done: false })); this.items.forEach(o => { o.sx = o.x; o.sy = o.y; }); this.drag = -1;
  },
  down(x, y) { kostDragItems(this, x, y); },
  move(x, y) { if (this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 80, 1200); o.y = M.clamp(y, 150, 610); } },
  up(x, y) {
    if (this.drag < 0) return; this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
    if (Math.hypot(o.x - o.tx, o.y - o.ty) < 85) { o.done = true; o.x = o.tx; o.y = o.ty + 25; this.score++; Sound.chime(0.85 + o.n * 0.12); if (this.score === 6) this.win('Все старые замки открыты! За ними — семейные вещи, детские рисунки и место для новых друзей.'); }
    else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Этот замок не подходит. Сравни число зубцов у ключа и замка!'); }
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.score / 6, 'Открыто семейных замков: ' + this.score + ' / 6', '#ffd23f'); MG.hint(ctx, 'Совмести зубцы ключа и замка', 105);
    this.items.forEach((o, i) => {
      Art.rr(ctx, o.tx - 60, o.ty - 60, 120, 125, 22); ctx.fillStyle = o.done ? '#6f6655' : '#3b334d'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = o.color; ctx.stroke();
      for (let k = 0; k < o.n; k++) Art.rr(ctx, o.tx - (o.n * 18) / 2 + k * 18, o.ty + 20, 12, 28, 4); ctx.fillStyle = o.color; ctx.fill();
      Art.ell(ctx, o.tx, o.ty - 10, 12, 18, '#171329'); if (!o.done) UI.text(ctx, String(o.n), o.tx, o.ty - 20, 18, '#fff3c0', 'center', true);
    });
    this.items.forEach(o => { if (!o.done) homeKeyShape(ctx, o.x, o.y, 0.72, o.color, o.n); });
  },
});

MG.game('familybraid', {
  noDragon: true, bg: false,
  icon(ctx) { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-35 + i * 22, -30); ctx.quadraticCurveTo(35 - i * 20, 0, -25 + i * 18, 35); ctx.lineWidth = 7; ctx.strokeStyle = HOME_COLORS[i]; ctx.stroke(); } },
  say: 'Сплети семейный клубок из четырёх нитей. Веди каждую цветную нить от внешней катушки к фонарю в центре. Можно отпустить и продолжить с конца нити!',
  init() {
    this.routes = HOME_FAMILY_POINTS.map((p, i) => ({ start: [i < 2 ? 170 : 1110, i % 2 ? 510 : 210], color: HOME_COLORS[i], path: [], done: false })); this.active = -1;
  },
  down(x, y) {
    for (let i = 0; i < 4; i++) { const r = this.routes[i]; if (r.done) continue; const last = r.path.length ? r.path[r.path.length - 1] : r.start; if (Math.hypot(x - last[0], y - last[1]) < 85) { this.active = i; if (!r.path.length) r.path.push(r.start.slice()); return; } }
  },
  move(x, y) {
    if (this.active < 0) return; const r = this.routes[this.active], last = r.path[r.path.length - 1]; if (Math.hypot(x - last[0], y - last[1]) < 9) return;
    r.path.push([M.clamp(x, 120, 1160), M.clamp(y, 150, 580)]); if (r.path.length > 110) r.path.splice(1, 1);
  },
  up(x, y) {
    if (this.active < 0) return; this.move(x, y); const i = this.active, r = this.routes[i]; this.active = -1; const last = r.path[r.path.length - 1];
    if (last && Math.hypot(last[0] - 640, last[1] - 365) < 95 && merLen(r.path) > 360) { r.done = true; this.score++; Sound.chime(0.85 + i * 0.12); if (this.score === 4) this.win('Четыре нити сплетены! Они разные по цвету и пути, но вместе держат один крепкий семейный клубок.'); }
    else Voice.say('Нить остаётся на месте! Продолжай с её светящегося конца до центрального фонаря.');
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.score / 4, 'Нити в семейном клубке: ' + this.score + ' / 4', '#ff9ad5'); MG.hint(ctx, 'Веди каждую нить в центр', 105); homeLantern(ctx, 640, 500, 0.55, t, this.won, this.score);
    this.routes.forEach((r, i) => {
      if (!r.path.length) homeStroke(ctx, [r.start, [(r.start[0] + 640) / 2, r.start[1] + (i % 2 ? -70 : 70)], [640, 365]], r.color, 4, [7, 11]);
      if (r.path.length > 1) { homeStroke(ctx, r.path, '#30283f', 17); homeStroke(ctx, r.path, r.color, 8); }
      Art.ell(ctx, r.start[0], r.start[1], 48, 48, '#4d405e'); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(r.start[0], r.start[1], 12 + k * 8, 0, Math.PI * 2); ctx.lineWidth = 5; ctx.strokeStyle = r.color; ctx.stroke(); }
      const last = r.path.length ? r.path[r.path.length - 1] : r.start; if (!r.done) Art.sparkle(ctx, last[0], last[1], 25 + Math.sin(t * 3 + i) * 4, r.color);
    });
    Art.sparkle(ctx, 640, 365, 60 + Math.sin(t * 3) * 6, '#ffffff');
  },
});

MG.game('familylantern', {
  noDragon: true, bg: false,
  icon(ctx) { Art.crystal(ctx, 0, 28, 0.55, '#b07cff'); Art.roundStar(ctx, 20, -20, 14, '#fff3a0', null); },
  say: 'Вставь шесть кристаллов в гнёзда большого фонаря. Подходят одинаковые цвет и число лучей. Перетаскивай по одному — ошибка ничего не ломает!',
  init() {
    this.items = Array.from({ length: 6 }, (_, i) => ({ n: i + 1, color: HOME_COLORS[i], x: 170 + i * 185, y: 545, sx: 170 + i * 185, sy: 545, tx: 640 + Math.cos(i * Math.PI / 3) * 205, ty: 345 + Math.sin(i * Math.PI / 3) * 155, r: 42, done: false })); this.drag = -1;
  },
  down(x, y) { kostDragItems(this, x, y); },
  move(x, y) { if (this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 80, 1200); o.y = M.clamp(y, 150, 610); } },
  up(x, y) {
    if (this.drag < 0) return; this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
    if (Math.hypot(o.x - o.tx, o.y - o.ty) < 80) { o.done = true; o.x = o.tx; o.y = o.ty; this.score++; Sound.chime(0.8 + o.n * 0.08); G.burst(o.x, o.y, { kind: 'star', n: 10, colors: [o.color, '#ffffff'] }); if (this.score === 6) this.win('Все кристаллы в гнёздах! Фонарь почти готов — теперь он собирает свет всей семьи.'); }
    else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Ищи пустое гнездо такого же цвета. Вокруг него столько же лучей, сколько у кристалла!'); }
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.score / 6, 'Кристаллы в фонаре: ' + this.score + ' / 6', '#b07cff'); MG.hint(ctx, 'Цвет и число лучей совпадают', 105); homeLantern(ctx, 640, 500, 0.8, this.won, Math.min(4, this.score));
    this.items.forEach((o, i) => {
      if (!o.done) { Art.ell(ctx, o.tx, o.ty, 46, 46, 'rgba(45,35,65,0.65)'); ctx.lineWidth = 5; ctx.strokeStyle = o.color; ctx.stroke(); for (let k = 0; k < o.n; k++) { const a = k * Math.PI * 2 / o.n; ctx.beginPath(); ctx.moveTo(o.tx + Math.cos(a) * 51, o.ty + Math.sin(a) * 51); ctx.lineTo(o.tx + Math.cos(a) * 62, o.ty + Math.sin(a) * 62); ctx.lineWidth = 4; ctx.strokeStyle = o.color; ctx.stroke(); } }
    });
    this.items.forEach(o => { if (o.done || this.items[this.drag] === o || o.y === o.sy) { Art.crystal(ctx, o.x, o.y + 28, 0.55, o.color); UI.text(ctx, String(o.n), o.x, o.y + 12, 20, '#ffffff', 'center', true); } });
  },
});

MG.game('familyfeast', {
  noDragon: true, bg: false,
  icon(ctx) { Art.ell(ctx, 0, 20, 40, 18, '#41d982'); Art.treat(ctx, 0, 0, -15, 0.65, 0); },
  say: 'Приготовь семейный ужин! Перетащи угощения в миски или действуй касаниями: сначала вкусняшка, потом миска. У каждой миски нарисованы два подходящих блюда. Ошибка ничего не отнимает.',
  init() {
    const wants = [[0, 1], [2, 3], [4, 5], [0, 3]], items = [];
    wants.forEach((pair, bowl) => pair.forEach(kind => { const i = items.length, x = 180 + (i % 4) * 300, y = 195 + Math.floor(i / 4) * 345; items.push({ kind, bowl, x, y, sx: x, sy: y, tx: 230 + bowl * 275, ty: 390, r: 64, done: false }); }));
    this.items = items; this.wants = wants; this.drag = -1; this.selected = -1; this.dragMoved = false; this.dragStart = null;
  },
  bowlAt(x, y) {
    for (let i = 0; i < 4; i++) if (Math.abs(x - (230 + i * 275)) < 140 && y > 245 && y < 490) return i;
    return -1;
  },
  serve(i, x, y) {
    const o = this.items[i]; this.selected = -1;
    if (!o || o.done) return;
    // Миска вместе с двумя нарисованными над ней блюдами — одна большая цель.
    if (this.bowlAt(x, y) === o.bowl) {
      o.done = true; o.x = o.tx + (this.items.filter(q => q.done && q.bowl === o.bowl).length === 1 ? -35 : 35); o.y = o.ty;
      this.score++; Sound.chomp(); G.burst(o.x, o.y - 25, { kind: 'star', n: 10, colors: [HOME_COLORS[o.bowl], '#ffffff'] });
      if (this.score === 8) this.win('Ужин готов! У каждого в миске любимые угощения, а за большим столом хватит места и гостям.');
    } else {
      o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Посмотри на два рисунка у мисок. Можно снова коснуться вкусняшки, а затем подходящей миски!');
    }
  },
  down(x, y) {
    if (this.selected >= 0) {
      const bowl = this.bowlAt(x, y);
      if (bowl >= 0) { this.serve(this.selected, x, y); return; }
    }
    if (kostDragItems(this, x, y)) {
      this.selected = this.drag; this.dragMoved = false; this.dragStart = { x, y };
    }
  },
  move(x, y) {
    if (this.drag < 0) return;
    if (this.dragStart && Math.hypot(x - this.dragStart.x, y - this.dragStart.y) > 24) this.dragMoved = true;
    const o = this.items[this.drag]; o.x = M.clamp(x, 70, 1210); o.y = M.clamp(y, 130, 610);
  },
  up(x, y) {
    if (this.drag < 0) return;
    const i = this.drag, o = this.items[i];
    if (!this.dragMoved) {
      this.drag = -1; o.x = o.sx; o.y = o.sy; this.selected = i; Sound.pop(0.9);
      Voice.say('Вкусняшка выбрана! Теперь коснись миски с таким же рисунком.'); return;
    }
    this.move(x, y); this.drag = -1; this.serve(i, o.x, o.y);
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.score / 8, 'Угощения в нужных мисках: ' + this.score + ' / 8', '#41d982');
    MG.hint(ctx, this.selected >= 0 ? 'Теперь коснись подходящей миски' : 'Перетащи или коснись вкусняшки, затем миски', 105);
    this.wants.forEach((pair, i) => {
      const x = 230 + i * 275, active = this.selected >= 0 && this.items[this.selected] && this.items[this.selected].bowl === i;
      if (active) {
        ctx.save(); ctx.globalAlpha = 0.65 + Math.sin(t * 5) * 0.15; Art.rr(ctx, x - 125, 255, 250, 225, 55); ctx.lineWidth = 7; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); ctx.restore();
        Art.roundStar(ctx, x + 104, 274, 12 + Math.sin(t * 4) * 2, '#fff3a0', '#6b5075');
      }
      Art.ell(ctx, x, 410, 105, 50, HOME_COLORS[i]); Art.ell(ctx, x, 390, 85, 32, '#40354e');
      pair.forEach((kind, j) => Art.treat(ctx, kind, x - 30 + j * 60, 300, 0.48, t));
    });
    this.items.forEach((o, i) => {
      if (o.done) return;
      if (this.selected === i) {
        const r = 58 + Math.sin(t * 5) * 4; Art.ell(ctx, o.x, o.y, r, r, 'rgba(255,243,160,0.2)');
        ctx.lineWidth = 5; ctx.strokeStyle = '#fff3a0'; ctx.stroke();
      }
      Art.treat(ctx, o.kind, o.x, o.y, this.drag === i ? 0.9 : 0.76, t);
    });
    this.items.filter(o => o.done).forEach(o => Art.treat(ctx, o.kind, o.x, o.y, 0.45, t));
    UI.text(ctx, 'папа', 230, 475, 19, '#fff3c0', 'center', true); UI.text(ctx, 'мама', 505, 475, 19, '#fff3c0', 'center', true); UI.text(ctx, 'Змейка', 780, 475, 19, '#fff3c0', 'center', true); UI.text(ctx, 'Шипун', 1055, 475, 19, '#fff3c0', 'center', true);
  },
});

MG.game('familyphoto', {
  noDragon: true, bg: false,
  icon(ctx) { Art.rr(ctx, -38, -27, 76, 58, 12); ctx.fillStyle = '#ff9a3c'; ctx.fill(); Art.ell(ctx, 0, 0, 22, 22, '#4b3b60'); Art.ell(ctx, 0, 0, 12, 12, '#7ee8ff'); },
  say: 'Собери семейный портрет! Перетащи Шипуна, папу, маму и Змейку в рамки с такими же цветами. Когда все встанут на места, коснись фотоаппарата.',
  init() {
    this.people = [
      { role: 'shipun', color: HOME_COLORS[0], body: '#7a3ab8', x: 220, y: 555, sx: 220, sy: 555, tx: 280, ty: 375, r: 75, done: false },
      { role: 'dad', color: HOME_COLORS[3], body: '#477b72', x: 490, y: 555, sx: 490, sy: 555, tx: 510, ty: 375, r: 75, done: false },
      { role: 'mom', color: HOME_COLORS[1], body: '#a5588b', x: 760, y: 555, sx: 760, sy: 555, tx: 740, ty: 375, r: 75, done: false },
      { role: 'sister', color: HOME_COLORS[2], body: '#4b8db8', x: 1030, y: 555, sx: 1030, sy: 555, tx: 970, ty: 375, r: 75, done: false },
    ]; this.drag = -1; this.ready = false;
  },
  down(x, y) {
    if (this.ready && Math.hypot(x - 640, y - 580) < 85) { this.win('Щёлк! Семейный портрет готов. На нём все вместе — и рядом осталось место для новых друзей!'); return; }
    for (let i = this.people.length - 1; i >= 0; i--) { const o = this.people[i]; if (!o.done && Math.hypot(x - o.x, y - o.y) < o.r + 18) { this.drag = i; return; } }
  },
  move(x, y) { if (this.drag >= 0) { const o = this.people[this.drag]; o.x = M.clamp(x, 100, 1180); o.y = M.clamp(y, 230, 610); } },
  up(x, y) {
    if (this.drag < 0) return; this.move(x, y); const o = this.people[this.drag]; this.drag = -1;
    if (Math.hypot(o.x - o.tx, o.y - o.ty) < 105) { o.done = true; o.x = o.tx; o.y = o.ty; this.score++; Sound.pop(0.85 + this.score * 0.1); if (this.score === 4) { this.ready = true; Sound.magic(); Voice.say('Все в кадре! Теперь коснись большого фотоаппарата внизу и сделай снимок!'); } }
    else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Ищи рамку такого же цвета. Каждый член семьи встанет на своё место!'); }
  },
  render(ctx, t) {
    homeCaveBg(ctx, t, true);
    MG.bar(ctx, this.score / 4, 'Семья в кадре: ' + this.score + ' / 4', '#ff9a3c'); MG.hint(ctx, this.ready ? 'Коснись фотоаппарата!' : 'Расставь семью по цветным рамкам', 105);
    Art.rr(ctx, 130, 150, 1020, 335, 28); ctx.fillStyle = 'rgba(245,232,205,0.15)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#d0b785'; ctx.stroke();
    this.people.forEach(o => { if (!o.done) { ctx.save(); ctx.setLineDash([10, 9]); Art.rr(ctx, o.tx - 90, o.ty - 185, 180, 205, 35); ctx.lineWidth = 6; ctx.strokeStyle = o.color; ctx.stroke(); ctx.restore(); } });
    this.people.forEach((o, i) => { const s = o.role === 'sister' ? 0.26 : 0.35; if (o.role === 'shipun') Art.serpentCoil(ctx, o.x, o.y, s * 0.8, t, { friend: true }); else homeSnake(ctx, o.x, o.y, s, t + i, { role: o.role, body: o.body, accent: o.color }); });
    if (this.ready) { Art.ell(ctx, 640, 580, 78 + Math.sin(t * 4) * 4, 68, '#ff9a3c'); Art.rr(ctx, 585, 540, 110, 80, 18); ctx.fillStyle = '#57435f'; ctx.fill(); Art.ell(ctx, 640, 580, 33, 33, '#7ee8ff'); Art.ell(ctx, 640, 580, 18, 18, '#263551'); Art.sparkle(ctx, 700, 530, 24, '#ffffff'); }
  },
});
