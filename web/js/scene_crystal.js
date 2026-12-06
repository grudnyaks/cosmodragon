// Кристальный поток: поворачивай кристаллы и проводи звёздный свет к дракончику.
// Сохранённый ключ crystal продолжает статистику прежней сцены без музыкального повторения.
'use strict';
(function () {
  const TAU = Math.PI * 2, N = 1, E = 2, S = 4, W = 8;
  const PATHS = [
    [[1, 0], [1, 1], [0, 1], [0, 2], [0, 3], [1, 3], [1, 4]],
    [[2, 0], [2, 1], [1, 1], [1, 2], [0, 2], [0, 3], [0, 4]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [1, 2], [1, 3], [0, 3], [0, 4]],
  ];
  const rotMask = (m, r) => { for (let i = 0; i < r; i++) m = ((m << 1) & 15) | ((m >> 3) & 1); return m; };
  const bitBetween = (a, b) => b[0] < a[0] ? N : b[0] > a[0] ? S : b[1] > a[1] ? E : W;
  const cellXY = (r, c) => [360 + c * 140, 250 + r * 140];

  G.scenes.crystal = {
    enter() {
      this.lvl = GL('crystal'); this.round = 0; this.score = 0; this.won = false;
      this.dr = buddy(); this.flow = 0; this.phase = 'build';
      UI.homeButton(this);
      this.again = UI.add(this, { x: 640, y: 170, r: 58, icon: 'replay', color: '#41d982', pulse: true, hidden: true, onTap: () => G.go('crystal') });
      this.makeRound();
      Voice.say('Поворачивай кристаллы! Соедини луч от звезды с дракончиком. Здесь три коротких дорожки.');
    },
    makeRound() {
      this.path = PATHS[this.round % PATHS.length];
      this.tiles = [];
      for (let i = 0; i < this.path.length; i++) {
        const p = this.path[i];
        let mask = 0;
        if (i === 0) mask |= W; else mask |= bitBetween(p, this.path[i - 1]);
        if (i === this.path.length - 1) mask |= E; else mask |= bitBetween(p, this.path[i + 1]);
        this.tiles.push({ r: p[0], c: p[1], mask, rot: M.ri(0, 3), glow: 0 });
      }
      if (this.solved()) this.tiles[0].rot = (this.tiles[0].rot + 1) % 4;
      this.phase = 'build'; this.flow = 0;
    },
    mask(t) { return rotMask(t.mask, t.rot); },
    solved() { return this.tiles.every(t => this.mask(t) === t.mask); },
    down(x, y) {
      if (this.phase !== 'build' || this.won) return;
      for (const t of this.tiles) {
        const [px, py] = cellXY(t.r, t.c);
        if (Math.abs(x - px) < 58 && Math.abs(y - py) < 58) {
          t.rot = (t.rot + 1) % 4; t.glow = 1; Sound.pop(1.05 + this.round * 0.1);
          G.burst(px, py, { kind: 'star', n: 4, speed: 80, size: 8, colors: ['#7ee8ff', '#fff3a0'] });
          if (this.solved()) this.startFlow();
          return;
        }
      }
    },
    startFlow() {
      this.phase = 'flow'; this.flow = 0; Sound.magic();
      Voice.say(M.pick(['Дорожка готова! Звёздный свет побежал!', 'Получилось! Смотри на искру!', 'Все кристаллы соединены!']));
      G.tween(this, { flow: 1 }, 1.2 + this.path.length * 0.18, G.ease.inOutQuad, () => {
        this.score++;
        if (this.score >= 3) this.win();
        else G.wait(0.8, () => { this.round++; this.makeRound(); });
      });
    },
    flowPoint() {
      const pts = [[150, cellXY(...this.path[0])[1]]];
      for (const p of this.path) pts.push(cellXY(...p));
      pts.push([1090, cellXY(...this.path[this.path.length - 1])[1]]);
      const k = M.clamp(this.flow, 0, 0.9999) * (pts.length - 1), i = Math.floor(k), f = k - i;
      return [M.lerp(pts[i][0], pts[i + 1][0], f), M.lerp(pts[i][1], pts[i + 1][1], f)];
    },
    win() {
      if (this.won) return;
      this.won = true; GW('crystal'); Sound.win(); Sound.purr(1.5, { dragon: this.dr }); UI.reward(6, 640, 390);
      for (let i = 0; i < 3; i++) setTimeout(() => G.burst(M.rnd(250, 1050), M.rnd(150, 400), { kind: 'confetti', n: 28, speed: 350 }), i * 220);
      Voice.say('Ура! Три звёздных потока дошли до дракончика! Ты настоящий хранитель кристаллов!');
      setTimeout(() => { if (G.scene === this) this.again.hidden = false; }, 1400);
    },
    update(dt) { for (const t of this.tiles || []) t.glow = Math.max(0, t.glow - dt * 2); },
    draw(ctx) {
      const t = G.t;
      World.bg(ctx, t, { noDecor: true, noBeacon: true });
      ctx.save(); ctx.fillStyle = 'rgba(18,12,60,0.35)'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore();
      // Пустые клетки помогают читать сетку, но интерактивны только кристаллы на пути.
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
        const [x, y] = cellXY(r, c); Art.rr(ctx, x - 54, y - 54, 108, 108, 25); ctx.fillStyle = 'rgba(80,80,150,0.22)'; ctx.fill();
      }
      for (const tile of this.tiles) {
        const [x, y] = cellXY(tile.r, tile.c), mask = this.mask(tile), ok = this.phase !== 'build';
        Art.rr(ctx, x - 53, y - 53, 106, 106, 24); ctx.fillStyle = ok ? 'rgba(255,240,150,0.3)' : 'rgba(80,120,190,0.52)'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = tile.glow ? '#ffffff' : '#9adfff'; ctx.stroke();
        ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 15; ctx.strokeStyle = ok ? '#fff3a0' : '#78b8e8';
        for (const [bit, dx, dy] of [[N, 0, -1], [E, 1, 0], [S, 0, 1], [W, -1, 0]]) if (mask & bit) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 68, y + dy * 68); ctx.stroke(); }
        ctx.restore();
        Art.crystal(ctx, x, y + 28, 0.45 + tile.glow * 0.05, ok ? '#fff3a0' : '#7ee8ff');
      }
      const [sy] = cellXY(...this.path[0]), ey = cellXY(...this.path[this.path.length - 1])[1];
      Art.roundStar(ctx, 145, sy, 38 + Math.sin(t * 4) * 3, '#fff3a0', '#2a1650');
      Art.dragon(ctx, 1110, ey + 95, 0.38, { kind: this.dr, t, happy: this.won || this.phase === 'flow', look: -1 });
      if (this.phase === 'flow' || this.won) {
        const [fx, fy] = this.flowPoint(); Art.roundStar(ctx, fx, fy, 22 + Math.sin(t * 9) * 4, '#ffffff', '#ffb23a');
      }
      MG.bar(ctx, this.score / 3, 'Дорожки: ' + this.score + ' / 3', '#7ee8ff');
      MG.hint(ctx, this.phase === 'build' ? 'Нажимай на кристаллы — поворачивай луч' : 'Свет летит к дракончику!', 104);
      if (this.won && !this.again.hidden) UI.text(ctx, 'Ещё раз?', 640, 150, 40, '#fff', 'center', true);
    },
    drawTop(ctx) { UI.drawCounterTopRight(ctx); },
  };
})();
