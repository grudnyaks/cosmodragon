// Книга приключений и сохраняемая творческая песочница Лучика.
'use strict';

const ADV_STORIES = [
  {
    id: 'intro', title: 'Начало пути', color: '#ff9a3c', icon: 'route',
    open: () => true, done: () => !!S.data.introSeen,
    status: () => S.data.introSeen ? 'Можно посмотреть ещё раз' : 'Самое первое приключение',
    hint: 'Здесь начинается знакомство с космонавтом и драконами.'
  },
  {
    id: 'mirror', title: 'Зазеркалье', color: '#7ee8ff', dragon: 'zerkalik',
    open: () => Mirror.available() || Mirror.data().open, done: () => Mirror.data().finale,
    count: () => Mirror.count(), planet: () => SECRET_PLANET,
    hint: 'Секрет появится после вылупления Космика.'
  },
  {
    id: 'cvetlyandia', title: 'Цветляндия', color: '#ff7eb6', dragon: 'yagodka',
    open: () => Storm.available() || Storm.data().open, done: () => Storm.data().finale,
    count: () => Storm.count(), planet: () => STORM_PLANET,
    hint: 'Бледный луч появится после финала Зазеркалья.'
  },
  {
    id: 'strannica', title: 'Странница', color: '#b07cff', dragon: 'rul',
    open: () => Wanderer.available() || Wanderer.data().open, done: () => Wanderer.data().finale,
    count: () => Wanderer.count(), planet: () => WANDERER_PLANET,
    hint: 'Сигнал планеты-корабля появится после спасения Цветляндии.'
  },
  {
    id: 'zvezda', title: 'Сердце горячей звезды', color: '#ffd23f', dragon: 'luchik',
    open: () => Stellar.available() || Stellar.data().open, done: () => Stellar.data().finale,
    count: () => Stellar.count(), planet: () => STELLAR_PLANET,
    hint: 'Слабый сигнал звезды появится после финала Странницы.'
  },
  {
    id: 'nevidimiya', title: 'Невидимия', color: '#b8fff0', dragon: 'nahodka',
    open: () => Invisible.available() || Invisible.data().open, done: () => Invisible.data().finale,
    count: () => Invisible.count(), planet: () => INVISIBLE_PLANET,
    hint: 'Лишняя тень появится после спасения Горячей звезды.'
  },
  {
    id: 'malyandria', title: 'Маляндрия', color: '#ff8fc8', dragon: 'mazok',
    open: () => Malyandria.available() || Malyandria.data().open, done: () => Malyandria.data().finale,
    count: () => Malyandria.count(), planet: () => MALYANDRIA_PLANET,
    hint: 'Неизвестный альбомный лист появится после финала Невидимии.'
  },
  {
    id: 'perliya', title: 'Жемчужина Перлии', color: '#7ee8ff', icon: 'glow',
    open: () => Mermaid.available() || Mermaid.data().open, done: () => Mermaid.data().finale,
    count: () => Mermaid.count(), planet: () => MERMAID_PLANET,
    hint: 'Три пузырька с просьбой о помощи появятся после финала Маляндрии.'
  },
  {
    id: 'kostraniya', title: 'Тёплый дождь Кострании', color: '#ff9a3c', dragon: 'plesk',
    open: () => Kostraniya.available() || Kostraniya.data().open, done: () => Kostraniya.data().finale,
    count: () => Kostraniya.count(), planet: () => KOSTRANIYA_PLANET,
    hint: 'Дым над костровыми полянами появится после спасения Перлии.'
  },
  {
    id: 'shipunland', title: 'Дорога домой', color: '#d8e88a', icon: 'snake',
    open: () => Homeland.available() || Homeland.data().open, done: () => Homeland.data().finale,
    count: () => Homeland.count(), planet: () => HOMELAND_PLANET,
    hint: 'Три семейных сигнала прозвучат после финала Кострании.'
  },
  {
    id: 'topotuniya', title: 'Бережная сила Громика', color: '#ffd23f', frontier: 'bull',
    open: () => Starfrontier.available() || Starfrontier.data().open, done: () => Starfrontier.data('topotuniya').finale,
    count: () => Starfrontier.count('topotuniya'), planet: () => BULL_PLANET,
    hint: 'Три новых сигнала появятся после возвращения Шипуна домой.'
  },
  {
    id: 'lentosvetiya', title: 'Суперсила кота Ленты', color: '#7ee8ff', frontier: 'cat',
    open: () => Starfrontier.available() || Starfrontier.data().open, done: () => Starfrontier.data('lentosvetiya').finale,
    count: () => Starfrontier.count('lentosvetiya'), planet: () => CAT_PLANET,
    hint: 'Три новых сигнала появятся после возвращения Шипуна домой.'
  },
  {
    id: 'mertsaniya', title: 'Призрачный рассвет', color: '#b8fff0', dragon: 'mertsai',
    open: () => Starfrontier.available() || Starfrontier.data().open, done: () => Starfrontier.data('mertsaniya').finale,
    count: () => Starfrontier.count('mertsaniya'), planet: () => GHOST_PLANET,
    hint: 'Три новых сигнала появятся после возвращения Шипуна домой.'
  },
  {
    id: 'chasoviya', title: 'Свой темп черепахи Темпы', color: '#ffd23f', frontier: 'turtle',
    open: () => Starfrontier.beyondAvailable() || Starfrontier.data().beyondOpen, done: () => Starfrontier.data('chasoviya').finale,
    count: () => Starfrontier.count('chasoviya'), planet: () => TURTLE_PLANET,
    hint: 'Три дальних ответа появятся после финалов Топотунии, Лентосветии и Мерцании.'
  },
  {
    id: 'puhoviya', title: 'Мягкая сила барашка Пуха', color: '#ff9ad5', frontier: 'sheep',
    open: () => Starfrontier.beyondAvailable() || Starfrontier.data().beyondOpen, done: () => Starfrontier.data('puhoviya').finale,
    count: () => Starfrontier.count('puhoviya'), planet: () => SHEEP_PLANET,
    hint: 'Три дальних ответа появятся после финалов Топотунии, Лентосветии и Мерцании.'
  },
  {
    id: 'ehoniya', title: 'Смелый голос Эхи', color: '#b8fff0', frontier: 'bat',
    open: () => Starfrontier.beyondAvailable() || Starfrontier.data().beyondOpen, done: () => Starfrontier.data('ehoniya').finale,
    count: () => Starfrontier.count('ehoniya'), planet: () => BAT_PLANET,
    hint: 'Три дальних ответа появятся после финалов Топотунии, Лентосветии и Мерцании.'
  },
  {
    id: 'constellation', title: 'Созвездие друзей', color: '#fff3a0', icon: 'constellation',
    open: () => Constellation.available(), done: () => Constellation.data().completed,
    status: () => Constellation.data().completed ? Constellation.data().name + ' сияет на карте' : 'Шесть друзей ждут общий праздник',
    hint: 'Общий огонь появится после финалов всех шести миров Звёздного рубежа.'
  },
];

const Adventures = {
  data(id) {
    if (id === 'constellation') return Constellation.data();
    if (STARFRONTIER_BY_ID[id]) return Starfrontier.data(id);
    return id === 'mirror' ? Mirror.data() : id === 'cvetlyandia' ? Storm.data() : id === 'strannica' ? Wanderer.data() : id === 'nevidimiya' ? Invisible.data() : id === 'malyandria' ? Malyandria.data() : id === 'perliya' ? Mermaid.data() : id === 'kostraniya' ? Kostraniya.data() : id === 'shipunland' ? Homeland.data() : Stellar.data();
  },
  status(s) {
    if (s.id === 'intro') return s.status();
    if (s.id === 'constellation') return s.open() ? s.status() : 'Пока спрятано';
    if (!s.open()) return 'Пока спрятано';
    const d = this.data(s.id), ps = PS(s.id);
    if (s.done()) return ps.beacon ? 'История завершена' : 'Маяк: ' + Math.min(BEACON_GOAL, ps.earned || 0) + ' / ' + BEACON_GOAL;
    if (s.frontier && Starfrontier.finalDue(s.id)) return 'Финал готов — коснись карточки!';
    if (!d.open) return 'Новая история открыта!';
    if (s.id === 'zvezda' && !d.launched) return 'Детали ракеты: ' + d.parts + ' / 20';
    return 'Сюжетные игры: ' + s.count() + ' / 7';
  },
  visit(s) {
    if (!s.open()) { Sound.boing(); Voice.say(s.hint); return; }
    Voice.stop();
    if (s.id === 'intro') { G.go('intro'); return; }
    if (s.id === 'constellation') { G.go(Constellation.data().seen ? 'friendsConstellation' : 'constellationAwaken'); return; }
    const d = this.data(s.id);
    if (!d.open) {
      G.go(STARFRONTIER_BY_ID[s.id] ? (STARFRONTIER_BY_ID[s.id].wave === 2 ? 'starfrontierBeyondAwaken' : 'starfrontierAwaken') : s.id === 'mirror' ? 'mirrorAwaken' : s.id === 'cvetlyandia' ? 'stormAwaken' : s.id === 'strannica' ? 'wandererAwaken' : s.id === 'nevidimiya' ? 'invisibleAwaken' : s.id === 'malyandria' ? 'malyandriaAwaken' : s.id === 'perliya' ? 'mermaidAwaken' : s.id === 'kostraniya' ? 'kostraniyaAwaken' : s.id === 'shipunland' ? 'homelandAwaken' : 'stellarAwaken');
      return;
    }
    if (s.id === 'zvezda' && !d.launched) { G.go('stellarWorkshop'); return; }
    S.data.planet = s.id; S.save();
    const p = s.planet(), first = !PS(s.id).visited;
    if (p.frontier && Starfrontier.finalDue(s.id)) { G.go(Starfrontier.finaleScene(s.id)); return; }
    if (p.secret && first) G.go('mirrorStory', { chapter: 0 });
    else if (p.storm && first) G.go('stormIntro');
    else if (p.wanderer && first) G.go('wandererIntro');
    else if (p.stellar && first) G.go('stellarIntro');
    else if (p.invisible && first) G.go('invisibleIntro');
    else if (p.malyandria && first) G.go('malyandriaIntro');
    else if (p.mermaid && first) G.go('mermaidIntro');
    else if (p.kostraniya && first) G.go('kostraniyaIntro');
    else if (p.homeland && first) G.go('homelandIntro');
    else if (p.frontier && first) G.go(Starfrontier.introScene(s.id));
    else G.go('home', { planet: s.id });
  },
  cards: [[250, 225], [640, 225], [1030, 225], [250, 475], [640, 475], [1030, 475]],
  page: 0,
  pageCount() { return Math.ceil(ADV_STORIES.length / 6); },
  visible() { return ADV_STORIES.slice(this.page * 6, this.page * 6 + 6); },
  card(i, count) { return count === 1 ? [640, 350] : count === 2 ? [[445, 350], [835, 350]][i] : this.cards[i]; },
};

G.scenes.adventures = {
  enter() {
    Adventures.page = 0; UI.homeButton(this);
    UI.add(this, { x: G.view.x1 - 70, y: 70, r: 46, icon: 'galaxy', color: '#8f6cf2', place: b => { b.x = G.view.x1 - 70; }, onTap: () => G.go('map') });
    this.nextPage = UI.add(this, { x: 1090, y: 640, w: 250, h: 58, label: 'Ещё истории', icon: 'next', iconX: 88, fontSize: 23, color: '#ff7eb6', hidden: Adventures.pageCount() <= 1, onTap: () => { Adventures.page = Math.min(Adventures.pageCount() - 1, Adventures.page + 1); this.syncPages(); Sound.pop(1.1); } });
    this.prevPage = UI.add(this, { x: 190, y: 640, w: 250, h: 58, label: 'Назад', icon: 'back', iconX: -88, fontSize: 23, color: '#8f6cf2', hidden: true, onTap: () => { Adventures.page = Math.max(0, Adventures.page - 1); this.syncPages(); Sound.pop(1); } });
    Voice.say('Это книга приключений. Здесь живут все открытые истории. Выбери карточку, чтобы продолжить или вспомнить любимую сказку!');
  },
  syncPages() { this.nextPage.hidden = Adventures.page >= Adventures.pageCount() - 1; this.prevPage.hidden = Adventures.page <= 0; },
  down(x, y) {
    const visible = Adventures.visible();
    for (let i = 0; i < visible.length; i++) {
      const c = Adventures.card(i, visible.length);
      if (Math.abs(x - c[0]) < 175 && Math.abs(y - c[1]) < 94) { Adventures.visit(visible[i]); return; }
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view;
    const bg = ctx.createLinearGradient(0, v.y0, 0, v.y1); bg.addColorStop(0, '#10092e'); bg.addColorStop(1, '#45245f');
    ctx.fillStyle = bg; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 712, 160, t);
    UI.text(ctx, 'Книга приключений', 640, 48, 40, '#fff3c0', 'center', true);
    const beacons = PLANETS.filter(p => PS(p.id).beacon).length;
    UI.text(ctx, 'Обычные маяки: ' + beacons + ' / 12  •  Истории: ' + ADV_STORIES.slice(1).filter(s => s.done()).length + ' / ' + (ADV_STORIES.length - 1), 640, 99, 23, '#d8f5ff', 'center', false);
    const visible = Adventures.visible();
    for (let i = 0; i < visible.length; i++) {
      const s = visible[i], c = Adventures.card(i, visible.length), open = s.open(), done = s.done();
      ctx.save(); ctx.globalAlpha = open ? 1 : 0.58;
      Art.rr(ctx, c[0] - 175, c[1] - 94 + 7, 350, 188, 30); ctx.fillStyle = 'rgba(15,8,40,0.45)'; ctx.fill();
      Art.rr(ctx, c[0] - 175, c[1] - 94, 350, 188, 30); ctx.fillStyle = open ? 'rgba(255,252,238,0.96)' : 'rgba(95,79,130,0.92)'; ctx.fill();
      ctx.lineWidth = done ? 7 : 5; ctx.strokeStyle = open ? s.color : '#796b9d'; ctx.stroke();
      Art.ell(ctx, c[0] - 116, c[1], 47, 47, open ? s.color : '#655879');
      if (s.dragon && open) Art.dragon(ctx, c[0] - 116, c[1] + 52, 0.27, { kind: s.dragon, t, happy: done });
      else if (s.frontier && open) Starfrontier.drawCharacter(ctx, s.id, c[0] - 116, c[1] + 55, s.frontier === 'cat' ? 0.22 : 0.3, t, { happy: done, solid: true });
      else if (s.id === 'constellation' && open) Constellation.draw(ctx, c[0] - 116, c[1], 0.19, t, Constellation.data(), false);
      else Art.icon(ctx, open ? (s.icon || 'galaxy') : 'lock', c[0] - 116, c[1], 0.9, t);
      UI.wrap(ctx, s.title, c[0] + 43, c[1] - 39, 225, 24, open ? '#422552' : '#e2d9f2', 28);
      UI.wrap(ctx, Adventures.status(s), c[0] + 43, c[1] + 43, 220, 18, open ? '#6a4678' : '#e2d9f2', 24);
      if (done) Art.roundStar(ctx, c[0] + 145, c[1] - 65, 17, '#ffd23f', '#5b3a8c');
      else if (open && s.id !== 'intro') Art.sparkle(ctx, c[0] + 145, c[1] - 65, 12, s.color, 0.9);
      ctx.restore();
    }
    UI.text(ctx, 'Выбери историю • Пройденные сказки остаются навсегда', 640, 610, 21, '#fff3c0', 'center', false);
  },
};

const Garden = {
  data() { return S.data.garden; },
  colors: ['#ff7eb6', '#7ee8ff', '#ffd23f', '#b07cff', '#ff9a70', '#b8fff0'],
  add(kind, x, y) {
    const d = this.data(), star = kind === 'star', list = star ? d.stars : d.flowers, max = star ? 40 : 60;
    if (list.length >= max) { G.toast(star ? 'Небо полное! Ластиком можно убрать лишние звёзды.' : 'Сад полный! Ластиком можно убрать лишние цветы.', 'glow'); return false; }
    const n = d.created;
    list.push({
      x: M.clamp(x, 110, 1170), y: M.clamp(y, star ? 125 : 385, star ? 360 : 585),
      color: star ? ['#fff3a0', '#7ee8ff', '#ffb5dc'][n % 3] : this.colors[n % this.colors.length],
      size: 0.82 + (n % 5) * 0.09, phase: n * 0.73,
    });
    d.created++; stat('gardenCreated');
    if (star) { Sound.chime(0.9 + list.length % 7 * 0.06); G.burst(x, y, { kind: 'star', n: 7, colors: ['#fff3a0', '#7ee8ff'], speed: 90 }); }
    else { Sound.pop(0.9 + list.length % 5 * 0.05); G.burst(x, y, { kind: 'heart', n: 4, colors: [this.colors[n % this.colors.length]], up: true, g: -30 }); }
    return true;
  },
  erase(x, y) {
    const d = this.data();
    let best = null;
    for (const kind of ['flowers', 'stars']) for (let i = 0; i < d[kind].length; i++) {
      const o = d[kind][i], dist = Math.hypot(x - o.x, y - o.y);
      if (dist < 48 && (!best || dist < best.dist)) best = { kind, i, dist };
    }
    if (!best) return false;
    const o = d[best.kind][best.i]; d[best.kind].splice(best.i, 1); Sound.pop(0.65);
    G.burst(o.x, o.y, { kind: 'dot', n: 8, colors: [o.color, '#ffffff'], speed: 100 });
    return true;
  },
};

function gardenFlower(ctx, f, t) {
  const sway = Math.sin(t * 1.8 + f.phase) * 0.07;
  ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.size, f.size); ctx.rotate(sway);
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(-5, -8, 0, -35); ctx.lineWidth = 6; ctx.strokeStyle = '#41d982'; ctx.stroke();
  Art.ell(ctx, -12, 2, 13, 7, '#63e99a', -0.45); Art.ell(ctx, 12, -8, 13, 7, '#63e99a', 0.45);
  ctx.save(); ctx.globalAlpha = 0.22; Art.ell(ctx, 0, -38, 42, 42); ctx.fillStyle = Art.rg(ctx, 0, -38, 42, f.color, 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; Art.ell(ctx, Math.cos(a) * 17, -38 + Math.sin(a) * 17, 13, 9, f.color, a); }
  Art.ell(ctx, 0, -38, 10, 10, '#fff3a0'); Art.sparkle(ctx, 7, -47, 6, '#ffffff', 0.8);
  ctx.restore();
}

G.scenes.lightGarden = {
  enter() {
    this.tool = 'flower'; this.last = null; this.dirty = false; this.bubbles = []; this.tools = [];
    if (!Stellar.data().finale) { G.go('home'); return; }
    UI.add(this, { x: G.view.x0 + 70, y: 70, r: 46, icon: 'home', color: '#ff7eb6', place: b => { b.x = G.view.x0 + 70; }, onTap: () => { S.save(); G.go('home', { planet: STELLAR_PLANET.id }); } });
    UI.add(this, { x: G.view.x1 - 70, y: 70, r: 46, icon: 'memory', color: '#ff7eb6', place: b => { b.x = G.view.x1 - 70; }, onTap: () => { S.save(); G.go('adventures'); } });
    const defs = [
      ['flower', 'Цветы', 330, '#ff7eb6'], ['star', 'Звёзды', 540, '#8f6cf2'],
      ['bubble', 'Пузыри', 750, '#38d6c3'], ['erase', 'Ластик', 960, '#ff9a3c'],
    ];
    this.tools = defs.map(d => UI.add(this, { x: d[2], y: 665, w: 180, h: 64, label: d[1], fontSize: 24, color: d[3], onTap: () => { this.tool = d[0]; this.last = null; Voice.say(d[0] === 'flower' ? 'Касайся земли и веди пальцем, чтобы выращивать светящиеся цветы.' : d[0] === 'star' ? 'Касайся неба и создавай свои созвездия.' : d[0] === 'bubble' ? 'Проведи пальцем по саду и запускай радужные пузыри!' : 'Коснись цветка или звезды, чтобы убрать только его.'); } }));
    Voice.say('Добро пожаловать в твой световой сад! Выращивай цветы на земле, создавай созвездия в небе и запускай пузыри. Здесь не бывает ошибок!');
  },
  addAt(x, y) {
    if (this.last && Math.hypot(x - this.last[0], y - this.last[1]) < 42) return;
    let ok = false;
    if (this.tool === 'flower' && y >= 385 && y <= 585 && x >= 105 && x <= 1175) ok = Garden.add('flower', x, y);
    else if (this.tool === 'star' && y >= 125 && y <= 360 && x >= 105 && x <= 1175) ok = Garden.add('star', x, y);
    else if (this.tool === 'bubble' && y >= 120 && y <= 585 && x >= 90 && x <= 1190) {
      if (this.bubbles.length < 36) {
        this.bubbles.push({ x, y, r: M.rnd(13, 28), life: M.rnd(4, 7), vy: M.rnd(22, 42), phase: M.rnd(0, Math.PI * 2) });
        Sound.pop(1.2); ok = true;
      }
    }
    if (ok) { this.last = [x, y]; if (this.tool !== 'bubble') this.dirty = true; }
  },
  down(x, y) {
    this.last = null;
    if (this.tool === 'erase') { if (Garden.erase(x, y)) this.dirty = true; return; }
    this.addAt(x, y);
  },
  move(x, y) { if (this.tool !== 'erase') this.addAt(x, y); },
  up() { this.last = null; if (this.dirty) { Ach.check(); S.save(); this.dirty = false; } },
  exit() { if (this.dirty) S.save(); },
  update(dt) {
    if (!Stellar.data().finale) { if (G.fadeDir === 0) G.go('home'); return; }
    for (const b of this.tools) b.pulse = b.label.toLowerCase().startsWith(this.tool === 'flower' ? 'цвет' : this.tool === 'star' ? 'звёзд' : this.tool === 'bubble' ? 'пузыр' : 'ластик');
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i]; b.life -= dt; b.y -= b.vy * dt; b.x += Math.sin(G.t * 2 + b.phase) * 12 * dt;
      if (b.life <= 0 || b.y < 95) this.bubbles.splice(i, 1);
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view, d = Garden.data();
    const sky = ctx.createLinearGradient(0, v.y0, 0, 590); sky.addColorStop(0, '#10092e'); sky.addColorStop(0.65, '#513579'); sky.addColorStop(1, '#ff9a70');
    ctx.fillStyle = sky; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); Art.stars(ctx, 1771, 120, t);
    ctx.save(); ctx.globalAlpha = 0.18; Art.ell(ctx, 640, 355, 460, 270); ctx.fillStyle = Art.rg(ctx, 640, 355, 460, '#ffb45e', 'rgba(255,150,80,0)', 0, 0); ctx.fill(); ctx.restore();
    const ground = ctx.createLinearGradient(0, 360, 0, 630); ground.addColorStop(0, '#5b477c'); ground.addColorStop(1, '#244f59');
    ctx.beginPath(); ctx.moveTo(v.x0, 480); ctx.quadraticCurveTo(260, 330, 540, 455); ctx.quadraticCurveTo(860, 320, v.x1, 455); ctx.lineTo(v.x1, v.y1); ctx.lineTo(v.x0, v.y1); ctx.closePath(); ctx.fillStyle = ground; ctx.fill();
    for (let i = 0; i < 16; i++) { const x = 80 + i * 78, y = 455 + Math.sin(i * 1.7) * 45; ctx.save(); ctx.globalAlpha = 0.24; Art.ell(ctx, x, y, 38, 13, '#b8fff0'); ctx.restore(); }
    if (d.stars.length > 1) {
      ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(190,248,255,0.42)'; ctx.setLineDash([7, 9]);
      for (let i = 1; i < d.stars.length; i++) { const a = d.stars[i - 1], b = d.stars[i]; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      ctx.restore();
    }
    for (const s of d.stars) {
      ctx.save(); ctx.globalAlpha = 0.2; Art.ell(ctx, s.x, s.y, 42 * s.size, 42 * s.size); ctx.fillStyle = Art.rg(ctx, s.x, s.y, 42 * s.size, s.color, 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
      Art.roundStar(ctx, s.x, s.y, (14 + Math.sin(t * 2.4 + s.phase) * 2) * s.size, s.color, '#ffffff');
    }
    for (const f of d.flowers) gardenFlower(ctx, f, t);
    for (const b of this.bubbles) { ctx.save(); ctx.globalAlpha = Math.min(1, b.life); Art.bubble(ctx, b.x, b.y, b.r, t + b.phase); ctx.restore(); }
    Art.dragon(ctx, 92, 625, 0.32, { kind: 'luchik', t, happy: true, fire: Math.sin(t * 2.2) > 0.25 ? 0.65 : 0, look: 1 });
    Art.rr(ctx, 245, 18, 790, 91, 28); ctx.fillStyle = 'rgba(20,12,55,0.72)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffb45e'; ctx.stroke();
    UI.text(ctx, 'Световой сад Лучика', 640, 46, 34, '#fff3c0', 'center', true);
    UI.text(ctx, 'Цветы: ' + d.flowers.length + '  •  Звёзды: ' + d.stars.length + '  •  Всё сохраняется', 640, 83, 20, '#d8f5ff', 'center', false);
    const hint = this.tool === 'flower' ? 'Рисуй цветы по земле' : this.tool === 'star' ? 'Создавай созвездия в небе' : this.tool === 'bubble' ? 'Проведи пальцем — пусть летят пузыри!' : 'Коснись одного цветка или звезды';
    UI.text(ctx, hint, 640, 602, 22, '#fff3c0', 'center', true);
  },
};
