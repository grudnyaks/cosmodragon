// Карта галактики: 12 планет, лучи маяков, перелёты (и Шипун, который тайком летит в ракете)
'use strict';
const MAP_POS = {
  nyam: [170, 600], water: [480, 600], fire: [790, 600], wind: [1100, 600],
  ice: [1100, 390], rainbow: [790, 390], jungle: [480, 390], flower: [170, 390],
  sand: [170, 180], robo: [480, 180], shroom: [790, 180], night: [1100, 180],
  mirror: [640, 350], cvetlyandia: [640, 560], strannica: [1020, 200], zvezda: [855, 365], nevidimiya: [930, 95], malyandria: [1190, 55], perliya: [1200, 475], kostraniya: [1190, 285], shipunland: [355, 250],
  mertsaniya: [585, 175], topotuniya: [1080, 165], lentosvetiya: [1080, 490],
  chasoviya: [650, 500], puhoviya: [150, 420], ehoniya: [770, 135],
};
function mapPosition(id) {
  return id === WANDERER_PLANET.id && typeof Wanderer !== 'undefined' ? Wanderer.mapPosition() : MAP_POS[id];
}
function isStellarMapId(id) { return id === STELLAR_PLANET.id || id === HOMELAND_PLANET.id || !!STARFRONTIER_BY_ID[id]; }
function stellarMapPlanets() {
  const list = [STELLAR_PLANET];
  if (Homeland.data().open) list.push(HOMELAND_PLANET);
  if (Starfrontier.data().open) list.push(...STARFRONTIER_PLANETS.filter(p => Starfrontier.data(p.id).open));
  return list;
}
G.scenes.map = {
  enter(args) {
    args = args || {};
    this.reveal = args.reveal && S.data.unlocked.includes(args.reveal) ? args.reveal : null;
    this.revealK = this.reveal ? 0 : 1;
    this.travel = null;
    this.stellarPage = Stellar.data().launched && (isStellarMapId(args.reveal) || (!args.reveal && isStellarMapId(S.data.planet))) ? 1 : 0;
    Wanderer.moveOnMap();
    const [sx, sy] = this.stellarPage && !isStellarMapId(S.data.planet) ? [175, 565] : (mapPosition(S.data.planet) || [175, 565]);
    this.ship = { x: sx, y: sy - 64, rot: 0 };
    UI.homeButton(this);
    UI.add(this, { x: 190, y: 665, w: 300, h: 62, label: 'Приключения', icon: 'memory', iconX: -112, fontSize: 23, color: '#ff7eb6', onTap: () => { Voice.stop(); G.go('adventures'); } });
    this.pageBtn = UI.add(this, { x: 1090, y: 665, w: 300, h: 62, label: this.stellarPage ? 'Основная карта' : 'Звёздное поле', icon: 'galaxy', iconX: -112, fontSize: 23, color: '#ff8a3c', pulse: true, hidden: !Stellar.data().launched,
      onTap: () => this.setPage(this.stellarPage ? 0 : 1) });
    this.workBtn = UI.add(this, { x: 640, y: 665, w: 350, h: 62, label: 'Мастерская: ' + Stellar.data().parts + ' / 20', icon: 'rocket', iconX: -140, fontSize: 23, color: '#8f6cf2', pulse: Stellar.data().built, hidden: !(Stellar.data().open && !Stellar.data().launched),
      onTap: () => { Voice.stop(); G.go('stellarWorkshop'); } });
    this.galaxyBtn = UI.add(this, { x: 640, y: 665, w: 350, h: 62, label: 'Живая галактика', icon: 'galaxy', iconX: -135, fontSize: 24, color: '#41d982', pulse: true, hidden: !Constellation.data().completed,
      onTap: () => { Voice.stop(); G.go('livingGalaxySlots'); } });
    if (Mirror.available() && !Mirror.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('mirrorAwaken'); }); return; }
    if (Storm.available() && !Storm.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('stormAwaken'); }); return; }
    if (Wanderer.available() && !Wanderer.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('wandererAwaken'); }); return; }
    if (Stellar.available() && !Stellar.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('stellarAwaken'); }); return; }
    if (Invisible.available() && !Invisible.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('invisibleAwaken'); }); return; }
    if (Malyandria.available() && !Malyandria.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('malyandriaAwaken'); }); return; }
    if (Mermaid.available() && !Mermaid.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('mermaidAwaken'); }); return; }
    if (Kostraniya.available() && !Kostraniya.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('kostraniyaAwaken'); }); return; }
    if (this.stellarPage && Homeland.available() && !Homeland.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('homelandAwaken'); }); return; }
    if (this.stellarPage && Starfrontier.available() && !Starfrontier.data().open) { G.wait(0.6, () => { if (G.scene === this) G.go('starfrontierAwaken'); }); return; }
    if (this.stellarPage && Starfrontier.beyondAvailable() && !Starfrontier.data().beyondOpen) { G.wait(0.6, () => { if (G.scene === this) G.go('starfrontierBeyondAwaken'); }); return; }
    if (this.stellarPage && Constellation.available() && !Constellation.data().seen) { G.wait(0.8, () => { if (G.scene === this && this.stellarPage) G.go('constellationAwaken'); }); return; }
    if (this.reveal) {
      const np = PLANET_BY_ID[this.reveal];
      Sound.magic();
      Voice.say('Смотри! Луч маяка ведёт к планете ' + np.name + '! Нажми на неё, чтобы полететь.');
      G.tween(this, { revealK: 1 }, 2.5, G.ease.inOutQuad, () => { Sound.chime(1.2); G.burst(mapPosition(np.id)[0], mapPosition(np.id)[1], { kind: 'star', n: 30, speed: 300 }); });
    } else Voice.say('Это карта галактики. Нажми на планету, чтобы полететь туда.');
  },
  down(x, y) {
    if (this.travel) return;
    if (this.stellarPage) {
      if (Homeland.available() && !Homeland.data().open) { G.go('homelandAwaken'); return; }
      if (Starfrontier.available() && !Starfrontier.data().open) { G.go('starfrontierAwaken'); return; }
      if (Starfrontier.beyondAvailable() && !Starfrontier.data().beyondOpen) { G.go('starfrontierBeyondAwaken'); return; }
      if (Constellation.available() && Math.hypot(x - 640, y - 320) < 105) { G.go(Constellation.data().seen ? 'friendsConstellation' : 'constellationAwaken'); return; }
      for (const p of stellarMapPlanets()) {
        const [px, py] = mapPosition(p.id), radius = p.frontier ? 92 : 115;
        if (Math.hypot(x - px, y - py) < radius) {
          if (S.data.planet === p.id) G.go('home'); else this.fly(p);
          return;
        }
      }
      Voice.say(Starfrontier.data().beyondOpen ? 'Дальний рубеж открыт! Выбирай любую из шести самостоятельных планет. Горячая звезда и Шипляндия тоже остаются на карте.' : Starfrontier.data().open ? 'Звёздный рубеж открыт! Выбирай Топотунию, Лентосветию или Мерцанию в любом порядке. Горячая звезда и Шипляндия тоже остаются на карте.' : Homeland.data().open ? 'На звёздном поле два маршрута: к Лучику на Горячую звезду или к семье Шипуна на Шипляндию!' : 'Нажми на большую яркую звезду, чтобы отправиться к Лучику!');
      return;
    }
    if (Wanderer.available() && !Wanderer.data().open) { G.go('wandererAwaken'); return; }
    if (Invisible.available() && !Invisible.data().open) { G.go('invisibleAwaken'); return; }
    if (Malyandria.available() && !Malyandria.data().open) { G.go('malyandriaAwaken'); return; }
    if (Mermaid.available() && !Mermaid.data().open) { G.go('mermaidAwaken'); return; }
    if (Kostraniya.available() && !Kostraniya.data().open) { G.go('kostraniyaAwaken'); return; }
    for (const p of Kostraniya.mapPlanets()) {
      const [px, py] = mapPosition(p.id);
      if (Math.hypot(x - px, y - py) < 72) {
        if (!S.data.unlocked.includes(p.id)) {
          Sound.boing();
          const prev = PLANETS[p.order - 1];
          Voice.say('Планета ' + p.name + ' пока закрыта. Собери ' + BEACON_GOAL + ' ' + prev.treatGen + ' на планете ' + prev.name + ' и зажги там маяк!');
          return;
        }
        if (p.id === S.data.planet) { G.go('home'); return; }
        this.fly(p);
        return;
      }
    }
  },
  fly(p) {
    const [tx, ty] = mapPosition(p.id);
    this.travel = { from: { x: this.ship.x, y: this.ship.y }, to: { x: tx, y: ty - 64 }, k: 0, p, snake: 0 };
    Sound.whoosh(); Voice.say(p.stellar ? 'Летим к Горячей звезде! Прочная ракета готова к тёплому маршруту!' : p.homeland ? 'Летим на Шипляндию! Шипун возвращается домой вместе с друзьями!' : p.frontier ? 'Летим на ' + p.name + '! Там нас ждёт ' + SF_CONFIG[p.id].short + ' и новая самостоятельная история!' : 'Летим на планету ' + p.name + '!');
    // Шипун незаметно заползает в ракету
    G.wait(0.6, () => { if (this.travel) { this.travel.snake = 1; Sound.hiss(); } });
    G.tween(this.travel, { k: 1 }, 2.6, G.ease.inOutQuad, () => {
      S.data.planet = p.id; S.save();
      Sound.preload();
      const first = !PS(p.id).visited;
      if (p.secret && first) G.go('mirrorStory', { chapter: 0 });
      else if (p.storm && first) G.go('stormIntro');
      else if (p.wanderer && first) G.go('wandererIntro');
      else if (p.stellar && first) G.go('stellarIntro');
      else if (p.invisible && first) G.go('invisibleIntro');
      else if (p.malyandria && first) G.go('malyandriaIntro');
      else if (p.mermaid && first) G.go('mermaidIntro');
      else if (p.kostraniya && first) G.go('kostraniyaIntro');
      else if (p.homeland && first) G.go('homelandIntro');
      else if (p.frontier && first) G.go(Starfrontier.introScene(p.id));
      else G.go(first ? 'arrive' : 'home', { planet: p.id });
    });
  },
  setPage(n) {
    if (this.travel || !Stellar.data().launched) return;
    this.stellarPage = n; this.pageBtn.label = n ? 'Основная карта' : 'Звёздное поле';
    const starCurrent = isStellarMapId(S.data.planet);
    const pos = n ? (starCurrent ? mapPosition(S.data.planet) : [175, 565]) : (starCurrent ? [1080, 590] : mapPosition(S.data.planet));
    this.ship.x = pos[0]; this.ship.y = pos[1] - 64; this.ship.rot = 0; Sound.whoosh();
    Voice.say(n ? (Starfrontier.data().open ? 'Звёздное поле! Здесь маршрутов: ' + stellarMapPlanets().length + '. Выбирай любой из открытых миров!' : Homeland.data().open ? 'Звёздное поле! Здесь Горячая звезда Лучика и родная Шипляндия.' : 'Звёздное поле! Большая яркая звезда — цель нашей экспедиции.') : 'Возвращаемся к двенадцати знакомым планетам и сюжетным мирам.');
    if (n && Homeland.available() && !Homeland.data().open) G.wait(0.7, () => { if (G.scene === this && this.stellarPage) G.go('homelandAwaken'); });
    else if (n && Starfrontier.available() && !Starfrontier.data().open) G.wait(0.7, () => { if (G.scene === this && this.stellarPage) G.go('starfrontierAwaken'); });
    else if (n && Starfrontier.beyondAvailable() && !Starfrontier.data().beyondOpen) G.wait(0.7, () => { if (G.scene === this && this.stellarPage) G.go('starfrontierBeyondAwaken'); });
    else if (n && Constellation.available() && !Constellation.data().seen) G.wait(0.8, () => { if (G.scene === this && this.stellarPage) G.go('constellationAwaken'); });
  },
  drawStellarPage(ctx) {
    const t = G.t;
    for (const [x, y, r, c] of [[300,320,340,'#ff7a70'], [910,360,400,'#ffd23f'], [700,650,280,'#b07cff']]) { ctx.save(); ctx.globalAlpha = 0.15; Art.ell(ctx, x, y, r, r * 0.55); ctx.fillStyle = Art.rg(ctx, x, y, r, c, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore(); }
    UI.text(ctx, 'Звёздное поле', 640, 54, 39, '#fff3c0', 'center', true);
    ctx.save(); ctx.setLineDash([12, 15]); ctx.beginPath(); ctx.moveTo(180, 540); ctx.bezierCurveTo(320, 120, 640, 610, 800, 410); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,240,190,0.6)'; ctx.stroke(); ctx.restore();
    Art.roundStar(ctx, 175, 565, 34, '#7ee8ff', '#23385f'); UI.text(ctx, 'Знакомая галактика', 175, 630, 22, '#d8f5ff', 'center', true);
    if (Starfrontier.data().open) {
      const routes = [
        [HOMELAND_PLANET.id, GHOST_PLANET.id, 470, 105],
        [GHOST_PLANET.id, BULL_PLANET.id, 835, 80],
        [STELLAR_PLANET.id, CAT_PLANET.id, 1040, 355],
        [GHOST_PLANET.id, BAT_PLANET.id, 630, 45],
        [BAT_PLANET.id, BULL_PLANET.id, 920, 15],
        [CAT_PLANET.id, TURTLE_PLANET.id, 900, 585],
        [TURTLE_PLANET.id, SHEEP_PLANET.id, 350, 610],
      ];
      for (const [from, to, cx, cy] of routes) { const fromOpen = from === HOMELAND_PLANET.id ? Homeland.data().open : from === STELLAR_PLANET.id ? Stellar.data().open : Starfrontier.data(from).open; if (!fromOpen || !Starfrontier.data(to).open) continue; const a = mapPosition(from), b = mapPosition(to); ctx.save(); ctx.setLineDash([7, 11]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(cx, cy, b[0], b[1]); ctx.lineWidth = this.reveal === to ? 7 : 4; ctx.strokeStyle = STARFRONTIER_BY_ID[to].beacon[0]; ctx.globalAlpha = 0.65; ctx.stroke(); ctx.restore(); }
    }
    const [x, y] = mapPosition(STELLAR_PLANET.id); Stellar.star(ctx, x, y, 105, t, Stellar.data().finale || !PS(STELLAR_PLANET.id).visited);
    UI.text(ctx, 'Горячая звезда', x, y + 145, 29, '#fff3c0', 'center', true);
    UI.text(ctx, Stellar.data().finale ? 'Сердце сияет' : Stellar.data().met ? 'Тепло: ' + Stellar.count() + ' / 7' : 'Слабый сигнал помощи', x, y + 180, 22, '#ffffff', 'center', true);
    if (Stellar.data().met) Art.dragon(ctx, x + 140, y + 80, 0.3, { kind: 'luchik', t, happy: Stellar.data().finale, fire: Math.sin(t * 3) > 0.5 ? 0.5 : 0 });
    if (Homeland.data().open) {
      const [hx, hy] = mapPosition(HOMELAND_PLANET.id);
      ctx.save(); ctx.setLineDash([8, 12]); ctx.beginPath(); ctx.moveTo(180, 535); ctx.quadraticCurveTo(180, 260, hx, hy); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(216,232,138,0.65)'; ctx.stroke(); ctx.restore();
      Homeland.planet(ctx, hx, hy, 86, t); Art.serpentCoil(ctx, hx + 95, hy + 70, 0.2, t, { friend: true });
      UI.text(ctx, 'Шипляндия', hx, hy + 125, 28, '#fff3c0', 'center', true);
      UI.text(ctx, Homeland.data().finale ? 'Семейный фонарь сияет' : Homeland.data().met ? 'Семейные находки: ' + Homeland.count() + ' / 7' : 'Знакомый сигнал Шипуна', hx, hy + 158, 20, '#ffffff', 'center', true);
    }
    if (Starfrontier.data().open) for (const p of STARFRONTIER_PLANETS) {
      const [px, py] = mapPosition(p.id), d = Starfrontier.data(p.id); if (!d.open) continue;
      const r = 60 + (S.data.planet === p.id ? 5 : 0);
      Starfrontier.drawPlanet(ctx, p.id, px, py, r, t);
      if (p.frontier === 'bull') Starfrontier.drawCharacter(ctx, p.id, px - 77, py + 73, 0.18, t, { happy: d.finale });
      else if (p.frontier === 'cat') Starfrontier.drawCharacter(ctx, p.id, px + 12, py - 52, 0.15, t, { happy: d.finale });
      else Starfrontier.drawCharacter(ctx, p.id, px + 80, py + 82, 0.18, t, { happy: d.finale });
      UI.text(ctx, p.name, px, py + 91, 25, '#fff3c0', 'center', true);
      UI.text(ctx, d.finale ? SF_CONFIG[p.id].done : d.met ? 'Задания: ' + Starfrontier.count(p.id) + ' / 7' : 'Новый сигнал', px, py + 119, 18, '#ffffff', 'center', true);
    }
    if (Constellation.available()) {
      const cd = Constellation.data(); ctx.save(); if (!cd.completed) ctx.globalAlpha = 0.72 + Math.sin(t * 3) * 0.12;
      Art.ell(ctx, 640, 320, 126, 112, '#100b35'); ctx.lineWidth = 4; ctx.strokeStyle = cd.completed ? '#ffd23f' : '#b8fff0'; ctx.stroke();
      Constellation.draw(ctx, 640, 320, 0.31, t, cd, false); ctx.restore();
      UI.text(ctx, cd.completed ? cd.name : 'Общий огонь друзей', 640, 424, 21, '#fff3c0', 'center', true);
      UI.text(ctx, cd.completed ? 'Созвездие сохранено' : 'Новый общий финал', 640, 449, 16, '#d8f5ff', 'center', false);
    }
    for (let i = 0; i < 6; i++) Art.bubble(ctx, 380 + i * 95, 190 + Math.sin(t + i) * 35, 10 + i % 3 * 5, t + i);
    const sh = this.ship, tr = this.travel;
    Stellar.rocket(ctx, sh.x, sh.y + 100, 0.27, { t, parts: 20, flame: tr ? 1 : 0.25 });
  },
  update(dt) {
    const tr = this.travel;
    if (tr) {
      const k = tr.k, x = M.lerp(tr.from.x, tr.to.x, k), y = M.lerp(tr.from.y, tr.to.y, k) - Math.sin(k * Math.PI) * 120;
      if (Math.hypot(x - this.ship.x, y - this.ship.y) > 0.5) this.ship.rot = Math.atan2(y - this.ship.y, x - this.ship.x) + Math.PI / 2;
      this.ship.x = x; this.ship.y = y;
      if (Math.random() < 0.5) G.burst(x, y + 20, { kind: 'dot', n: 1, colors: ['#ffd23f', '#ff9a3c'], speed: 40, g: 0, life: 0.6, size: 8 });
    }
  },
  draw(ctx) {
    const t = G.t, v = G.view;
    const g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#04021a'); g.addColorStop(1, '#1a0f4a');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Depth.layer(ctx, 0.24, () => {
      for (const [nx, ny, r, c] of [[300, 200, 300, '#ff7eb6'], [900, 400, 360, '#4fb7ff'], [640, 650, 300, '#b07cff']]) { ctx.save(); ctx.globalAlpha = 0.16; Art.ell(ctx, nx, ny, r, r * 0.6); ctx.fillStyle = Art.rg(ctx, nx, ny, r, c, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore(); }
    });
    Depth.layer(ctx, 0.18, () => Art.stars(ctx, 91, 70, t));
    Depth.layer(ctx, 0.48, () => Art.stars(ctx, 137, 70, t * 1.04));
    Depth.layer(ctx, 0.9, () => Art.stars(ctx, 211, 60, t * 1.08));
    Depth.atmosphere(ctx, t);
    if (this.stellarPage) { this.drawStellarPage(ctx); return; }
    UI.text(ctx, 'Карта галактики', 640, 52, 38, '#ffd6f0', 'center', true);
    // лучи маяков между планетами
    for (let i = 0; i < PLANETS.length - 1; i++) {
      const a = PLANETS[i], b = PLANETS[i + 1];
      const [ax, ay] = MAP_POS[a.id], [bx, by] = MAP_POS[b.id];
      let k = S.data.planets[a.id].beacon ? 1 : 0;
      if (this.reveal === b.id) k = this.revealK;
      ctx.save(); ctx.setLineDash([10, 14]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.stroke(); ctx.restore();
      if (k > 0) {
        const ex = M.lerp(ax, bx, k), ey = M.lerp(ay, by, k);
        ctx.save(); ctx.lineCap = 'round';
        ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.lineWidth = 22; ctx.strokeStyle = a.beacon[0]; ctx.stroke();
        ctx.globalAlpha = 0.9; ctx.lineWidth = 5; ctx.strokeStyle = '#fff8d0'; ctx.stroke();
        ctx.restore();
        if (k < 1) Art.sparkle(ctx, ex, ey, 22, '#ffffff');
      }
    }
    // Отражённый луч появляется только после разгадки и ведёт к тринадцатой планете.
    if (Mirror.data().open) {
      const [mx, my] = MAP_POS.mirror;
      for (const id of ['nyam', 'night']) {
        const [ax, ay] = MAP_POS[id]; ctx.save(); ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mx, my);
        ctx.lineWidth = this.reveal === 'mirror' ? 7 : 4; ctx.strokeStyle = 'rgba(190,250,255,0.75)'; ctx.stroke(); ctx.restore();
      }
      if (Storm.data().open) {
        const [sx, sy] = MAP_POS.cvetlyandia;
        ctx.save(); ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(sx, sy); ctx.lineWidth = this.reveal === 'cvetlyandia' ? 8 : 4; ctx.strokeStyle = Storm.data().friend ? '#fff3a0' : '#ff9ad5'; ctx.stroke(); ctx.restore();
      }
    }
    // До разгадки видна только движущаяся тень на пустой орбите.
    if (Wanderer.available() && !Wanderer.data().open) {
      const wx = 940 + Math.sin(t * 0.8) * 170, wy = 350 + Math.cos(t * 0.8) * 110;
      ctx.save(); ctx.setLineDash([10, 14]); ctx.beginPath(); ctx.ellipse(940, 350, 260, 170, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(126,232,255,0.35)'; ctx.stroke(); ctx.restore();
      Art.planet(ctx, wx, wy, 38, '#25354e', '#152139', '#7ee8ff');
    }
    if (Wanderer.data().open) {
      const [sx, sy] = MAP_POS.cvetlyandia, [wx, wy] = mapPosition(WANDERER_PLANET.id);
      ctx.save(); ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(wx, wy); ctx.lineWidth = this.reveal === WANDERER_PLANET.id ? 8 : 4; ctx.strokeStyle = Wanderer.data().finale ? '#7ee8ff' : '#ffd23f'; ctx.stroke(); ctx.restore();
      if (Wanderer.data().finale) {
        ctx.save(); ctx.globalAlpha = 0.2; ctx.lineWidth = 2; ctx.strokeStyle = '#7ee8ff';
        for (const p of PLANETS) { const [px, py] = MAP_POS[p.id]; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(px, py); ctx.stroke(); }
        ctx.restore();
      }
    }
    // После спасения звезды навигационная сеть замечает лишнюю тень над знакомой картой.
    if (Invisible.available() && !Invisible.data().open) {
      const [ix, iy] = MAP_POS.nevidimiya;
      ctx.save(); ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.arc(ix, iy, 52 + Math.sin(t * 3) * 4, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); ctx.restore();
      Art.ell(ctx, ix, iy + 8, 44, 17, 'rgba(184,255,240,0.25)'); UI.text(ctx, 'Лишняя тень', ix, iy + 78, 20, '#b8fff0', 'center', true);
    }
    if (Invisible.data().open) {
      const [wx, wy] = mapPosition(WANDERER_PLANET.id), [ix, iy] = MAP_POS.nevidimiya;
      ctx.save(); ctx.setLineDash([7, 11]); ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(1110, 70, ix, iy); ctx.lineWidth = this.reveal === INVISIBLE_PLANET.id ? 8 : 4; ctx.strokeStyle = Invisible.data().finale ? '#fff3a0' : '#b8fff0'; ctx.stroke(); ctx.restore();
    }
    if (Malyandria.data().open) {
      const [ix, iy] = MAP_POS.nevidimiya, [ax, ay] = MAP_POS.malyandria;
      ctx.save(); ctx.setLineDash([5, 8]); ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(1070, 15, ax, ay); ctx.lineWidth = this.reveal === MALYANDRIA_PLANET.id ? 8 : 4; ctx.strokeStyle = Malyandria.data().finale ? '#ffd23f' : '#ff9ad5'; ctx.stroke(); ctx.restore();
    }
    if (Mermaid.data().open) {
      const [ax, ay] = MAP_POS.malyandria, [px, py] = MAP_POS.perliya;
      ctx.save(); ctx.setLineDash([7, 11]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(1270, 245, px, py); ctx.lineWidth = this.reveal === MERMAID_PLANET.id ? 8 : 4; ctx.strokeStyle = Mermaid.data().finale ? '#8ff5e8' : '#7ee8ff'; ctx.stroke(); ctx.restore();
    }
    if (Kostraniya.data().open) {
      const [px, py] = MAP_POS.perliya, [kx, ky] = MAP_POS.kostraniya;
      ctx.save(); ctx.setLineDash([7, 11]); ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(1270, 385, kx, ky); ctx.lineWidth = this.reveal === KOSTRANIYA_PLANET.id ? 8 : 4; ctx.strokeStyle = Kostraniya.data().finale ? '#ffd23f' : '#7ee8ff'; ctx.stroke(); ctx.restore();
    }
    // планеты
    for (const p of Kostraniya.mapPlanets()) {
      const [px, py] = mapPosition(p.id), open = S.data.unlocked.includes(p.id) && !(this.reveal === p.id && this.revealK < 1);
      const cur = p.id === S.data.planet, r = (p.wanderer ? 39 : 46) + (cur ? 6 : 0);
      ctx.save(); if (!open) ctx.globalAlpha = 0.4;
      if (open) { ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 2 + p.order) * 0.1; Art.ell(ctx, px, py, r * 1.6, r * 1.6); ctx.fillStyle = Art.rg(ctx, px, py, r * 1.6, p.sky[2], 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore(); }
      if (p.invisible) Invisible.planet(ctx, px, py, r, t);
      else if (p.malyandria) Malyandria.planet(ctx, px, py, r, t);
      else if (p.mermaid) Mermaid.planet(ctx, px, py, r, t);
      else if (p.kostraniya) Kostraniya.planet(ctx, px, py, r, t);
      else Depth.planet(ctx, px, py, r, p.sky[2], p.ground[1], ['nyam', 'ice', 'robo'].includes(p.id) ? 'rgba(255,240,200,0.7)' : null, t);
      ctx.restore();
      if (open) {
        const ds = dragonsOf(p.id);
        ds.forEach((d, i) => Art.dragon(ctx, px + 44 + i * 34, py + 34, 0.17, { kind: d.id, t: t + i }));
        if (S.data.planets[p.id].beacon) Art.roundStar(ctx, px - 44, py - 38, 13, '#ffd23f', '#2a1650');
      } else Art.icon(ctx, 'lock', px, py, 1);
      UI.text(ctx, p.name, px, py + r + 22, 22, open ? '#ffffff' : '#9a8ac0', 'center', true);
    }
    // ракета (и хвост Шипуна, который заполз внутрь)
    const sh = this.ship, tr = this.travel;
    if (tr && tr.snake && !Egg.hatched()) {
      ctx.save(); ctx.translate(sh.x, sh.y + 40); ctx.rotate(sh.rot);
      const w = Math.sin(t * 8) * 6;
      ctx.beginPath(); ctx.moveTo(-6, 14); ctx.quadraticCurveTo(-26 + w, 34, -14 - w, 52); ctx.lineWidth = 9; ctx.strokeStyle = '#5b3a8c'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#d8e88a'; ctx.stroke();
      ctx.restore();
    }
    Egg.ride(ctx, sh.x, sh.y + 40, 0.15, t, { flame: tr ? 1 : 0.3, rot: tr ? sh.rot : 0, pilot: true });
  },
};

// Первое прибытие на планету: посадка, дракончик выбегает навстречу, Шипун тайком уползает в пещеру
G.scenes.arrive = {
  enter(args) {
    const pd = this.pd = PLANET_BY_ID[(args && args.planet) || S.data.planet];
    PS(pd.id).visited = true; S.save();
    this.rk = { y: -300, flame: 1 };
    this.as = { x: 300, show: 0 };
    this.ds = dragonsOf(pd.id).map((d, i) => ({ id: d.id, x: 1500 + i * 200, y: 600, tx: 700 + i * 190, lift: 200, happy: 0 }));
    this.sn = { k: 0, on: false };
    const v = V();
    const snakeLine = Egg.hatched() ? 'Шипун прилетел с нами, удобно устроившись на спине у Космика, и сразу уполз в пещеру.' : v.friend ? 'Смотри! Из ракеты выполз Шипун. Он полетел с нами в гости и поселился в пещере.' : 'Ой! Кто это выполз из ракеты и юркнул в пещеру? Похоже, Шипун тайком полетел с нами!';
    const eggLine = Egg.snake();
    this.slides = (pd.intro || []).map(x => Egg.text(x)).concat([snakeLine + (eggLine ? ' ' + eggLine : '')]);
    this.i = -1;
    UI.add(this, { x: G.view.x1 - 80, y: G.view.y1 - 80, r: 50, icon: 'next', color: '#38d6c3', pulse: true, onTap: () => this.next() });
    Sound.rumble(2); Sound.whoosh();
    G.tween(this.rk, { y: World.GROUND + 25 }, 2.2, G.ease.outQuad, () => {
      this.rk.flame = 0; Sound.bump(); G.burst(170, 600, { kind: 'smoke', n: 16, colors: ['#ffffff'], g: -20, speed: 180, size: 18 });
      G.tween(this.as, { show: 1 }, 0.5);
      this.next();
    });
  },
  next() {
    if (this.rk.flame > 0) return;
    this.i++;
    if (this.i >= this.slides.length) { Voice.stop(); G.go('home'); return; }
    Voice.say(this.slides[this.i]);
    if (this.i === this.slides.length - 2 || (this.slides.length === 1)) {
      // дракончики прилетают
      this.ds.forEach((d, k) => G.tween(d, { x: d.tx, lift: 0 }, 1.6, G.ease.outQuad, () => { d.happy = 2; Sound.purr(1.4, { dragon: d.id }); G.burst(d.x, d.y - 150, { kind: 'heart', n: 6, up: true, g: -80, speed: 160 }); }, k * 0.4));
    }
    if (this.i === this.slides.length - 1) {
      this.sn.on = true; Sound.hiss();
      G.tween(this.sn, { k: 1 }, 3, G.ease.inOutQuad);
    }
  },
  update(dt) { for (const d of this.ds) d.happy = Math.max(0, d.happy - dt); },
  draw(ctx) {
    const t = G.t;
    World.bg(ctx, t, { planet: this.pd.id, bright: true });
    Art.lair(ctx, CAVE_X, 612, 1, t, { eyes: this.sn.k >= 1, friend: V().friend });
    Egg.ride(ctx, 170, this.rk.y, 0.8, t, { flame: this.rk.flame, rider: this.rk.flame > 0 });
    if (this.as.show > 0) { ctx.save(); ctx.globalAlpha = this.as.show; Art.astronaut(ctx, 300 + this.as.show * 60, 600, 1.1, { t, anim: this.i >= 0 ? 'wave' : 'idle', at: t }); ctx.restore(); }
    for (const d of this.ds) Art.dragon(ctx, d.x, d.y, 0.68, { kind: d.id, t: t + d.tx, lift: d.lift, flying: d.lift > 5, happy: d.happy > 0, look: -1 });
    // Шипун ползёт от ракеты к пещере
    if (this.sn.on && this.sn.k < 1) {
      const hx = M.lerp(230, CAVE_X, this.sn.k), pts = [];
      for (let i = 0; i < 16; i++) pts.push([hx - i * 20, 610 + Math.sin(t * 6 - i * 0.7) * 10]);
      Art.serpent(ctx, pts, t, { r: 22, friend: V().friend });
    }
    const s = this.slides[this.i];
    if (s) {
      Art.rr(ctx, 140, 30, 1000, 130, 30); ctx.fillStyle = 'rgba(255,255,255,0.94)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#8f6cf2'; ctx.stroke();
      UI.wrap(ctx, s, 640, 84, 940, 28, '#3a2a6a', 34);
    }
  },
  drawTop(ctx) { UI.drawCounterTopRight(ctx); },
};
