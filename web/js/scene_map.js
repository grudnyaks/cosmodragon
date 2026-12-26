// Единая масштабируемая карта галактики: каждый мир показан собственной солнечной системой.
'use strict';

const MAP_WORLD = { w: 5300, h: 1560 };
const MAP_VIEW = { x: 40, y: 108, w: 1200, h: 486, cx: 640, cy: 351 };
const MAP_POS = {
  nyam: [300, 300], water: [800, 300], fire: [1300, 300], wind: [1800, 300],
  ice: [2300, 300], rainbow: [2800, 300], jungle: [3300, 300], flower: [3800, 300], sand: [4300, 300],
  robo: [4300, 780], shroom: [3800, 780], night: [3300, 780], mirror: [2800, 780], cvetlyandia: [2300, 780],
  strannica: [1800, 780], zvezda: [1300, 780], nevidimiya: [800, 780], malyandria: [300, 780],
  perliya: [300, 1260], kostraniya: [800, 1260], shipunland: [1300, 1260],
  mertsaniya: [1800, 1260], topotuniya: [2300, 1260], lentosvetiya: [2800, 1260],
  chasoviya: [3300, 1260], puhoviya: [3800, 1260], ehoniya: [4300, 1260],
};
const MAP_CONSTELLATION_POS = [4800, 1260];
const MAP_WANDERER_SLOTS = [[1800, 780], [1650, 650], [1700, 960], [1900, 1000]];

function mapPosition(id) {
  if (id === WANDERER_PLANET.id && typeof Wanderer !== 'undefined') {
    const slot = Wanderer.data().mapSlot % MAP_WANDERER_SLOTS.length;
    return MAP_WANDERER_SLOTS[slot];
  }
  return MAP_POS[id];
}
function isStellarMapId(id) { return id === STELLAR_PLANET.id || id === HOMELAND_PLANET.id || !!STARFRONTIER_BY_ID[id]; }
function stellarMapPlanets() {
  const list = [STELLAR_PLANET];
  if (Homeland.data().open) list.push(HOMELAND_PLANET);
  if (Starfrontier.data().open) list.push(...STARFRONTIER_PLANETS.filter(p => Starfrontier.data(p.id).open));
  return list;
}
function unifiedMapPlanets() {
  const list = Kostraniya.mapPlanets().slice();
  if (Stellar.data().open || Stellar.data().launched) list.push(STELLAR_PLANET);
  if (Homeland.data().open) list.push(HOMELAND_PLANET);
  if (Starfrontier.data().open) list.push(...STARFRONTIER_PLANETS.filter(p => Starfrontier.data(p.id).open));
  return Array.from(new Map(list.map(p => [p.id, p])).values());
}
function nextMapAwaken() {
  if (Mirror.available() && !Mirror.data().open) return 'mirrorAwaken';
  if (Storm.available() && !Storm.data().open) return 'stormAwaken';
  if (Wanderer.available() && !Wanderer.data().open) return 'wandererAwaken';
  if (Stellar.available() && !Stellar.data().open) return 'stellarAwaken';
  if (Invisible.available() && !Invisible.data().open) return 'invisibleAwaken';
  if (Malyandria.available() && !Malyandria.data().open) return 'malyandriaAwaken';
  if (Mermaid.available() && !Mermaid.data().open) return 'mermaidAwaken';
  if (Kostraniya.available() && !Kostraniya.data().open) return 'kostraniyaAwaken';
  if (Homeland.available() && !Homeland.data().open) return 'homelandAwaken';
  if (Starfrontier.available() && !Starfrontier.data().open) return 'starfrontierAwaken';
  if (Starfrontier.beyondAvailable() && !Starfrontier.data().beyondOpen) return 'starfrontierBeyondAwaken';
  if (Constellation.available() && !Constellation.data().seen) return 'constellationAwaken';
  return '';
}
function mapStoryBlock(p) {
  if (p.secret) return Mirror.data();
  if (p.storm) return Storm.data();
  if (p.wanderer) return Wanderer.data();
  if (p.stellar) return Stellar.data();
  if (p.invisible) return Invisible.data();
  if (p.malyandria) return Malyandria.data();
  if (p.mermaid) return Mermaid.data();
  if (p.kostraniya) return Kostraniya.data();
  if (p.homeland) return Homeland.data();
  if (p.frontier) return Starfrontier.data(p.id);
  return null;
}
function mapStoryCount(p) {
  if (p.secret) return Mirror.count();
  if (p.storm) return Storm.count();
  if (p.wanderer) return Wanderer.count();
  if (p.stellar) return Stellar.count();
  if (p.invisible) return Invisible.count();
  if (p.malyandria) return Malyandria.count();
  if (p.mermaid) return Mermaid.count();
  if (p.kostraniya) return Kostraniya.count();
  if (p.homeland) return Homeland.count();
  if (p.frontier) return Starfrontier.count(p.id);
  return 0;
}

G.scenes.map = {
  enter(args) {
    args = args || {};
    this.reveal = args.reveal && S.data.unlocked.includes(args.reveal) ? args.reveal : null;
    this.revealK = this.reveal ? 0 : 1;
    this.travel = null;
    this.gesture = null; this.pinch = null; this.suppressClick = false;
    this.touches = new Map();
    Wanderer.moveOnMap();
    const current = mapPosition(S.data.planet) || mapPosition('nyam');
    this.ship = { x: current[0], y: current[1] - 96, rot: 0 };
    this.overview = this.overviewCamera();
    this.camera = Object.assign({}, this.overview);
    if (this.reveal && mapPosition(this.reveal)) {
      const p = mapPosition(this.reveal);
      this.camera.x = p[0]; this.camera.y = p[1]; this.camera.scale = 0.58;
      this.clampCamera();
    }
    UI.homeButton(this);
    UI.add(this, { x: 170, y: 665, w: 250, h: 62, label: 'Приключения', icon: 'memory', iconX: -94, fontSize: 22, color: '#ff7eb6', onTap: () => { Voice.stop(); G.go('adventures'); } });
    UI.add(this, { x: 480, y: 665, w: 330, h: 62, label: 'Ракетная лаборатория', icon: 'rocket', iconX: -133, fontSize: 21, color: '#ff9a3c', pulse: true,
      onTap: () => { Voice.stop(); G.go('workshopSlots'); } });
    UI.add(this, { x: 800, y: 665, w: 270, h: 62, label: 'Орбиты', icon: 'galaxy', iconX: -88, fontSize: 23, color: '#41d982', hidden: !Constellation.data().completed,
      onTap: () => { Voice.stop(); G.go('sandboxHub'); } });
    UI.add(this, { x: 1090, y: 665, w: 280, h: 62, label: 'Прочная ракета: ' + Stellar.data().parts + ' / 20', icon: 'rocket', iconX: -111, fontSize: 19, color: '#8f6cf2', pulse: Stellar.data().built, hidden: !(Stellar.data().open && !Stellar.data().launched),
      onTap: () => { Voice.stop(); G.go('stellarWorkshop'); } });
    UI.add(this, { x: 1060, y: 615, r: 22, label: '+', fontSize: 26, color: '#397bc5', onTap: () => this.zoomAt(MAP_VIEW.cx, MAP_VIEW.cy, 1.35) });
    UI.add(this, { x: 1125, y: 615, r: 22, label: '−', fontSize: 26, color: '#66558f', onTap: () => this.zoomAt(MAP_VIEW.cx, MAP_VIEW.cy, 1 / 1.35) });
    UI.add(this, { x: 1190, y: 615, r: 22, icon: 'galaxy', color: '#38d6c3', onTap: () => this.resetCamera() });

    const awakening = nextMapAwaken();
    if (awakening) {
      G.wait(awakening === 'constellationAwaken' ? 0.8 : 0.6, () => { if (G.scene === this) G.go(awakening); });
      return;
    }
    if (this.reveal) {
      const np = PLANET_BY_ID[this.reveal];
      Sound.magic();
      Voice.say('Новый мир: ' + np.name + '! Коснись его солнечной системы, чтобы полететь.');
      G.tween(this, { revealK: 1 }, 2.5, G.ease.inOutQuad, () => {
        Sound.chime(1.2);
        const s = this.worldToScreen(...mapPosition(np.id));
        G.burst(s.x, s.y, { kind: 'star', n: 30, speed: 300 });
      });
    } else Voice.say('Вся галактика на одной карте. Двигай её, приближай и выбирай солнечную систему.');
  },
  fitScale() { return Math.min((MAP_VIEW.w - 34) / MAP_WORLD.w, (MAP_VIEW.h - 34) / MAP_WORLD.h); },
  overviewCamera() {
    const points = unifiedMapPlanets().map(p => mapPosition(p.id)).filter(Boolean);
    if (Constellation.available()) points.push(MAP_CONSTELLATION_POS);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const left = Math.min(...xs) - 250, right = Math.max(...xs) + 330;
    const top = Math.min(...ys) - 250, bottom = Math.max(...ys) + 190;
    const scale = Math.max(this.fitScale(), Math.min(0.72, (MAP_VIEW.w - 40) / (right - left), (MAP_VIEW.h - 40) / (bottom - top)));
    return { x: (left + right) / 2, y: (top + bottom) / 2, scale };
  },
  clampScale(v) { return M.clamp(v, this.fitScale(), 2.4); },
  clampCamera() {
    if (!this.camera) return;
    const c = this.camera, s = c.scale, hw = MAP_VIEW.w / (2 * s), hh = MAP_VIEW.h / (2 * s), margin = 80;
    const overview = this.overview || { x: MAP_WORLD.w / 2, y: MAP_WORLD.h / 2 };
    c.x = hw >= MAP_WORLD.w / 2 ? overview.x : M.clamp(c.x, hw - margin, MAP_WORLD.w - hw + margin);
    c.y = hh >= MAP_WORLD.h / 2 ? overview.y : M.clamp(c.y, hh - margin, MAP_WORLD.h - hh + margin);
  },
  resetCamera() {
    if (this.travel) return;
    this.overview = this.overviewCamera();
    Object.assign(this.camera, this.overview);
    this.clampCamera();
    this.gesture = null; this.pinch = null; Sound.whoosh();
  },
  worldToScreen(x, y) {
    const c = this.camera;
    return { x: MAP_VIEW.cx + (x - c.x) * c.scale, y: MAP_VIEW.cy + (y - c.y) * c.scale };
  },
  screenToWorld(x, y) {
    const c = this.camera;
    return { x: c.x + (x - MAP_VIEW.cx) / c.scale, y: c.y + (y - MAP_VIEW.cy) / c.scale };
  },
  inMap(x, y) { return x >= MAP_VIEW.x && x <= MAP_VIEW.x + MAP_VIEW.w && y >= MAP_VIEW.y && y <= MAP_VIEW.y + MAP_VIEW.h; },
  zoomAt(x, y, factor) {
    if (this.travel) return;
    const before = this.screenToWorld(x, y), old = this.camera.scale;
    this.camera.scale = this.clampScale(old * factor);
    this.camera.x = before.x - (x - MAP_VIEW.cx) / this.camera.scale;
    this.camera.y = before.y - (y - MAP_VIEW.cy) / this.camera.scale;
    this.clampCamera();
  },
  wheel(x, y, delta) {
    if (this.travel || !this.inMap(x, y)) return false;
    this.zoomAt(x, y, Math.exp(-M.clamp(delta, -300, 300) * 0.0015));
    return true;
  },
  pdown(id, x, y) {
    if (this.travel || !this.inMap(x, y)) return;
    if (!this.touches.size) { this.suppressClick = false; this.pinch = null; }
    this.touches.set(id, { x, y });
    if (this.touches.size === 2) {
      const q = Array.from(this.touches.values()), cx = (q[0].x + q[1].x) / 2, cy = (q[0].y + q[1].y) / 2;
      const w = this.screenToWorld(cx, cy);
      this.pinch = { dist: Math.max(10, Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y)), scale: this.camera.scale, wx: w.x, wy: w.y };
      this.gesture = null; this.suppressClick = true;
    }
  },
  pmove(id, x, y) {
    if (!this.touches || !this.touches.has(id)) return;
    this.touches.set(id, { x, y });
    if (!this.pinch || this.touches.size < 2) return;
    const q = Array.from(this.touches.values()), cx = (q[0].x + q[1].x) / 2, cy = (q[0].y + q[1].y) / 2;
    const dist = Math.max(10, Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y));
    this.camera.scale = this.clampScale(this.pinch.scale * dist / this.pinch.dist);
    this.camera.x = this.pinch.wx - (cx - MAP_VIEW.cx) / this.camera.scale;
    this.camera.y = this.pinch.wy - (cy - MAP_VIEW.cy) / this.camera.scale;
    this.clampCamera(); this.suppressClick = true;
  },
  pup(id) {
    if (!this.touches) return;
    this.touches.delete(id);
    if (this.pinch && this.touches.size < 2) { this.pinch = null; this.gesture = null; this.suppressClick = true; }
  },
  down(x, y) {
    if (this.travel || this.pinch || !this.inMap(x, y)) return;
    this.gesture = { sx: x, sy: y, lx: x, ly: y, moved: false };
  },
  move(x, y) {
    const g = this.gesture;
    if (!g || this.travel || this.pinch) return;
    const dx = x - g.lx, dy = y - g.ly;
    if (Math.hypot(x - g.sx, y - g.sy) > 8) g.moved = true;
    if (g.moved) {
      this.camera.x -= dx / this.camera.scale; this.camera.y -= dy / this.camera.scale;
      this.clampCamera();
    }
    g.lx = x; g.ly = y;
  },
  up(x, y) {
    const g = this.gesture;
    if (this.suppressClick) {
      this.gesture = null;
      if (!this.touches.size) this.suppressClick = false;
      return;
    }
    this.gesture = null;
    if (!g || g.moved || this.travel || this.pinch) return;
    this.activateAt(x, y);
  },
  activateAt(x, y) {
    const awakening = nextMapAwaken();
    if (awakening) { G.go(awakening); return; }
    if (Constellation.available()) {
      const s = this.worldToScreen(...MAP_CONSTELLATION_POS);
      if (Math.hypot(x - s.x, y - s.y) < Math.max(42, 120 * this.camera.scale)) {
        G.go(Constellation.data().seen ? 'friendsConstellation' : 'constellationAwaken'); return;
      }
    }
    const planets = unifiedMapPlanets();
    for (let i = planets.length - 1; i >= 0; i--) {
      const p = planets[i], s = this.worldToScreen(...mapPosition(p.id));
      if (Math.hypot(x - s.x, y - s.y) >= Math.max(38, 72 * this.camera.scale)) continue;
      if (p.stellar && !Stellar.data().launched) { Voice.stop(); G.go('stellarWorkshop'); return; }
      if (!S.data.unlocked.includes(p.id)) {
        Sound.boing();
        const prev = PLANETS[p.order - 1];
        if (prev) Voice.say('Планета ' + p.name + ' пока закрыта. Собери ' + BEACON_GOAL + ' ' + prev.treatGen + ' на планете ' + prev.name + ' и зажги там маяк!');
        return;
      }
      if (p.id === S.data.planet) { G.go('home'); return; }
      this.fly(p); return;
    }
  },
  fly(p) {
    const target = mapPosition(p.id);
    this.travel = { from: { x: this.ship.x, y: this.ship.y }, to: { x: target[0], y: target[1] - 96 }, k: 0, p, snake: 0 };
    const mx = (this.ship.x + target[0]) / 2, my = (this.ship.y + target[1] - 96) / 2;
    const sx = Math.abs(this.ship.x - target[0]) + 520, sy = Math.abs(this.ship.y - target[1] + 96) + 420;
    const routeScale = this.clampScale(Math.min(this.camera.scale, MAP_VIEW.w / sx, MAP_VIEW.h / sy));
    G.tween(this.camera, { x: mx, y: my, scale: routeScale }, 0.8, G.ease.inOutQuad);
    Sound.whoosh();
    Voice.say(p.stellar ? 'Летим к Горячей звезде!' : p.homeland ? 'Летим на Шипляндию!' : p.frontier ? 'Летим на ' + p.name + '! Там нас ждёт ' + SF_CONFIG[p.id].short + '!' : 'Летим на планету ' + p.name + '!');
    G.wait(0.6, () => { if (this.travel) { this.travel.snake = 1; Sound.hiss(); } });
    G.tween(this.travel, { k: 1 }, 2.6, G.ease.inOutQuad, () => {
      S.data.planet = p.id; S.save(); Sound.preload();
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
  update(dt) {
    const tr = this.travel;
    if (tr) {
      const k = tr.k, x = M.lerp(tr.from.x, tr.to.x, k), y = M.lerp(tr.from.y, tr.to.y, k) - Math.sin(k * Math.PI) * 150;
      if (Math.hypot(x - this.ship.x, y - this.ship.y) > 0.5) this.ship.rot = Math.atan2(y - this.ship.y, x - this.ship.x) + Math.PI / 2;
      this.ship.x = x; this.ship.y = y;
      if (Math.random() < 0.5) {
        const s = this.worldToScreen(x, y);
        G.burst(s.x, s.y + 18, { kind: 'dot', n: 1, colors: ['#ffd23f', '#ff9a3c'], speed: 40, g: 0, life: 0.6, size: 8 });
      }
    }
    this.clampCamera();
  },
  drawRoute(ctx, from, to, color, k, strong) {
    const a = mapPosition(from), b = mapPosition(to);
    if (!a || !b) return;
    const s = this.camera.scale;
    ctx.save(); ctx.lineCap = 'round';
    ctx.setLineDash([10 / s, 14 / s]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.lineWidth = (strong ? 3 : 2) / s; ctx.strokeStyle = 'rgba(210,225,255,0.16)'; ctx.stroke();
    if (k > 0) {
      const ex = M.lerp(a[0], b[0], k), ey = M.lerp(a[1], b[1], k);
      ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(ex, ey);
      ctx.globalAlpha = strong ? 0.25 : 0.14; ctx.lineWidth = (strong ? 18 : 12) / s; ctx.strokeStyle = color; ctx.stroke();
      ctx.globalAlpha = strong ? 0.88 : 0.5; ctx.lineWidth = (strong ? 5 : 3) / s; ctx.strokeStyle = strong ? '#fff8d0' : color; ctx.stroke();
      if (k < 1) Art.sparkle(ctx, ex, ey, 18 / s, '#ffffff');
    }
    ctx.restore();
  },
  drawRoutes(ctx) {
    for (let i = 0; i < PLANETS.length - 1; i++) {
      const a = PLANETS[i], b = PLANETS[i + 1];
      let k = PS(a.id).beacon ? 1 : 0;
      if (this.reveal === b.id) k = this.revealK;
      this.drawRoute(ctx, a.id, b.id, a.beacon[0], k, this.reveal === b.id);
    }
    const story = [
      ['night', 'mirror', Mirror.data().open, '#c8fbff'],
      ['mirror', 'cvetlyandia', Storm.data().open, '#ff9ad5'],
      ['cvetlyandia', 'strannica', Wanderer.data().open, '#7ee8ff'],
      ['strannica', 'zvezda', Stellar.data().open, '#ffd23f'],
      ['zvezda', 'nevidimiya', Invisible.data().open, '#b8fff0'],
      ['nevidimiya', 'malyandria', Malyandria.data().open, '#ff9ad5'],
      ['malyandria', 'perliya', Mermaid.data().open, '#8ff5e8'],
      ['perliya', 'kostraniya', Kostraniya.data().open, '#ffb13b'],
      ['kostraniya', 'shipunland', Homeland.data().open, '#d8e88a'],
    ];
    for (const [a, b, open, color] of story) if (open) this.drawRoute(ctx, a, b, color, this.reveal === b ? this.revealK : 1, this.reveal === b);
    if (Starfrontier.data().open) {
      const first = [['shipunland', 'mertsaniya'], ['mertsaniya', 'topotuniya'], ['shipunland', 'lentosvetiya']];
      for (const [a, b] of first) if (Starfrontier.data(b).open) this.drawRoute(ctx, a, b, STARFRONTIER_BY_ID[b].beacon[0], this.reveal === b ? this.revealK : 1, this.reveal === b);
    }
    if (Starfrontier.data().beyondOpen) {
      const beyond = [['mertsaniya', 'ehoniya'], ['ehoniya', 'topotuniya'], ['lentosvetiya', 'chasoviya'], ['chasoviya', 'puhoviya']];
      for (const [a, b] of beyond) if (Starfrontier.data(b).open) this.drawRoute(ctx, a, b, STARFRONTIER_BY_ID[b].beacon[0], this.reveal === b ? this.revealK : 1, this.reveal === b);
    }
  },
  drawSun(ctx, x, y, color, t, phase) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.08 + phase);
    ctx.strokeStyle = color; ctx.globalAlpha = 0.38; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 31, Math.sin(a) * 31); ctx.lineTo(Math.cos(a) * 43, Math.sin(a) * 43); ctx.stroke(); }
    ctx.restore();
    Art.ell(ctx, x, y, 31, 31); ctx.fillStyle = Art.rg(ctx, x, y, 32, '#fff8c9', color, 0, 0); ctx.fill();
    Art.ell(ctx, x - 8, y - 9, 9, 7, 'rgba(255,255,255,0.55)');
  },
  drawWorldPlanet(ctx, p, x, y, r, t) {
    if (p.stellar) Stellar.star(ctx, x, y, r * 1.1, t, Stellar.data().finale || !PS(p.id).visited);
    else if (p.invisible) Invisible.planet(ctx, x, y, r, t);
    else if (p.malyandria) Malyandria.planet(ctx, x, y, r, t);
    else if (p.mermaid) Mermaid.planet(ctx, x, y, r, t);
    else if (p.kostraniya) Kostraniya.planet(ctx, x, y, r, t);
    else if (p.homeland) Homeland.planet(ctx, x, y, r, t);
    else if (p.frontier) Starfrontier.drawPlanet(ctx, p.id, x, y, r, t);
    else Depth.planet(ctx, x, y, r, p.sky[2], p.ground[1], ['nyam', 'ice', 'robo'].includes(p.id) ? 'rgba(255,240,200,0.7)' : null, t);
  },
  visibleWorld(x, y) {
    const s = this.worldToScreen(x, y);
    return s.x > MAP_VIEW.x - 180 && s.x < MAP_VIEW.x + MAP_VIEW.w + 180 && s.y > MAP_VIEW.y - 180 && s.y < MAP_VIEW.y + MAP_VIEW.h + 180;
  },
  drawSystem(ctx, p) {
    const pos = mapPosition(p.id); if (!pos || !this.visibleWorld(...pos)) return;
    const [x, y] = pos, t = G.t, open = S.data.unlocked.includes(p.id), current = p.id === S.data.planet;
    const revealing = this.reveal === p.id, alpha = revealing ? Math.max(0.08, this.revealK) : 1;
    const sunX = x - 122, sunY = y - 91, phase = (p.order || 0) * 0.71;
    ctx.save(); ctx.globalAlpha = alpha * (open ? 1 : 0.38);
    ctx.beginPath(); ctx.ellipse(sunX, sunY, 171, 116, 0.25, 0, Math.PI * 2);
    ctx.lineWidth = 2.2 / this.camera.scale; ctx.strokeStyle = open ? 'rgba(126,232,255,0.32)' : 'rgba(160,155,190,0.25)'; ctx.stroke();
    if (this.camera.scale > 0.42) {
      ctx.beginPath(); ctx.ellipse(sunX, sunY, 220, 151, 0.25, 0, Math.PI * 2);
      ctx.lineWidth = 1.5 / this.camera.scale; ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.stroke();
      const a = t * 0.09 + phase, bx = sunX + Math.cos(a) * 207, by = sunY + Math.sin(a) * 137;
      Art.planet(ctx, bx, by, 11, '#8ca5c8', '#465579');
    }
    this.drawSun(ctx, sunX, sunY, p.beacon ? p.beacon[0] : '#ffd23f', t, phase);
    const r = (p.wanderer ? 43 : 51) + (current ? 6 : 0);
    if (open) {
      ctx.save(); ctx.globalAlpha = alpha * (0.18 + Math.sin(t * 2 + phase) * 0.04);
      Art.ell(ctx, x, y, r * 1.75, r * 1.75); ctx.fillStyle = Art.rg(ctx, x, y, r * 1.75, p.sky[2], 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(x, y, 84, 48, -0.25, 0, Math.PI * 2);
    ctx.lineWidth = 1.5 / this.camera.scale; ctx.strokeStyle = 'rgba(255,255,255,0.23)'; ctx.stroke();
    this.drawWorldPlanet(ctx, p, x, y, r, t);
    const ma = t * 0.38 + phase, mx = x + Math.cos(ma) * 79, my = y + Math.sin(ma) * 43;
    Art.planet(ctx, mx, my, 9, '#e5edff', '#71809d');
    if (current) {
      ctx.beginPath(); ctx.arc(x, y, r + 14 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
      ctx.lineWidth = 4 / this.camera.scale; ctx.strokeStyle = '#8dff9a'; ctx.stroke();
    }
    if (open && this.camera.scale > 0.7) {
      const ds = dragonsOf(p.id); ds.forEach((d, i) => Art.dragon(ctx, x + 47 + i * 29, y + 40, 0.15, { kind: d.id, t: t + i }));
      if (p.frontier) Starfrontier.drawCharacter(ctx, p.id, x + 92, y + 85, 0.13, t, { happy: Starfrontier.data(p.id).finale });
      if (p.stellar && Stellar.data().met) Art.dragon(ctx, x + 105, y + 70, 0.22, { kind: 'luchik', t, happy: Stellar.data().finale });
    }
    ctx.restore();
  },
  drawConstellation(ctx) {
    if (!Constellation.available() || !this.visibleWorld(...MAP_CONSTELLATION_POS)) return;
    const [x, y] = MAP_CONSTELLATION_POS, cd = Constellation.data(), t = G.t;
    ctx.save(); if (!cd.completed) ctx.globalAlpha = 0.76 + Math.sin(t * 3) * 0.12;
    Art.ell(ctx, x, y, 124, 106, '#100b35'); ctx.lineWidth = 4 / this.camera.scale; ctx.strokeStyle = cd.completed ? '#ffd23f' : '#b8fff0'; ctx.stroke();
    Constellation.draw(ctx, x, y, 0.31, t, cd, false); ctx.restore();
  },
  statusFor(p) {
    if (p.stellar && !Stellar.data().launched) return 'Собери прочную ракету';
    if (!S.data.unlocked.includes(p.id)) return 'Планета пока закрыта';
    const d = mapStoryBlock(p);
    if (d) {
      if (d.finale) return PS(p.id).beacon ? 'Маяк сияет' : 'История завершена';
      if (d.met) return 'Задания: ' + mapStoryCount(p) + ' / 7';
      return 'Новый сигнал';
    }
    const ps = PS(p.id);
    return ps.beacon ? 'Маяк сияет' : 'Угощения: ' + Math.min(BEACON_GOAL, ps.earned || 0) + ' / ' + BEACON_GOAL;
  },
  drawLabels(ctx) {
    const scale = this.camera.scale, font = scale < 0.34 ? 14 : scale < 0.7 ? 17 : 20;
    ctx.save(); ctx.beginPath(); ctx.rect(MAP_VIEW.x, MAP_VIEW.y, MAP_VIEW.w, MAP_VIEW.h); ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 5;
    for (const p of unifiedMapPlanets()) {
      const pos = mapPosition(p.id); if (!this.visibleWorld(...pos)) continue;
      const s = this.worldToScreen(...pos), open = S.data.unlocked.includes(p.id), off = M.clamp(82 * scale, 32, 92);
      if (s.y + off < MAP_VIEW.y + 8 || s.y + off > MAP_VIEW.y + MAP_VIEW.h - 8) continue;
      UI.text(ctx, p.name, s.x, s.y + off, font, open ? '#ffffff' : '#aaa0c2', 'center', true);
      if (scale > 0.43) UI.text(ctx, this.statusFor(p), s.x, s.y + off + font + 5, Math.min(16, font - 2), open ? '#b8fff0' : '#9b90b5', 'center', false);
      if (!open) Art.icon(ctx, 'lock', s.x, s.y, scale < 0.4 ? 0.52 : 0.72);
      if (open && PS(p.id).beacon) Art.roundStar(ctx, s.x - 28, s.y - 28, scale < 0.4 ? 9 : 12, '#ffd23f', '#2a1650');
      if (p.id === S.data.planet && scale < 0.43) UI.text(ctx, 'Мы здесь', s.x, s.y + off + 18, 12, '#8dff9a', 'center', true);
    }
    if (Constellation.available()) {
      const s = this.worldToScreen(...MAP_CONSTELLATION_POS), cd = Constellation.data(), off = M.clamp(112 * scale, 38, 100);
      UI.text(ctx, cd.completed ? cd.name : 'Общий огонь друзей', s.x, s.y + off, font, '#fff3c0', 'center', true);
      if (scale > 0.43) UI.text(ctx, cd.completed ? 'Созвездие сохранено' : 'Новый общий финал', s.x, s.y + off + font + 5, 14, '#d8f5ff', 'center', false);
    }
    ctx.restore();
  },
  drawShip(ctx) {
    const sh = this.ship, tr = this.travel, s = this.worldToScreen(sh.x, sh.y), t = G.t;
    if (s.x < MAP_VIEW.x - 80 || s.x > MAP_VIEW.x + MAP_VIEW.w + 80 || s.y < MAP_VIEW.y - 100 || s.y > MAP_VIEW.y + MAP_VIEW.h + 100) return;
    ctx.save(); ctx.beginPath(); ctx.rect(MAP_VIEW.x, MAP_VIEW.y, MAP_VIEW.w, MAP_VIEW.h); ctx.clip();
    if (tr && tr.snake && !Egg.hatched()) {
      ctx.save(); ctx.translate(s.x, s.y + 30); ctx.rotate(sh.rot);
      const w = Math.sin(t * 8) * 6;
      ctx.beginPath(); ctx.moveTo(-5, 12); ctx.quadraticCurveTo(-22 + w, 29, -12 - w, 43);
      ctx.lineWidth = 7; ctx.strokeStyle = '#5b3a8c'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#d8e88a'; ctx.stroke(); ctx.restore();
    }
    Egg.ride(ctx, s.x, s.y + 30, 0.19, t, { flame: tr ? 1 : 0.3, rot: tr ? sh.rot : 0, pilot: true });
    ctx.restore();
  },
  draw(ctx) {
    const t = G.t, v = G.view;
    const g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#04021a'); g.addColorStop(1, '#1a0f4a');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Depth.layer(ctx, 0.18, () => Art.stars(ctx, 137, 90, t * 1.04));
    Depth.layer(ctx, 0.4, () => Art.stars(ctx, 211, 70, t * 1.08));
    Art.rr(ctx, MAP_VIEW.x, MAP_VIEW.y, MAP_VIEW.w, MAP_VIEW.h, 28); ctx.fillStyle = 'rgba(3,7,29,0.76)'; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(MAP_VIEW.x, MAP_VIEW.y, MAP_VIEW.w, MAP_VIEW.h); ctx.clip();
    ctx.translate(MAP_VIEW.cx, MAP_VIEW.cy); ctx.scale(this.camera.scale, this.camera.scale); ctx.translate(-this.camera.x, -this.camera.y);
    for (const [x, y, r, color] of [[700,350,620,'#ff7eb6'], [2700,800,760,'#4fb7ff'], [4500,1200,650,'#b07cff']]) {
      ctx.save(); ctx.globalAlpha = 0.1; Art.ell(ctx, x, y, r, r * 0.55); ctx.fillStyle = Art.rg(ctx, x, y, r, color, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore();
    }
    this.drawRoutes(ctx);
    for (const p of unifiedMapPlanets()) this.drawSystem(ctx, p);
    this.drawConstellation(ctx);
    ctx.restore();
    this.drawLabels(ctx); this.drawShip(ctx);
    Art.rr(ctx, MAP_VIEW.x, MAP_VIEW.y, MAP_VIEW.w, MAP_VIEW.h, 28); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(126,232,255,0.34)'; ctx.stroke();
    UI.text(ctx, 'Карта галактики', 640, 52, 38, '#ffd6f0', 'center', true);
    UI.text(ctx, unifiedMapPlanets().length + ' миров • единая схема', 1080, 55, 17, '#b8fff0', 'right', false);
    UI.text(ctx, 'Двигай карту • щипок или колесико — масштаб • коснись планеты', 640, 617, 18, '#d8f5ff', 'center', false);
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
