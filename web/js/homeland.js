// Шипляндия: родная планета Шипуна, Большая семейная пещера и коллекция всех драконов.
'use strict';

const HOME_COLORS = ['#d8e88a', '#ff9ad5', '#7ee8ff', '#ffd23f', '#b07cff', '#41d982'];
const HOME_FAMILY_POINTS = [[330, 380], [535, 375], [770, 375], [965, 385]];
function homeStroke(ctx, pts, color, width, dash) {
  if (!pts || pts.length < 2) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineWidth = width || 6; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
}
function homeSnake(ctx, x, y, s, t, o) {
  o = o || {}; const body = o.body || '#6f4aa8', belly = o.belly || '#d8e88a', accent = o.accent || '#ffd23f';
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5 + (o.phase || 0)) * 3); ctx.scale(s, s); Depth.shadow(ctx, 0, 9, 135, 20, 0.2);
  const pts = [];
  for (let i = 0; i < 62; i++) { const a = i * 0.19, r = 24 + i * 1.55; pts.push([Math.cos(a) * r * 1.25, -35 + Math.sin(a) * r * 0.35 + i * 0.25]); }
  for (let i = 0; i < 10; i++) { const q = i / 9; pts.push([55 - q * 25, -75 - q * 155 + Math.sin(t * 1.8 + q * 2) * 5]); }
  for (let i = 0; i < pts.length; i++) { const p = pts[i], r = 11 + i / pts.length * 24; Art.ell(ctx, p[0], p[1], r, r * 0.82, i % 2 ? body : Art.mix(body, '#ffffff', 0.08)); if (i % 3 === 0) Art.ell(ctx, p[0], p[1] + r * 0.35, r * 0.55, r * 0.2, belly); }
  const hx = 30 + Math.sin(t * 1.8) * 3, hy = -238;
  Art.ell(ctx, hx, hy, 50, 60, body); ctx.lineWidth = 5; ctx.strokeStyle = '#322343'; ctx.stroke();
  for (const side of [-1, 1]) { Art.ell(ctx, hx + side * 20, hy - 12, 14, 17, '#fff8d8'); Art.ell(ctx, hx + side * 20 + (o.look || 0) * 3, hy - 9, 5, 9, '#2d2945'); Art.ell(ctx, hx + side * 20 - 2, hy - 15, 2, 3, '#ffffff'); }
  ctx.beginPath(); ctx.arc(hx, hy + 13, 22, 0.15, Math.PI - 0.15); ctx.lineWidth = 4; ctx.strokeStyle = '#42233f'; ctx.stroke();
  Art.ell(ctx, hx - 35, hy + 12, 11, 6, 'rgba(255,150,190,0.35)'); Art.ell(ctx, hx + 35, hy + 12, 11, 6, 'rgba(255,150,190,0.35)');
  if (o.role === 'dad') { Art.rr(ctx, hx - 42, hy + 56, 84, 15, 6); ctx.fillStyle = accent; ctx.fill(); ctx.beginPath(); ctx.moveTo(hx, hy + 68); ctx.lineTo(hx - 32, hy + 48); ctx.lineTo(hx - 32, hy + 88); ctx.closePath(); ctx.moveTo(hx, hy + 68); ctx.lineTo(hx + 32, hy + 48); ctx.lineTo(hx + 32, hy + 88); ctx.closePath(); ctx.fillStyle = accent; ctx.fill(); }
  if (o.role === 'mom') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; Art.ell(ctx, hx + 40 + Math.cos(a) * 13, hy - 48 + Math.sin(a) * 13, 10, 7, accent, a); } Art.ell(ctx, hx + 40, hy - 48, 8, 8, '#fff3a0'); }
  if (o.role === 'sister') { Art.roundStar(ctx, hx + 39, hy - 48, 17, accent, '#53365e'); Art.ell(ctx, hx - 38, hy - 45, 12, 18, '#ff9ad5', -0.5); }
  ctx.restore();
}
function homeLantern(ctx, x, y, s, t, lit, pieces) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) { ctx.save(); ctx.globalAlpha = 0.28 + Math.sin(t * 2) * 0.05; Art.ell(ctx, 0, -150, 210, 230); ctx.fillStyle = Art.rg(ctx, 0, -150, 230, '#fff3a0', 'rgba(255,220,120,0)', 0, 0); ctx.fill(); ctx.restore(); }
  ctx.lineWidth = 12; ctx.strokeStyle = '#a08aaf'; ctx.beginPath(); ctx.moveTo(-75, 0); ctx.lineTo(-45, -195); ctx.quadraticCurveTo(0, -280, 45, -195); ctx.lineTo(75, 0); ctx.stroke();
  Art.rr(ctx, -100, -20, 200, 35, 16); ctx.fillStyle = '#6b577e'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#b9a3c8'; ctx.stroke();
  Art.ell(ctx, 0, -140, 67, 84, lit ? '#fff3a0' : '#38334e'); ctx.lineWidth = 7; ctx.strokeStyle = '#b9a3c8'; ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, on = lit || (pieces || 0) > i; Art.roundStar(ctx, Math.cos(a) * 47, -140 + Math.sin(a) * 62, 17, on ? HOME_COLORS[i] : '#5b526c', '#382d4a'); }
  if (lit) Art.roundStar(ctx, 0, -140, 37 + Math.sin(t * 3) * 3, '#ffffff', '#c28b48'); else Art.ell(ctx, 0, -140, 23, 23, '#26243a');
  ctx.restore();
}
function homeCaveBg(ctx, t, warm) {
  const v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, warm ? '#3b2855' : '#17132f'); g.addColorStop(0.65, warm ? '#66506d' : '#38304f'); g.addColorStop(1, '#29233d'); ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  Depth.layer(ctx, 0.16, () => {
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(640, 590, 670 - i * 78, 650 - i * 70, 0, Math.PI, Math.PI * 2); ctx.lineWidth = 42; ctx.strokeStyle = ['#211a37', '#2c2342', '#392c4b', '#453754', '#51415f'][i]; ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const x = 30 + i * 115, h = 45 + (i * 37) % 105; ctx.beginPath(); ctx.moveTo(x, v.y0); ctx.lineTo(x + 35, v.y0 + h); ctx.lineTo(x + 70, v.y0); ctx.closePath(); ctx.fillStyle = '#282039'; ctx.fill(); }
  });
  Depth.layer(ctx, 0.34, () => {
    for (let i = 0; i < 7; i++) { const x = 100 + i * 180; Art.rr(ctx, x, 350 + (i % 2) * 45, 110, 90, 45); ctx.fillStyle = 'rgba(20,15,40,0.35)'; ctx.fill(); Art.ell(ctx, x + 55, 385 + (i % 2) * 45, 25, 16, 'rgba(126,232,255,0.12)'); }
  });
  Depth.haze(ctx, t);
  ctx.beginPath(); ctx.moveTo(v.x0 - 20, 585); for (let x = v.x0; x <= v.x1 + 60; x += 70) ctx.lineTo(x, 575 + Math.sin(x * 0.024) * 14); ctx.lineTo(v.x1 + 30, v.y1 + 20); ctx.lineTo(v.x0 - 30, v.y1 + 20); ctx.closePath(); ctx.fillStyle = warm ? '#554454' : '#3d354f'; ctx.fill();
  for (let i = 0; i < 8; i++) { const x = 70 + i * 175, c = HOME_COLORS[i % HOME_COLORS.length]; ctx.save(); ctx.globalAlpha = warm ? 0.35 : 0.16; Art.ell(ctx, x, 580, 60, 60); ctx.fillStyle = Art.rg(ctx, x, 580, 60, c, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore(); Art.crystal(ctx, x, 600, 0.38, c); }
  Depth.atmosphere(ctx, t);
}

const Homeland = {
  data() { return S.data.homeland; },
  available() { return Kostraniya.data().finale; },
  normalize() {
    const d = this.data(); d.chapter = M.clamp(Math.floor(Number(d.chapter) || 0), 0, 4);
    const ghostDone = !!(S.data.starfrontier && S.data.starfrontier.mertsaniya && S.data.starfrontier.mertsaniya.finale);
    d.gathered = Array.from(new Set((d.gathered || []).filter(id => !!DRAGON_BY_ID[id] && (id !== 'mertsai' || ghostDone))));
  },
  count() { return HOMELAND_PLANET.games.filter(g => (PS(HOMELAND_PLANET.id).games[g.scene] || 0) > 0).length; },
  finalDue() { const d = this.data(); return d.open && d.met && !d.finale && this.count() >= 7; },
  afterWin(key) {
    if (!HOMELAND_PLANET.games.some(g => g.scene === key)) return;
    const d = this.data(); if (d.finale) { Ach.check(); S.save(); return; }
    const n = this.count(), chapter = n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, from = G.scene;
    if (chapter > d.chapter) { d.chapter = chapter; d.pending = true; }
    d.stage = this.finalDue() ? 'finale' : 'play'; Ach.check(); S.save();
    G.wait(2.8, () => { if (G.scene !== from || d.finale) return; if (this.finalDue()) G.go('homelandFinale'); else if (d.pending) G.go('homelandStory', { chapter: d.chapter }); });
  },
  open() {
    const d = this.data(); if (d.open) return; d.open = true; d.stage = 'awakened';
    if (!S.data.unlocked.includes(HOMELAND_PLANET.id)) S.data.unlocked.push(HOMELAND_PLANET.id);
    stat('homelandOpen'); Ach.check(); S.save();
  },
  meet() { const d = this.data(); d.met = true; d.stage = d.finale ? 'done' : 'play'; if (d.finale) { d.friend = true; d.photo = true; d.pending = false; d.chapter = 4; } PS(HOMELAND_PLANET.id).visited = true; S.save(); },
  finish() {
    const d = this.data(); if (d.finale) return; d.finale = true; d.friend = true; d.photo = true; d.pending = false; d.stage = 'done'; d.chapter = 4;
    stat('homelandDone'); Ach.check(); S.save();
  },
  homeLine() {
    const d = this.data(), n = this.count();
    if (d.finale) return 'Мама Шелеста: Дом — не награда за хорошие поступки. Здесь всегда любят Шипуна и рады каждому другу. Заглядывай в Зал драконов!';
    if (this.finalDue()) return 'Семь частей семейной истории собраны! Коснись большого фонаря — Шипун готов рассказать всё и вернуть последний кристалл.';
    if (d.pending) return 'Семья вспомнила новую главу. Коснись большого фонаря и послушай!';
    return 'Семейных находок: ' + n + ' из 7. Играй в любые игры и зови уже спасённых драконов в Большой зал друзей!';
  },
  planet(ctx, x, y, r, t) {
    Depth.planet(ctx, x, y, r, '#a493c2', '#40345e', 'rgba(216,232,138,0.7)', t);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, Math.PI * 2); ctx.clip();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x, y + r * 0.2, r * (0.85 - i * 0.14), r * (0.5 - i * 0.07), 0, Math.PI, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = HOME_COLORS[i]; ctx.globalAlpha = 0.6; ctx.stroke(); } ctx.restore();
    Art.roundStar(ctx, x + r * 0.2, y - r * 0.2, r * 0.18, this.data().finale ? '#fff3a0' : '#756887', '#382d4a');
  },
  unlockedDragon(id) {
    const d = DRAGON_BY_ID[id]; if (!d || isTaken(id)) return false;
    if (id === 'mertsai' && !(S.data.starfrontier && S.data.starfrontier.mertsaniya && S.data.starfrontier.mertsaniya.finale)) return false;
    if (this.data().gathered.includes(id)) return true;
    if (id === 'kosmik') return Egg.hatched();
    if (id === 'tenek' && !(S.data.thief && S.data.thief.friend)) return false;
    if (STORM_STOLEN.includes(id) && !(S.data.storm && S.data.storm.friend)) return false;
    return !!(S.data.planets[d.planet] && S.data.planets[d.planet].visited);
  },
  unlockedCount() { return DRAGONS.filter(d => this.unlockedDragon(d.id)).length; },
  invite(id) {
    if (!this.unlockedDragon(id)) { Sound.boing(); Voice.say('Этот дракон ещё ждёт встречи в своей истории. Силуэт останется здесь подсказкой!'); return false; }
    const d = this.data(); if (!d.gathered.includes(id)) { d.gathered.push(id); this.normalize(); stat('dragonsGathered'); Ach.check(); S.save(); Sound.magic(); G.burst(640, 330, { kind: 'heart', n: 18, colors: HOME_COLORS, up: true, g: -30 }); Voice.say(Care.name(id) + ' прилетел в Большой зал друзей! Место и приглашение сохранены.'); return true; }
    Sound.purr(1.2, { dragon: id }); Voice.say(Care.name(id) + ' уже в пещере и рад тебя видеть!'); return true;
  },
};
Homeland.normalize();

G.scenes.homelandAwaken = {
  enter() {
    this.phase = 0; this.signals = []; this.pts = [[410, 250], [605, 175], [790, 270]]; UI.homeButton(this);
    Voice.say('Со звёздного поля пришли три знакомых шипящих сигнала. Коснись каждого — кажется, Шипун узнал свою семью!');
  },
  down(x, y) {
    if (this.phase === 0) {
      for (let i = 0; i < 3; i++) if (!this.signals.includes(i) && Math.hypot(x - this.pts[i][0], y - this.pts[i][1]) < 76) {
        this.signals.push(i); Sound.hiss(); G.burst(x, y, { kind: 'star', n: 12, colors: ['#d8e88a', '#ff9ad5'] });
        if (this.signals.length === 3) { this.phase = 1; Voice.say('Сигнал говорит: «Шипун, мы всегда ждём тебя домой». Коснись планету с большой пещерой и открой дорогу на Шипляндию!'); Sound.magic(); }
        return;
      }
    } else if (this.phase === 1 && Math.hypot(x - 1030, y - 380) < 125) {
      this.phase = 2; Homeland.open(); Sound.magic(); Voice.say('Шипляндия открыта! На ней в Большой пещере живут папа Шип, мама Шелеста и сестрёнка Змейка. Полетели домой вместе со Шипуном!');
      G.wait(1.7, () => { if (G.scene === this) G.go('map', { reveal: HOMELAND_PLANET.id }); });
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view; ctx.fillStyle = '#100d30'; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Depth.layer(ctx, 0.2, () => Art.stars(ctx, 5611, 120, t));
    UI.text(ctx, this.phase === 0 ? 'Семейные сигналы: ' + this.signals.length + ' / 3' : this.phase === 1 ? 'Коснись Шипляндии' : 'Дорога домой открыта!', 640, 55, 36, '#fff3c0', 'center', true);
    Art.serpentCoil(ctx, 205, 625, 0.62, t, { friend: true, open: true });
    this.pts.forEach((p, i) => { if (this.signals.includes(i)) Art.roundStar(ctx, p[0], p[1], 25, HOME_COLORS[i], '#382d4a'); else { for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = 0.3; Art.ell(ctx, p[0], p[1], 48 - k * 12, 48 - k * 12); ctx.lineWidth = 5; ctx.strokeStyle = HOME_COLORS[(i + k) % HOME_COLORS.length]; ctx.stroke(); ctx.restore(); } Art.sparkle(ctx, p[0], p[1], 27 + Math.sin(t * 3 + i) * 4, '#d8e88a'); } });
    Homeland.planet(ctx, 1030, 380, this.phase >= 1 ? 108 + Math.sin(t * 3) * 4 : 76, t); if (this.phase === 1) Art.sparkle(ctx, 1030, 380, 62, '#ffffff');
    Depth.atmosphere(ctx, t);
  },
};

G.scenes.homelandIntro = {
  enter() {
    this.i = 0; this.lines = [
      'Шипун: Ш-ш-ш… Это моя родная Шипляндия. В Большой пещере живут папа Шип, мама Шелеста и моя сестрёнка Змейка. Я давно не был дома.',
      'Мама Шелеста: Шипун! Наконец-то ты здесь. Не прячься за космонавтом — мы очень соскучились и рады твоим друзьям.',
      'Папа Шип: Наш семейный фонарь перестал сиять, а ходы в пещере перепутались. Семь игр помогут всё восстановить и подготовить праздник.',
      'Змейка: А в соседнем зале можно собрать всех уже спасённых драконов! Приглашения сохранятся. Иди играй — дома не ругают за ошибки!'
    ]; UI.homeButton(this); UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#d8e88a', pulse: true, onTap: () => this.next() }); Voice.say(this.lines[0]);
  },
  next() { if (this.i < this.lines.length - 1) { this.i++; Voice.say(this.lines[this.i]); } else { Homeland.meet(); G.go('homelandHome'); } },
  down(x, y) { if (y > 510 && x > 130 && x < 1140) this.next(); },
  draw(ctx) {
    const t = G.t; homeCaveBg(ctx, t, this.i > 0); homeLantern(ctx, 640, 480, 0.55, t, false, 0);
    Art.serpentCoil(ctx, 245, 610, 0.52, t, { friend: this.i > 0, open: this.i === 0 });
    homeSnake(ctx, 500, 610, 0.55, t, { role: 'dad', body: '#477b72', belly: '#d8e88a', accent: '#ffd23f' });
    homeSnake(ctx, 780, 610, 0.53, t + 1, { role: 'mom', body: '#a5588b', belly: '#ffe0ee', accent: '#ff9ad5' });
    homeSnake(ctx, 1010, 615, 0.36, t + 2, { role: 'sister', body: '#4b8db8', belly: '#d8fbff', accent: '#7ee8ff' });
    Art.rr(ctx, 120, 485, 1040, 185, 34); ctx.fillStyle = 'rgba(255,250,240,0.96)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#d8e88a'; ctx.stroke(); UI.wrap(ctx, this.lines[this.i], 640, 525, 950, 23, '#43334f', 31);
  },
};

const HOME_STORIES = {
  1: ['Первая семейная находка — старая детская кроватка Шипуна. Она всё это время стояла на своём месте, с любимой подушкой и маленьким ночником.', 'Шипун удивился: он думал, что дома его вещи давно убрали. Но семья никогда не переставала его ждать.'],
  2: ['Шипун признался: перед уходом он случайно разбил старый семейный фонарь. Одного кристалла не хватило, и он решил найти такой же блестящий в дальних мирах.', 'Так он начал собирать чужие сокровища, а потом и драконов — ему казалось, что с целым мешком блестяшек вернуться будет не так страшно.'],
  3: ['Папа Шип: Мы огорчились не из-за фонаря, а потому что ты исчез и не рассказал, что случилось. Вещи можно починить вместе, а домой не нужно приносить выкуп.', 'Змейка всё это время хранила последний кристалл у детской кроватки. Осталось собрать семью у фонаря и вернуть его свет!']
};
G.scenes.homelandStory = {
  enter(args) {
    this.ch = M.clamp((args && args.chapter) || Homeland.data().chapter, 1, 3); this.i = 0; Homeland.data().pending = false; S.save(); UI.homeButton(this);
    UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#ff9ad5', pulse: true, onTap: () => this.next() }); Voice.say(HOME_STORIES[this.ch][0]);
  },
  next() { if (this.i === 0) { this.i = 1; Voice.say(HOME_STORIES[this.ch][1]); } else G.go('homelandHome'); },
  down(x, y) { if (y > 520 && x > 120 && x < 1150) this.next(); },
  draw(ctx) {
    const t = G.t; homeCaveBg(ctx, t, true); homeLantern(ctx, 640, 470, 0.55, t, false, this.ch);
    Art.serpentCoil(ctx, 260, 610, 0.5, t, { friend: true, open: this.ch === 2 }); homeSnake(ctx, 965, 610, 0.48, t, { role: this.ch === 3 ? 'dad' : 'mom', body: this.ch === 3 ? '#477b72' : '#a5588b', accent: '#ff9ad5' });
    Art.rr(ctx, 120, 505, 1040, 165, 32); ctx.fillStyle = 'rgba(255,250,240,0.97)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff9ad5'; ctx.stroke(); UI.text(ctx, 'Глава ' + this.ch, 640, 90, 35, '#fff3c0', 'center', true); UI.wrap(ctx, HOME_STORIES[this.ch][this.i], 640, 543, 940, 23, '#43334f', 31);
  },
};

G.scenes.homelandFinale = {
  enter() {
    this.replay = Homeland.data().finale; this.phase = this.replay ? 4 : 0; this.hugs = this.replay ? 4 : 0; this.met = [false, false, false, false]; if (this.replay) this.met.fill(true);
    this.cx = 1010; this.cy = 435; this.drag = false; UI.homeButton(this); this.nextBtn = UI.add(this, { x: 1200, y: 620, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !this.replay, onTap: () => G.go('homelandHome') });
    Voice.say(this.replay ? 'Семейный фонарь сияет, а фотография остаётся в Большой пещере. Шипун дома — и его друзья всегда желанные гости!' : 'Позови всю семью к фонарю! Коснись четырёх светящихся кругов рядом со Шипуном, папой, мамой и сестрёнкой.');
  },
  down(x, y) {
    if (this.phase === 0) {
      for (let i = 0; i < 4; i++) if (!this.met[i] && Math.hypot(x - HOME_FAMILY_POINTS[i][0], y - HOME_FAMILY_POINTS[i][1]) < 92) {
        this.met[i] = true; this.hugs++; Sound.chime(0.85 + i * 0.12); G.burst(x, y, { kind: 'heart', n: 12, colors: [HOME_COLORS[i], '#ff9ad5'], up: true, g: -45 });
        if (this.hugs === 4) { this.phase = 1; Voice.say('Вся семья вместе! Шипун: «Простите, что я ушёл и молчал». Коснись его детскую кроватку слева — Змейка сохранила там последний кристалл.'); }
        return;
      }
    } else if (this.phase === 1 && Math.abs(x - 175) < 135 && Math.abs(y - 440) < 110) {
      this.phase = 2; Sound.magic(); Voice.say('Вот последний кристалл! Перенеси его из правой ниши в большой семейный фонарь в центре.');
    } else if (this.phase === 2 && Math.hypot(x - this.cx, y - this.cy) < 80) this.drag = true;
    else if (this.phase === 3 && Math.abs(x - 640) < 130 && y > 160 && y < 510) {
      this.phase = 4; Homeland.finish(); this.nextBtn.hidden = false; Sound.win(); G.burst(640, 320, { kind: 'confetti', n: 90, colors: HOME_COLORS, speed: 340 });
      Voice.say('Ура! Семейный фонарь снова сияет! Шипун понял: домой не нужно заслуживать возвращение подарками. Его любят, друзей ждут, а двери пещеры всегда открыты!');
    }
  },
  move(x, y) { if (this.drag) { this.cx = M.clamp(x, 90, 1190); this.cy = M.clamp(y, 140, 570); } },
  up(x, y) {
    if (!this.drag) return; this.move(x, y); this.drag = false;
    if (Math.hypot(this.cx - 640, this.cy - 320) < 125) { this.cx = 640; this.cy = 320; this.phase = 3; Sound.magic(); Voice.say('Последний кристалл на месте! Коснись большой фонарь и зажги семейный свет!'); }
    else { this.cx = 1010; this.cy = 435; Voice.say('Перенеси светящийся кристалл в круглый фонарь в центре. Можно попробовать ещё раз!'); }
  },
  draw(ctx) {
    const t = G.t; homeCaveBg(ctx, t, this.phase >= 3); const title = this.phase === 0 ? 'Собери семью у фонаря: ' + this.hugs + ' / 4' : this.phase === 1 ? 'Коснись детской кроватки Шипуна' : this.phase === 2 ? 'Верни последний кристалл в фонарь' : this.phase === 3 ? 'Коснись большого семейного фонаря' : 'Шипун дома!';
    UI.text(ctx, title, 640, 50, 34, '#fff3c0', 'center', true); homeLantern(ctx, 640, 500, 0.8, t, this.phase >= 4, this.phase >= 3 ? 4 : 0);
    Art.serpentCoil(ctx, 330, 620, 0.43, t, { friend: true, open: this.phase === 1 }); homeSnake(ctx, 535, 620, 0.43, t, { role: 'dad', body: '#477b72', accent: '#ffd23f' }); homeSnake(ctx, 770, 620, 0.42, t + 1, { role: 'mom', body: '#a5588b', accent: '#ff9ad5' }); homeSnake(ctx, 965, 620, 0.3, t + 2, { role: 'sister', body: '#4b8db8', accent: '#7ee8ff' });
    Art.rr(ctx, 80, 420, 190, 80, 35); ctx.fillStyle = '#9a75a5'; ctx.fill(); Art.rr(ctx, 95, 390, 100, 60, 25); ctx.fillStyle = '#ffdfee'; ctx.fill(); UI.text(ctx, 'кроватка Шипуна', 175, 535, 18, '#fff3c0', 'center', true); if (this.phase === 1) Art.sparkle(ctx, 175, 435, 50 + Math.sin(t * 3) * 5, '#ffffff');
    if (this.phase === 0) HOME_FAMILY_POINTS.forEach((p, i) => { if (this.met[i]) return; ctx.save(); ctx.setLineDash([9, 8]); Art.ell(ctx, p[0], p[1], 70 + Math.sin(t * 4 + i) * 4, 65); ctx.lineWidth = 5; ctx.strokeStyle = HOME_COLORS[i]; ctx.stroke(); ctx.restore(); UI.text(ctx, 'КОСНИСЬ', p[0], p[1] + 8, 17, '#fff3c0', 'center', true); });
    if (this.phase === 2 || this.drag) { Art.roundStar(ctx, this.cx, this.cy, 40, '#fff3a0', '#8f6cf2'); Art.sparkle(ctx, this.cx, this.cy, 52, '#ffffff'); }
    if (this.phase === 3) Art.sparkle(ctx, 640, 320, 80 + Math.sin(t * 3) * 8, '#ffffff');
    if (this.phase < 4) { Art.rr(ctx, 310, 91, 660, 52, 26); ctx.fillStyle = 'rgba(35,25,55,0.82)'; ctx.fill(); UI.text(ctx, this.phase === 0 ? 'Четыре светящихся круга — четыре члена семьи' : this.phase === 1 ? 'Маленькая кроватка находится слева' : this.phase === 2 ? 'Перетащи кристалл справа в центр' : 'Большой фонарь уже светится в центре', 640, 125, 22, '#ffffff', 'center', false); }
  },
};

G.scenes.homelandHome = {
  enter() {
    S.data.planet = HOMELAND_PLANET.id; PS().visited = true; S.save(); Sound.preload(); this.bc = { light: 0 }; this.busy = false; this.taps = 0;
    const games = HOMELAND_PLANET.games, step = 100, x0 = 640 - (games.length - 1) * step / 2;
    this.gameBtns = games.map((game, i) => UI.add(this, { x: x0 + i * step, y: 674, r: 40, icon: game.icon, color: game.color, bob: true, iconScale: 1.05, onTap: () => { Voice.stop(); G.go(game.scene); } }));
    const tx = i => G.view.x0 + 52 + i * 78;
    UI.add(this, { x: tx(0), y: 56, r: 33, icon: S.data.music ? 'music' : 'musicOff', color: '#38d6c3', onTap() { Sound.setMusic(!S.data.music); this.icon = S.data.music ? 'music' : 'musicOff'; } });
    this.mapBtn = UI.add(this, { x: tx(1), y: 56, r: 33, icon: 'galaxy', color: '#8f6cf2', onTap: () => { Voice.stop(); G.go('map'); } });
    UI.add(this, { x: tx(2), y: 56, r: 33, icon: 'book', color: '#ff9a3c', onTap: () => { Voice.stop(); G.go('homelandIntro'); } });
    UI.add(this, { x: tx(3), y: 56, r: 33, icon: 'trophy', color: '#ff7eb6', onTap: () => { Voice.stop(); G.go('ach'); } });
    UI.add(this, { x: tx(4), y: 56, r: 33, icon: 'memory', color: '#7ee8ff', pulse: true, onTap: () => { Voice.stop(); G.go('adventures'); } });
    this.updBtn = UI.add(this, { x: tx(5), y: 56, r: 33, icon: 'update', color: '#41d982', pulse: true, hidden: !G.updateReady, onTap: () => { if (window.Android && Android.reload) Android.reload(); else location.reload(); } });
    this.beaconBtn = UI.add(this, { x: 590, y: 172, w: 410, h: 78, label: 'Зажечь маяк!', icon: 'star', iconX: -155, fontSize: 29, color: '#ffb23a', pulse: true, hidden: true, onTap: () => this.lightBeacon() });
    this.finaleBtn = UI.add(this, { x: 590, y: 172, w: 410, h: 78, label: 'Семейный праздник', icon: 'glow', iconX: -160, fontSize: 27, color: '#ff9ad5', pulse: true, hidden: true, onTap: () => G.go('homelandFinale') });
    this.gatherBtn = UI.add(this, { x: 1040, y: 172, w: 350, h: 78, label: 'Зал друзей', icon: 'duo', iconX: -130, fontSize: 28, color: '#7ee8ff', pulse: true, onTap: () => G.go('homelandGathering') });
    this.allianceBtn = UI.add(this, { x: 1040, y: 272, w: 350, h: 64, label: 'Союзы драконов', icon: 'duo', iconX: -130, fontSize: 25, color: '#ffd23f', pulse: true, hidden: !Alliances.available(), onTap: () => G.go('alliances') });
    setTimeout(() => { if (G.scene !== this || this.busy) return; if (Homeland.finalDue()) G.go('homelandFinale'); else if (Homeland.data().pending) G.go('homelandStory', { chapter: Homeland.data().chapter }); else this.hello(); }, 850);
  },
  hello() {
    if (G.scene !== this || this.busy) return; const d = Homeland.data(), ps = PS();
    if (d.finale && !ps.beacon) { const left = Math.max(0, BEACON_GOAL - (ps.earned || 0)); Voice.say(left ? 'Семейный фонарь сияет! Собери ещё ' + left + ' семейных блестяшек для местного маяка. А в Зале друзей можно собирать драконов!' : 'Все блестяшки собраны! Нажми большую кнопку и зажги семейный маяк!'); return; }
    Voice.say(Homeland.homeLine());
  },
  down(x, y) {
    if (this.busy) return;
    if (Math.abs(x - 640) < 120 && y > 270 && y < 560) { Sound.chime(1.15); if (Homeland.data().pending) return G.go('homelandStory', { chapter: Homeland.data().chapter }); if (Homeland.finalDue() || Homeland.data().finale) return G.go('homelandFinale'); return Voice.say('Большой семейный фонарь пока ждёт последний кристалл. Семь игр помогут всё подготовить!'); }
    if (Math.abs(x - 215) < 60 && y > 300 && y < 540) return this.tapBeacon();
    if (Math.abs(x - 340) < 110 && y > 340 && y < 630) { this.taps++; Sound.hiss(); Voice.say(this.taps % 2 ? 'Шипун: Дома меня всегда ждали. Теперь я могу приводить сюда друзей!' : 'Шипун: Больше я не буду прятать свои ошибки. Вместе всё можно починить!'); return; }
    if (Math.abs(x - 935) < 190 && y > 365 && y < 625) { Sound.chime(1.1); Voice.say('Мама Шелеста, папа Шип и Змейка: Мы рады тебе! В нашей пещере хватит места для всех драконов!'); }
  },
  tapBeacon() {
    const ps = PS(), left = Math.max(0, BEACON_GOAL - (ps.earned || 0)); Sound.chime(ps.beacon ? 1.2 : 0.7);
    if (!Homeland.data().finale) return Voice.say('Сначала верни последний кристалл и заверши семейную историю. После финала собери ' + BEACON_GOAL + ' блестяшек для маяка!');
    if (ps.beacon) return Voice.say('Семейный маяк сияет! По нему друзья всегда найдут дорогу в Большую пещеру.'); if (!left) return this.lightBeacon(); Voice.say('Для маяка нужно ещё ' + left + ' семейных блестяшек. Выбирай любимые игры!');
  },
  lightBeacon() {
    const ps = PS(); if (ps.beacon || this.busy || !Homeland.data().finale || (ps.earned || 0) < BEACON_GOAL) return;
    ps.beacon = true; this.bc.light = 0; stat('beacons'); S.save(); this.busy = true; Sound.magic(); G.tween(this.bc, { light: 1 }, 2, G.ease.inOutQuad, () => { this.busy = false; });
    for (let i = 0; i < 7; i++) setTimeout(() => { G.burst(M.rnd(220, 1080), M.rnd(100, 390), { kind: 'star', n: 24, colors: HOME_COLORS, speed: 300, g: -30 }); Sound.chime(M.rnd(0.8, 1.4)); }, i * 320); Voice.say(HOMELAND_PLANET.beaconText);
  },
  update() {
    this.updBtn.hidden = !G.updateReady; const ps = PS(); this.beaconBtn.hidden = !(!ps.beacon && Homeland.data().finale && (ps.earned || 0) >= BEACON_GOAL && !this.busy);
    this.finaleBtn.hidden = !(Homeland.data().finale && this.beaconBtn.hidden && !this.busy); this.gatherBtn.label = 'Драконы: ' + Homeland.data().gathered.length + ' / ' + DRAGONS.length;
    this.allianceBtn.hidden = !Alliances.available();
    this.mapBtn.pulse = Kostraniya.available() && !Kostraniya.data().open;
  },
  draw(ctx) {
    const t = G.t, d = Homeland.data(); homeCaveBg(ctx, t, d.finale); Art.beacon(ctx, 215, 525, 0.68, PS().beacon, t, HOMELAND_PLANET.beacon);
    const value = d.finale ? (PS().earned || 0) : Homeland.count(), goal = d.finale ? BEACON_GOAL : 7; if (!PS().beacon) UI.text(ctx, Math.min(goal, value) + '/' + goal, 215, 545, 19, '#ffe9a8', 'center', true);
    homeLantern(ctx, 640, 555, 0.62, t, d.finale, Math.min(3, Homeland.count() / 2)); Art.serpentCoil(ctx, 340, 625, 0.43, t, { friend: true });
    homeSnake(ctx, 865, 620, 0.42, t, { role: 'dad', body: '#477b72', accent: '#ffd23f' }); homeSnake(ctx, 1040, 620, 0.4, t + 1, { role: 'mom', body: '#a5588b', accent: '#ff9ad5' }); homeSnake(ctx, 1160, 625, 0.27, t + 2, { role: 'sister', body: '#4b8db8', accent: '#7ee8ff' });
    d.gathered.slice(0, 4).forEach((id, i) => Art.dragon(ctx, 450 + i * 115, 395 + (i % 2) * 20, 0.22, { kind: id, t: t + i, happy: true }));
    if (d.photo) { Art.rr(ctx, 95, 225, 150, 105, 16); ctx.fillStyle = '#fff3d8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff9ad5'; ctx.stroke(); Art.roundStar(ctx, 170, 275, 29, '#ffd23f', '#6a4678'); UI.text(ctx, 'СЕМЬЯ', 170, 315, 16, '#6a4678', 'center', true); }
    if (this.bc.light > 0 && this.bc.light < 1) { ctx.save(); ctx.globalAlpha = Math.sin(this.bc.light * Math.PI) * 0.5; ctx.fillStyle = '#fffbd8'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore(); }
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); },
};

G.scenes.homelandGathering = {
  enter() {
    this.page = 0; this.pages = Math.ceil(DRAGONS.length / 6); UI.add(this, { x: G.view.x0 + 70, y: 70, r: 46, icon: 'home', color: '#ff9ad5', place: b => { b.x = G.view.x0 + 70; }, onTap: () => G.go('homelandHome') });
    UI.add(this, { x: G.view.x1 - 70, y: 70, r: 46, icon: 'duo', color: '#ffd23f', place: b => { b.x = G.view.x1 - 70; }, onTap: () => { if (Alliances.available()) G.go('alliances'); else { Sound.boing(); Voice.say('Для союза нужно пригласить хотя бы двух драконов. Коснись их открытые карточки!'); } } });
    this.prevBtn = UI.add(this, { x: 230, y: 650, w: 250, h: 62, label: 'Назад', icon: 'back', iconX: -88, fontSize: 23, color: '#8f6cf2', hidden: true, onTap: () => { this.page = Math.max(0, this.page - 1); this.sync(); } });
    this.nextBtn = UI.add(this, { x: 1050, y: 650, w: 250, h: 62, label: 'Ещё драконы', icon: 'next', iconX: 88, fontSize: 22, color: '#7ee8ff', hidden: this.pages <= 1, onTap: () => { this.page = Math.min(this.pages - 1, this.page + 1); this.sync(); } });
    Voice.say('Это Большой зал друзей. Коснись карточку уже спасённого дракона, чтобы позвать его в пещеру. Все приглашения сохранятся! Силуэты подскажут, кого ещё предстоит встретить.');
  },
  sync() { this.prevBtn.hidden = this.page === 0; this.nextBtn.hidden = this.page >= this.pages - 1; Sound.pop(1 + this.page * 0.08); },
  visible() { return DRAGONS.slice(this.page * 6, this.page * 6 + 6); },
  down(x, y) {
    const visible = this.visible(), pts = [[310, 270], [640, 270], [970, 270], [310, 505], [640, 505], [970, 505]];
    for (let i = 0; i < visible.length; i++) if (Math.abs(x - pts[i][0]) < 145 && Math.abs(y - pts[i][1]) < 100) { Homeland.invite(visible[i].id); return; }
  },
  draw(ctx) {
    const t = G.t; homeCaveBg(ctx, t, true); UI.text(ctx, 'Большой зал друзей', 640, 48, 38, '#fff3c0', 'center', true);
    UI.text(ctx, 'Приглашено: ' + Homeland.data().gathered.length + ' / ' + DRAGONS.length + '  •  Страница ' + (this.page + 1) + ' / ' + this.pages, 640, 94, 22, '#d8f5ff', 'center', false);
    const visible = this.visible(), pts = [[310, 270], [640, 270], [970, 270], [310, 505], [640, 505], [970, 505]];
    visible.forEach((d, i) => {
      const p = pts[i], unlocked = Homeland.unlockedDragon(d.id), invited = Homeland.data().gathered.includes(d.id);
      Art.rr(ctx, p[0] - 145, p[1] - 98 + 7, 290, 196, 26); ctx.fillStyle = 'rgba(20,12,45,0.4)'; ctx.fill(); Art.rr(ctx, p[0] - 145, p[1] - 98, 290, 196, 26); ctx.fillStyle = invited ? 'rgba(255,246,210,0.97)' : unlocked ? 'rgba(225,250,248,0.95)' : 'rgba(85,72,110,0.92)'; ctx.fill(); ctx.lineWidth = invited ? 6 : 4; ctx.strokeStyle = invited ? '#ffd23f' : unlocked ? '#7ee8ff' : '#6d5e83'; ctx.stroke();
      ctx.save(); if (!unlocked) ctx.globalAlpha = 0.2; Art.dragon(ctx, p[0] - 75, p[1] + 58, 0.31, { kind: d.id, t: t + i, happy: invited }); ctx.restore();
      if (!unlocked) Art.icon(ctx, 'lock', p[0] - 75, p[1] - 8, 0.8, t);
      UI.wrap(ctx, unlocked ? Care.name(d.id) : 'Ещё не найден', p[0] + 48, p[1] - 45, 150, 23, unlocked ? '#453453' : '#e1d7ee', 27);
      UI.wrap(ctx, invited ? 'В Большой пещере' : unlocked ? 'Коснись — позвать!' : 'Продолжай приключения', p[0] + 48, p[1] + 43, 150, 17, unlocked ? '#6a5370' : '#e1d7ee', 22);
      if (invited) Art.roundStar(ctx, p[0] + 118, p[1] - 72, 14, '#ffd23f', '#5b3a8c');
    });
  },
};
