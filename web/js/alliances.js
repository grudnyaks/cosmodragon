// Союзы драконов: постоянные пары, совместные задания и повторяемый альбом.
'use strict';

const Alliances = {
  data() { return S.data.alliances; },
  available() { return Homeland.data().finale && Homeland.data().gathered.length >= 2; },
  key(a, b) { return [a, b].sort().join('+'); },
  ids(key) { return String(key).split('+'); },
  done(a, b) { return this.data().completed.includes(this.key(a, b)); },
  list() { return Homeland.data().gathered.filter(id => !!DRAGON_BY_ID[id]); },
  ability(id) {
    const d = DRAGON_BY_ID[id];
    const names = { fire: 'тёплый огонь', water: 'живая вода', wind: 'мягкий ветер', ice: 'ледяной блеск', rainbow: 'радужный свет', jungle: 'сила роста', flower: 'медовая пыльца', sand: 'золотой песок', robo: 'точный механизм', shroom: 'лесное свечение', night: 'лунная тень', sky: 'звёздный полёт', mirror: 'зеркальный луч', cvetlyandia: 'цветная искра', strannica: 'верный маршрут', zvezda: 'мыльные пузыри', nevidimiya: 'светящийся след', malyandria: 'волшебная краска', kostraniya: 'добрый ручей', mertsaniya: 'призрачное мерцание', nyam: 'дружелюбная сила' };
    return { name: names[d.planet] || 'звёздный свет', color: d.spot || d.hi, body: d.body };
  },
  mission(a, b) { const n = (a + b).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0); return n % 3; },
  title(kind) { return ['Мост двух способностей', 'Сад двух цветов', 'Дорога навстречу'][kind]; },
  finish(a, b, kind) {
    const d = this.data(), key = this.key(a, b), fresh = !d.completed.includes(key);
    if (fresh) { d.completed.push(key); stat('alliancesCompleted'); }
    d.plays++; stat('alliancesPlayed'); S.save(); Ach.check(); Sound.win(); UI.reward(4, 640, 360);
    G.burst(640, 340, { kind: 'confetti', n: 85, colors: [this.ability(a).color, this.ability(b).color, '#fff3a0'], speed: 350 });
    Voice.say((fresh ? 'Новый союз сохранён в альбоме! ' : 'Любимый союз снова справился! ') + Care.name(a) + ' и ' + Care.name(b) + ' использовали обе способности и завершили задание вместе.');
  },
};

const ALLY_CARDS = [[255, 245], [640, 245], [1025, 245], [255, 465], [640, 465], [1025, 465]];
function allyPanel(ctx, title, subtitle) {
  homeCaveBg(ctx, G.t, true); UI.text(ctx, title, 640, 43, 38, '#fff3c0', 'center', true); UI.text(ctx, subtitle, 640, 88, 21, '#d8f5ff', 'center', false);
}
function allyPair(ctx, a, b, x, y, s, t, happy) {
  Art.dragon(ctx, x - 105 * s, y, s, { kind: a, t, happy, look: 1 });
  Art.dragon(ctx, x + 105 * s, y, s, { kind: b, t: t + 0.5, happy, look: -1 });
  const ca = Alliances.ability(a).color, cb = Alliances.ability(b).color;
  ctx.save(); ctx.globalAlpha = 0.5; sfLine(ctx, [[x - 70 * s, y - 130 * s], [x, y - 185 * s], [x + 70 * s, y - 130 * s]], ca, 10 * s); sfLine(ctx, [[x - 70 * s, y - 110 * s], [x, y - 165 * s], [x + 70 * s, y - 110 * s]], cb, 7 * s); ctx.restore();
  Art.roundStar(ctx, x, y - 172 * s, 20 * s, '#fff3a0', '#6b4d85');
}

G.scenes.alliances = {
  enter() {
    this.page = 0; this.selected = []; this.pages = 1;
    if (!Alliances.available()) { Voice.say('Сначала пригласи хотя бы двух драконов в Большой зал друзей.'); G.go('homelandGathering'); return; }
    this.pages = Math.max(1, Math.ceil(Alliances.list().length / 6)); UI.homeButton(this);
    this.prev = UI.add(this, { x: 180, y: 650, w: 220, h: 60, label: 'Назад', icon: 'back', iconX: -72, fontSize: 22, color: '#8f6cf2', hidden: true, onTap: () => { this.page--; this.sync(); } });
    this.next = UI.add(this, { x: 1100, y: 650, w: 220, h: 60, label: 'Ещё', icon: 'next', iconX: 66, fontSize: 22, color: '#7ee8ff', hidden: this.pages <= 1, onTap: () => { this.page++; this.sync(); } });
    this.startBtn = UI.add(this, { x: 675, y: 650, w: 300, h: 66, label: 'Начать задание', icon: 'duo', iconX: -110, fontSize: 24, color: '#41d982', pulse: true, hidden: true, onTap: () => { if (this.selected.length === 2) G.go('allianceMission', { pair: this.selected.slice() }); } });
    UI.add(this, { x: 405, y: 650, w: 200, h: 60, label: 'Альбом', icon: 'book', iconX: -62, fontSize: 22, color: '#ff9ad5', onTap: () => G.go('allianceAlbum') });
    Voice.say('Выбери двух разных драконов, уже приглашённых в пещеру. У каждого своя способность, а задание получится только при участии обоих!');
  },
  sync() { this.prev.hidden = this.page === 0; this.next.hidden = this.page >= this.pages - 1; this.startBtn.hidden = this.selected.length !== 2; Sound.pop(1 + this.page * 0.08); },
  visible() { return Alliances.list().slice(this.page * 6, this.page * 6 + 6); },
  down(x, y) {
    const visible = this.visible();
    for (let i = 0; i < visible.length; i++) if (Math.abs(x - ALLY_CARDS[i][0]) < 175 && Math.abs(y - ALLY_CARDS[i][1]) < 88) {
      const id = visible[i], at = this.selected.indexOf(id);
      if (at >= 0) this.selected.splice(at, 1); else { if (this.selected.length >= 2) this.selected.shift(); this.selected.push(id); }
      this.startBtn.hidden = this.selected.length !== 2; Sound.pop(1 + this.selected.length * 0.12);
      if (this.selected.length === 2) { const a = Alliances.ability(this.selected[0]), b = Alliances.ability(this.selected[1]); Voice.say('Союз готов: ' + a.name + ' и ' + b.name + '! Нажми «Начать задание».'); }
      return;
    }
  },
  draw(ctx) {
    const t = G.t; allyPanel(ctx, 'Союзы драконов', 'Выбрано: ' + this.selected.length + ' / 2  •  В альбоме пар: ' + Alliances.data().completed.length + '  •  Страница ' + (this.page + 1) + '/' + this.pages);
    const visible = this.visible(); visible.forEach((id, i) => {
      const p = ALLY_CARDS[i], d = DRAGON_BY_ID[id], sel = this.selected.includes(id), ability = Alliances.ability(id);
      Art.rr(ctx, p[0] - 170, p[1] - 88 + 6, 340, 176, 26); ctx.fillStyle = 'rgba(20,12,45,0.4)'; ctx.fill(); Art.rr(ctx, p[0] - 170, p[1] - 88, 340, 176, 26); ctx.fillStyle = sel ? '#fff3c0' : 'rgba(235,250,248,0.96)'; ctx.fill(); ctx.lineWidth = sel ? 7 : 4; ctx.strokeStyle = sel ? '#ffd23f' : ability.color; ctx.stroke();
      Art.dragon(ctx, p[0] - 95, p[1] + 58, 0.28, { kind: id, t: t + i, happy: sel });
      UI.text(ctx, Care.name(id), p[0] + 48, p[1] - 37, 24, '#463451', 'center', true); UI.wrap(ctx, ability.name, p[0] + 48, p[1] + 22, 180, 18, '#6b5574', 23);
      if (sel) Art.roundStar(ctx, p[0] + 140, p[1] - 61, 15, '#ffd23f', '#5b3a8c');
    });
    if (this.selected.length === 2) UI.text(ctx, Alliances.title(Alliances.mission(this.selected[0], this.selected[1])), 640, 584, 24, '#fff3c0', 'center', true);
  },
};

G.scenes.allianceAlbum = {
  enter() {
    this.page = 0; this.pages = Math.max(1, Math.ceil(Alliances.data().completed.length / 6)); UI.homeButton(this);
    this.chooseBtn = UI.add(this, { x: 640, y: 650, w: 320, h: 64, label: 'Новый союз', icon: 'duo', iconX: -115, fontSize: 25, color: '#41d982', onTap: () => G.go('alliances') });
    this.prev = UI.add(this, { x: 190, y: 650, w: 230, h: 60, label: 'Назад', icon: 'back', iconX: -75, fontSize: 22, color: '#8f6cf2', hidden: true, onTap: () => { this.page--; this.sync(); } });
    this.next = UI.add(this, { x: 1090, y: 650, w: 230, h: 60, label: 'Ещё', icon: 'next', iconX: 72, fontSize: 22, color: '#7ee8ff', hidden: this.pages <= 1, onTap: () => { this.page++; this.sync(); } });
    Voice.say(Alliances.data().completed.length ? 'Это альбом постоянных союзов. Коснись любую сохранённую пару, чтобы снова пройти её совместное задание!' : 'Альбом пока пуст. Выбери двух драконов и выполни первое совместное задание — пара сохранится здесь навсегда.');
  },
  sync() { this.prev.hidden = this.page === 0; this.next.hidden = this.page >= this.pages - 1; },
  visible() { return Alliances.data().completed.slice(this.page * 6, this.page * 6 + 6); },
  down(x, y) {
    const visible = this.visible(); for (let i = 0; i < visible.length; i++) if (Math.abs(x - ALLY_CARDS[i][0]) < 170 && Math.abs(y - ALLY_CARDS[i][1]) < 88) { G.go('allianceMission', { pair: Alliances.ids(visible[i]) }); return; }
  },
  draw(ctx) {
    const t = G.t; allyPanel(ctx, 'Альбом союзов', 'Сохранено пар: ' + Alliances.data().completed.length + '  •  Совместных заданий: ' + Alliances.data().plays);
    const visible = this.visible(); visible.forEach((key, i) => {
      const p = ALLY_CARDS[i], ids = Alliances.ids(key); Art.rr(ctx, p[0] - 170, p[1] - 88, 340, 176, 26); ctx.fillStyle = 'rgba(255,250,230,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = Alliances.ability(ids[0]).color; ctx.stroke();
      allyPair(ctx, ids[0], ids[1], p[0], p[1] + 55, 0.24, t + i, true); UI.text(ctx, Care.name(ids[0]) + ' + ' + Care.name(ids[1]), p[0], p[1] + 65, 20, '#4a3657', 'center', true);
    });
    if (!visible.length) { Art.ell(ctx, 640, 335, 180, 140, 'rgba(255,255,255,0.12)'); Art.icon(ctx, 'duo', 640, 320, 2, t); UI.text(ctx, 'Здесь появится твоя первая дружная пара', 640, 500, 25, '#fff3c0', 'center', true); }
  },
};

G.scenes.allianceMission = {
  enter(args) {
    const pair = args && Array.isArray(args.pair) ? args.pair : [];
    if (pair.length !== 2 || pair[0] === pair[1] || !pair.every(id => Homeland.data().gathered.includes(id))) { G.go('alliances'); return; }
    this.a = pair[0]; this.b = pair[1]; this.kind = Alliances.mission(this.a, this.b); this.phase = 0; this.won = false; this.active = -1; this.path = [[], []];
    this.ca = Alliances.ability(this.a).color; this.cb = Alliances.ability(this.b).color;
    UI.homeButton(this); this.again = UI.add(this, { x: 515, y: 650, w: 260, h: 62, label: 'Ещё раз', icon: 'replay', iconX: -88, fontSize: 23, color: '#41d982', hidden: true, onTap: () => G.go('allianceMission', { pair: [this.a, this.b] }) });
    this.back = UI.add(this, { x: 825, y: 650, w: 290, h: 62, label: 'К союзам', icon: 'duo', iconX: -100, fontSize: 23, color: '#ff9ad5', hidden: true, onTap: () => G.go('alliances') });
    if (this.kind === 0) this.charge = [0, 0];
    else if (this.kind === 1) {
      this.items = [];
      for (let side = 0; side < 2; side++) for (let i = 0; i < 3; i++) this.items.push({ side, x: 445 + side * 250 + (i - 1) * 95, y: 180, sx: 445 + side * 250 + (i - 1) * 95, sy: 180, tx: side ? 1070 : 210, ty: 315 + i * 105, r: 35, done: false });
      this.drag = -1;
    } else this.routes = [[[145, 545], [260, 425], [385, 290], [525, 185]], [[1135, 545], [1020, 425], [895, 290], [755, 185]]], this.steps = [0, 0];
    Voice.say(Alliances.title(this.kind) + '. Слева — ' + Alliances.ability(this.a).name + ', справа — ' + Alliances.ability(this.b).name + '. Сначала помоги одному дракону, затем другому. Без обоих задание не завершится!');
  },
  instruction() {
    if (this.won) return 'Союз сохранён! Можно повторить задание или выбрать другую пару.';
    if (this.phase === 1) return 'Обе способности готовы! Коснись большой общей звезды в центре.';
    if (this.kind === 0) return 'Удерживай каждого дракона, пока его цветное кольцо не наполнится.';
    if (this.kind === 1) return 'Перетащи три левых огонька к левому дракону и три правых — к правому.';
    return 'Проведи по очереди две дорожки: от каждого дракона к центральной звезде.';
  },
  checkReady() { if ((this.kind === 0 && this.charge.every(v => v >= 1)) || (this.kind === 1 && this.items.every(o => o.done)) || (this.kind === 2 && this.steps.every(v => v >= 4))) { this.phase = 1; Sound.magic(); Voice.say('Обе способности встретились! Теперь коснись большой звезды между драконами.'); } },
  down(x, y) {
    if (this.won) return;
    if (this.phase === 1) { if (Math.hypot(x - 640, y - 350) < 125) { this.won = true; this.again.hidden = false; this.back.hidden = false; Alliances.finish(this.a, this.b, this.kind); } return; }
    if (this.kind === 0) {
      const side = Math.hypot(x - 300, y - 440) < 150 ? 0 : Math.hypot(x - 980, y - 440) < 150 ? 1 : -1;
      if (side >= 0 && this.charge[side] < 1) this.active = side;
    } else if (this.kind === 1) {
      for (let i = this.items.length - 1; i >= 0; i--) { const o = this.items[i]; if (!o.done && Math.hypot(x - o.x, y - o.y) < 58) { this.drag = i; return; } }
    } else { this.active = Math.hypot(x - 300, y - 450) < 280 ? 0 : Math.hypot(x - 980, y - 450) < 280 ? 1 : -1; this.move(x, y); }
  },
  move(x, y) {
    if (this.won || this.phase === 1) return;
    if (this.kind === 1 && this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 65, 1215); o.y = M.clamp(y, 135, 595); }
    else if (this.kind === 2 && this.active >= 0) {
      const side = this.active, step = this.steps[side]; if (step >= 4) return; const q = this.routes[side][step]; if (Math.hypot(x - q[0], y - q[1]) > 70) return;
      this.path[side].push(q.slice()); this.steps[side]++; Sound.pop(0.8 + this.steps[side] * 0.08); G.burst(q[0], q[1], { kind: 'dot', n: 9, colors: [side ? this.cb : this.ca, '#ffffff'] }); this.checkReady();
    }
  },
  up(x, y) {
    if (this.kind === 0) this.active = -1;
    else if (this.kind === 1 && this.drag >= 0) {
      this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
      if (Math.hypot(o.x - o.tx, o.y - o.ty) < 78) { o.x = o.tx; o.y = o.ty; o.done = true; Sound.chime(0.9 + o.side * 0.15); G.burst(o.x, o.y, { kind: 'star', n: 9, colors: [o.side ? this.cb : this.ca] }); this.checkReady(); }
      else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Каждый огонёк летит к дракону своей стороны. Попробуй ещё раз — готовые огоньки останутся!'); }
    } else this.active = -1;
  },
  update(dt) {
    if (this.won || this.phase !== 0 || this.kind !== 0 || this.active < 0) return;
    this.charge[this.active] = Math.min(1, this.charge[this.active] + dt * 1.05);
    if (this.charge[this.active] >= 1) { const side = this.active; this.active = -1; Sound.chime(side ? 1.15 : 0.9); G.burst(side ? 980 : 300, 370, { kind: 'star', n: 15, colors: [side ? this.cb : this.ca, '#ffffff'] }); }
    this.checkReady();
  },
  draw(ctx) {
    const t = G.t;
    if (!this.a || !this.b) { allyPanel(ctx, 'Союзы драконов', 'Возвращаемся к выбору пары…'); return; }
    homeCaveBg(ctx, t, this.phase === 1 || this.won);
    UI.text(ctx, Alliances.title(this.kind), 640, 43, 36, '#fff3c0', 'center', true); Art.rr(ctx, 220, 82, 840, 70, 28); ctx.fillStyle = 'rgba(25,18,55,0.78)'; ctx.fill(); UI.wrap(ctx, this.instruction(), 640, 102, 790, 20, '#ffffff', 25);
    Art.dragon(ctx, 300, 590, 0.68, { kind: this.a, t, happy: this.phase === 1 || this.won, look: 1, glow: this.kind === 0 && this.charge[0] >= 1 });
    Art.dragon(ctx, 980, 590, 0.68, { kind: this.b, t: t + 0.4, happy: this.phase === 1 || this.won, look: -1, glow: this.kind === 0 && this.charge[1] >= 1 });
    if (!this.won) { UI.text(ctx, Care.name(this.a) + ' • ' + Alliances.ability(this.a).name, 300, 635, 20, this.ca, 'center', true); UI.text(ctx, Care.name(this.b) + ' • ' + Alliances.ability(this.b).name, 980, 635, 20, this.cb, 'center', true); }
    if (this.kind === 0) [0, 1].forEach(side => { const x = side ? 980 : 300; ctx.beginPath(); ctx.arc(x, 410, 125, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.charge[side]); ctx.lineWidth = 16; ctx.strokeStyle = side ? this.cb : this.ca; ctx.stroke(); });
    else if (this.kind === 1) {
      this.items.forEach(o => { ctx.save(); ctx.setLineDash([7, 7]); Art.ell(ctx, o.tx, o.ty, 47, 40); ctx.lineWidth = 5; ctx.strokeStyle = o.side ? this.cb : this.ca; ctx.stroke(); ctx.restore(); });
      this.items.forEach((o, i) => { if (!o.done || this.drag === i) { Art.roundStar(ctx, o.x, o.y, 28, o.side ? this.cb : this.ca, '#574569'); if (this.drag === i) Art.sparkle(ctx, o.x, o.y, 40, '#ffffff'); } else Art.roundStar(ctx, o.x, o.y, 23, '#fff3a0', '#574569'); });
    } else {
      this.routes.forEach((route, side) => { sfLine(ctx, route, side ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.2)', 11, [7, 9]); sfLine(ctx, this.path[side], side ? this.cb : this.ca, 10); route.forEach((q, i) => { Art.ell(ctx, q[0], q[1], i === this.steps[side] ? 35 : 24, i === this.steps[side] ? 35 : 24, i < this.steps[side] ? '#fff3a0' : 'rgba(40,30,70,0.45)'); ctx.lineWidth = 4; ctx.strokeStyle = side ? this.cb : this.ca; ctx.stroke(); }); });
    }
    ctx.save(); ctx.globalAlpha = this.phase === 1 || this.won ? 0.7 : 0.18; Art.ell(ctx, 640, 350, 120, 120); ctx.fillStyle = Art.rg(ctx, 640, 350, 130, '#fff3a0', 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
    Art.roundStar(ctx, 640, 350, this.phase === 1 || this.won ? 70 + Math.sin(t * 4) * 5 : 45, this.phase === 1 || this.won ? '#fff3a0' : '#716a86', '#5c4777');
    if (this.won) { allyPair(ctx, this.a, this.b, 640, 445, 0.3, t, true); UI.text(ctx, 'ОБЕ СПОСОБНОСТИ — ОДИН РЕЗУЛЬТАТ!', 640, 545, 24, '#fff3c0', 'center', true); }
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); },
};
