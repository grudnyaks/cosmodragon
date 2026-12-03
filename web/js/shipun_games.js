// Три самостоятельные игры пещеры Шипуна. Ошибки не отбирают прогресс и сюжетные ключи.
'use strict';
(function () {
  const ell = Art.ell, LINE = '#2a1650';
  function snakeFace(ctx, x, y, r, dir, t) {
    ell(ctx, x, y, r, r * 0.85, '#8f6cf2'); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
    const ex = dir.x * 5, ey = dir.y * 5;
    for (const side of [-1, 1]) { ell(ctx, x + side * r * 0.35 + ex, y - r * 0.25 + ey, r * 0.2, r * 0.25, '#fff'); ell(ctx, x + side * r * 0.35 + ex * 1.3, y - r * 0.22 + ey, r * 0.08, r * 0.12, '#221438'); }
    ctx.beginPath(); ctx.arc(x + ex, y + r * 0.22 + ey, r * 0.28, 0.15, Math.PI - 0.15); ctx.lineWidth = 3; ctx.strokeStyle = LINE; ctx.stroke();
    Art.sparkle(ctx, x - r * 0.4, y - r * 0.55, r * 0.2, '#ffffff', 0.8);
  }
  function arrow(ctx, x, y, dir, color) {
    ell(ctx, x, y, 46, 46, color || '#8f6cf2'); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
    const a = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir];
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(-8, -20); ctx.lineTo(-8, 20); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  }

  const CELL = 60, COLS = 16, ROWS = 7, OX = 160, OY = 135;
  MG.game('shipunSnake', {
    lair: true,
    icon(ctx) { ctx.beginPath(); ctx.moveTo(-30, 20); ctx.quadraticCurveTo(30, 45, 25, 0); ctx.quadraticCurveTo(15, -35, -10, -10); ctx.lineWidth = 16; ctx.strokeStyle = '#b9a8ff'; ctx.stroke(); snakeFace(ctx, -10, -12, 18, { x: 1, y: 0 }, 0); },
    init() { this.goal = 7; this.body = []; this.dir = { x: 1, y: 0 }; this.stepT = 0; this.food = { x: 11, y: 3 }; this.resetBody(); },
    resetBody() { this.body = [{ x: 5, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 3 }, { x: 2, y: 3 }]; this.dir = { x: 1, y: 0 }; this.stepT = 0; },
    say: 'Это змейка Шипуна! Выбирай направление кнопками или касанием поля. Собери семь светящихся ягод. Если Шипун свернётся в клубок, он просто начнёт с края, а ягоды сохранятся.',
    turn(x, y) {
      if (this.dir.x === -x && this.dir.y === -y) return;
      this.dir = { x, y }; Sound.pop(1.1);
    },
    down(x, y) {
      const controls = [[640, 555, 0, -1], [640, 655, 0, 1], [535, 615, -1, 0], [745, 615, 1, 0]];
      for (const c of controls) if (Math.hypot(x - c[0], y - c[1]) < 60) { this.turn(c[2], c[3]); return; }
      const h = this.body[0], hx = OX + h.x * CELL, hy = OY + h.y * CELL, dx = x - hx, dy = y - hy;
      if (Math.abs(dx) > Math.abs(dy)) this.turn(dx > 0 ? 1 : -1, 0); else this.turn(0, dy > 0 ? 1 : -1);
    },
    placeFood() {
      do { this.food = { x: M.ri(0, COLS - 1), y: M.ri(0, ROWS - 1) }; } while (this.body.some(b => b.x === this.food.x && b.y === this.food.y));
    },
    tick(dt) {
      this.stepT += dt; const speed = Math.max(0.17, 0.29 - this.score * 0.009);
      if (this.stepT < speed) return; this.stepT = 0;
      const h = this.body[0], n = { x: h.x + this.dir.x, y: h.y + this.dir.y };
      if (n.x < 0 || n.x >= COLS || n.y < 0 || n.y >= ROWS || this.body.some(b => b.x === n.x && b.y === n.y)) {
        Sound.hiss(); Voice.say('Шипун свернулся в клубочек и снова готов ползти! Собранные ягоды остаются.'); this.resetBody(); return;
      }
      this.body.unshift(n);
      if (n.x === this.food.x && n.y === this.food.y) {
        this.score++; Sound.chime(0.8 + this.score * 0.08); G.burst(OX + n.x * CELL, OY + n.y * CELL, { kind: 'star', n: 12, speed: 150 });
        if (this.score >= this.goal) { this.win('Семь светящихся ягод! Шипун вырос, довольно шипит и делится сокровищами.'); return; }
        this.placeFood();
      } else this.body.pop();
    },
    render(ctx, t) {
      Art.rr(ctx, OX - 42, OY - 42, (COLS - 1) * CELL + 84, (ROWS - 1) * CELL + 84, 35); ctx.fillStyle = 'rgba(20,12,55,0.58)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#8f6cf2'; ctx.stroke();
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((x + y) % 2 === 0) { ctx.save(); ctx.globalAlpha = 0.08; ell(ctx, OX + x * CELL, OY + y * CELL, 25, 25, '#ffffff'); ctx.restore(); }
      const fx = OX + this.food.x * CELL, fy = OY + this.food.y * CELL;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ell(ctx, fx + Math.cos(a) * 12, fy + Math.sin(a) * 12, 10, 10, i % 2 ? '#ff7eb6' : '#ff4f88'); } Art.sparkle(ctx, fx, fy - 25, 11, '#ffffff');
      const pts = this.body.map(b => [OX + b.x * CELL, OY + b.y * CELL]);
      ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 45; ctx.strokeStyle = LINE; ctx.stroke(); ctx.lineWidth = 35; ctx.strokeStyle = '#8f6cf2'; ctx.stroke();
      for (let i = this.body.length - 1; i >= 1; i--) { ell(ctx, pts[i][0], pts[i][1], 15, 15, i % 2 ? '#b9a8ff' : '#8f6cf2'); }
      snakeFace(ctx, pts[0][0], pts[0][1], 28, this.dir, t);
      arrow(ctx, 640, 555, 'up', '#38d6c3'); arrow(ctx, 640, 655, 'down', '#38d6c3'); arrow(ctx, 535, 615, 'left', '#38d6c3'); arrow(ctx, 745, 615, 'right', '#38d6c3');
      MG.bar(ctx, this.score / this.goal, 'Светящиеся ягоды: ' + this.score + ' / ' + this.goal, '#b07cff');
    },
  });

  const HOLES = [[245, 255], [640, 225], [1035, 255], [245, 505], [640, 475], [1035, 505]];
  MG.game('shipunCatch', {
    lair: true,
    icon(ctx) { ell(ctx, 0, 24, 35, 13, '#24133f'); Art.serpentCoil(ctx, 0, 34, 0.22, 0, { friend: true }); },
    init() { this.goal = 8; this.hole = M.ri(0, 5); this.clock = 0; this.happy = 0; },
    say: 'Шипун играет в прятки в шести норках. Коснись его, когда он выглянет! Восемь находок — и победа. Если промахнулся, ничего страшного: играем дальше.',
    tick(dt) { this.clock += dt; this.happy = Math.max(0, this.happy - dt); if (this.clock > 1.8) { this.clock = 0; let n = M.ri(0, 5); if (n === this.hole) n = (n + 1) % 6; this.hole = n; Sound.hiss(); } },
    down(x, y) {
      for (let i = 0; i < HOLES.length; i++) if (Math.hypot(x - HOLES[i][0], y - HOLES[i][1]) < 105) {
        if (i !== this.hole) { Sound.boing(); Voice.say('Шшш! Здесь сейчас пусто. Посмотри, из какой норки выглядывает Шипун.'); return; }
        this.score++; this.happy = 0.5; this.clock = 0; Sound.chime(0.85 + this.score * 0.07); G.burst(x, y - 60, { kind: 'star', n: 14, speed: 160 });
        if (this.score >= this.goal) { this.win('Восемь раз пойман! Шипун сдаётся, хохочет и признаёт тебя главным искателем пещеры.'); return; }
        let n = M.ri(0, 5); if (n === this.hole) n = (n + 2) % 6; this.hole = n; return;
      }
    },
    render(ctx, t) {
      for (let i = 0; i < HOLES.length; i++) {
        const p = HOLES[i]; ell(ctx, p[0], p[1] + 38, 105, 40, '#1a1030'); ell(ctx, p[0], p[1] + 33, 83, 26, '#43265f');
        if (i === this.hole) {
          Art.serpentCoil(ctx, p[0], p[1] + 83, 0.43 + Math.sin(t * 4) * 0.008, t, { friend: true, open: this.happy > 0 });
          Art.sparkle(ctx, p[0] + 70, p[1] - 85, 15, '#ffd23f', 0.8);
        }
      }
      MG.bar(ctx, this.score / this.goal, 'Шипун найден: ' + this.score + ' / ' + this.goal, '#ff7eb6'); MG.hint(ctx, 'Коснись фиолетового Шипуна', 102);
    },
  });

  const COIL_X = [350, 640, 930];
  MG.game('shipunKeys', {
    lair: true,
    icon(ctx) { Art.serpentCoil(ctx, 0, 35, 0.22, 0, { friend: true }); Art.icon(ctx, 'key', 20, -24, 0.65, 0); },
    init() { this.goal = 5; this.target = 0; this.startRound(); },
    startRound() {
      this.phase = 'show'; this.clock = 0; this.target = M.ri(0, 2); this.coilX = COIL_X.slice(); this.moving = []; this.swapCount = 0; this.reveal = false;
    },
    say: 'Шипун спрятал золотой ключик в одном из трёх своих клубков. Запомни, где ключ. Клубки трижды поменяются местами — найди нужный! Пять ключей принесут победу.',
    beginSwap() {
      let a = M.ri(0, 2), b = M.ri(0, 2); if (a === b) b = (b + 1) % 3;
      this.moving = [a, b]; this.from = [this.coilX[a], this.coilX[b]]; this.to = [this.coilX[b], this.coilX[a]]; this.clock = 0; this.phase = 'shuffle';
    },
    tick(dt) {
      this.clock += dt;
      if (this.phase === 'show' && this.clock > 2.1) this.beginSwap();
      else if (this.phase === 'shuffle') {
        const k = Math.min(1, this.clock / 0.58), a = this.moving[0], b = this.moving[1];
        this.coilX[a] = M.lerp(this.from[0], this.to[0], k); this.coilX[b] = M.lerp(this.from[1], this.to[1], k);
        if (k >= 1) {
          this.swapCount++; this.moving = [];
          if (this.swapCount >= 3) { this.phase = 'guess'; this.clock = 0; Voice.say('Где же теперь золотой ключик? Выбери клубок!'); }
          else this.beginSwap();
        }
      } else if (this.phase === 'reveal' && this.clock > 1.4) this.startRound();
    },
    down(x, y) {
      if (this.phase !== 'guess' || y < 200) return;
      for (let i = 0; i < 3; i++) if (Math.abs(x - this.coilX[i]) < 125) {
        if (i === this.target) {
          this.score++; this.phase = 'reveal'; this.reveal = true; this.clock = 0; Sound.magic(); G.burst(this.coilX[i], 320, { kind: 'star', n: 24, speed: 210 });
          if (this.score >= this.goal) { this.win('Пять хитрых ключей найдены! Шипун больше не сможет спрятать их от такого внимательного космонавта.'); return; }
        } else {
          this.phase = 'reveal'; this.reveal = true; this.clock = 0; Sound.boing(); Voice.say('Шипун показывает правильный клубок. Запомним ещё раз — собранные ключи не пропадут!');
        }
        return;
      }
    },
    render(ctx, t) {
      for (let i = 0; i < 3; i++) {
        const moving = this.moving.includes(i), hop = moving ? Math.sin(Math.min(1, this.clock / 0.58) * Math.PI) * 110 : 0;
        const x = this.coilX[i], y = 490 - hop;
        ell(ctx, x, 535, 115, 25, 'rgba(20,10,45,0.5)');
        Art.serpentCoil(ctx, x, y, 0.55, t + i, { friend: true, open: moving });
        if ((this.phase === 'show' || this.phase === 'reveal') && i === this.target) {
          ell(ctx, x, y - 200, 48, 48, '#fff3a0'); Art.icon(ctx, 'key', x, y - 200, 1.05, t); Art.sparkle(ctx, x + 45, y - 235, 15, '#ffffff');
        }
      }
      MG.bar(ctx, this.score / this.goal, 'Найдено ключей: ' + this.score + ' / ' + this.goal, '#ffd23f');
      MG.hint(ctx, this.phase === 'show' ? 'Запомни клубок с ключом' : this.phase === 'shuffle' ? 'Следи за клубками' : this.phase === 'guess' ? 'Где спрятался ключ?' : 'Вот где был ключ!', 102);
    },
  });
})();
