// Семь игр Зазеркалья и отдельная зеркальная игра вдвоём.
'use strict';
(function () {
  const TAU = Math.PI * 2, ell = Art.ell, LINE = '#2a1650';
  const MX = x => 1280 - x;
  function split(ctx) {
    ctx.save(); ctx.setLineDash([8, 12]); ctx.beginPath(); ctx.moveTo(640, 115); ctx.lineTo(640, 630); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke(); ctx.restore();
    Art.sparkle(ctx, 640, 150, 15, '#ffffff'); Art.sparkle(ctx, 640, 600, 15, '#ffffff');
  }
  function mirrorIcon(ctx) { Art.rr(ctx, -8, -34, 16, 68, 7); ctx.fillStyle = '#d8fbff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = LINE; ctx.stroke(); Art.roundStar(ctx, -25, 0, 13, '#ffd23f', LINE); Art.roundStar(ctx, 25, 0, 13, '#ff9ad5', LINE); }

  // 1. Маршрут: следующую клетку можно выбрать в мире или в отражении.
  const ROUTE = [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0], [4, 0]];
  MG.game('mirrorpath', {
    icon: mirrorIcon,
    init() { this.step = 0; },
    say: 'Пройди по звёздной дорожке. Нажимай на следующую клетку слева или на её отражение справа!',
    cellPos(c, r, right) { const x = 190 + c * 105; return [right ? MX(x) : x, 250 + r * 120]; },
    down(x, y) {
      const next = ROUTE[this.step + 1]; if (!next) return;
      for (const right of [false, true]) {
        const [px, py] = this.cellPos(next[0], next[1], right);
        if (Math.hypot(x - px, y - py) < 50) {
          this.step++; this.score = this.step; Sound.chime(0.8 + this.step * 0.09); G.burst(px, py, { kind: 'star', n: 8, speed: 130 });
          if (this.step === ROUTE.length - 1) this.win('Дорожка и её отражение совпали! Первый блик найден!');
          return;
        }
      }
      Sound.boing(); Voice.say('Выбери клетку рядом с последней звёздой. Можно нажать на её отражение!');
    },
    render(ctx, t) {
      split(ctx);
      for (const right of [false, true]) {
        ctx.save(); ctx.globalAlpha = right ? 0.75 : 1;
        ctx.beginPath(); ROUTE.forEach(([c, r], i) => { const [x, y] = this.cellPos(c, r, right); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.lineWidth = 9; ctx.strokeStyle = '#5965a8'; ctx.stroke();
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
          const [x, y] = this.cellPos(c, r, right), idx = ROUTE.findIndex(q => q[0] === c && q[1] === r);
          Art.rr(ctx, x - 40, y - 40, 80, 80, 22); ctx.fillStyle = idx >= 0 && idx <= this.step ? '#fff3a0' : '#454581'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#b9eaff'; ctx.stroke();
          if (idx >= 0 && idx <= this.step) Art.roundStar(ctx, x, y, 20, right ? '#ff9ad5' : '#7ee8ff', LINE);
        }
        ctx.restore();
      }
      const [cx, cy] = this.cellPos(...ROUTE[this.step], false); Art.dragon(ctx, cx, cy + 32, 0.19, { kind: 'zerkalik', t, happy: this.won });
      MG.bar(ctx, this.step / (ROUTE.length - 1), 'Шаги: ' + this.step + ' / ' + (ROUTE.length - 1), '#7ee8ff');
    },
  });

  // 2. Картинка: правая мозаика должна стать зеркальной копией левой.
  MG.game('mirrorpuzzle', {
    icon(ctx) { for (const x of [-24, 24]) for (const y of [-24, 24]) { Art.rr(ctx, x - 18, y - 18, 36, 36, 8); ctx.fillStyle = x * y > 0 ? '#7ee8ff' : '#ff9ad5'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = LINE; ctx.stroke(); } },
    init() { this.left = [0, 1, 2, 1, 2, 0]; this.right = this.left.map((v, i) => (v + 1 + i % 2) % 3); this.cols = ['#ff7eb6', '#7ee8ff', '#ffd23f']; },
    say: 'Собери отражение! Нажимай на квадратики справа, чтобы их цвета совпали с зеркальной картинкой слева.',
    pos(i, right) { const c = i % 3, r = (i / 3) | 0, x = 280 + c * 125; return [right ? MX(x) : x, 310 + r * 155]; },
    down(x, y) {
      for (let i = 0; i < 6; i++) { const [px, py] = this.pos(i, true); if (Math.hypot(x - px, y - py) < 60) {
        this.right[i] = (this.right[i] + 1) % 3; Sound.pop(1 + this.right[i] * 0.15);
        if (this.right.every((v, k) => v === this.left[k])) this.win('Картинка и отражение совпали! Какая симметрия!'); return;
      } }
    },
    render(ctx, t) {
      split(ctx);
      for (let i = 0; i < 6; i++) for (const right of [false, true]) {
        const [x, y] = this.pos(i, right), c = right ? this.right[i] : this.left[i];
        ctx.save(); if (right) ctx.globalAlpha = 0.88;
        Art.rr(ctx, x - 50, y - 55, 100, 110, 18); ctx.fillStyle = this.cols[c]; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = right && this.right[i] === this.left[i] ? '#fff8b0' : LINE; ctx.stroke();
        if (right && this.right[i] === this.left[i]) Art.sparkle(ctx, x + 35, y - 40, 10, '#ffffff'); ctx.restore();
      }
      UI.text(ctx, 'Мир', 405, 190, 30, '#ffffff', 'center', true); UI.text(ctx, 'Отражение', 875, 190, 30, '#ffffff', 'center', true);
      MG.bar(ctx, this.right.filter((v, i) => v === this.left[i]).length / 6, 'Совпадения', '#ff9ad5');
    },
  });

  // 3. Повторение движений на противоположной стороне.
  const CORNERS = [[310, 285], [310, 535], [480, 285], [480, 535]];
  MG.game('mirrorcopy', {
    icon(ctx) { for (const x of [-28, 28]) { ell(ctx, x, 0, 22, 28, x < 0 ? '#7ee8ff' : '#ff9ad5'); ctx.lineWidth = 3; ctx.strokeStyle = LINE; ctx.stroke(); } },
    init() { this.round = 0; this.seq = []; this.input = []; this.demo = true; this.clock = 0; this.show = -1; this.makeRound(); },
    makeRound() { this.seq = Array.from({ length: 3 + this.round }, () => M.ri(0, 3)); this.input = []; this.demo = true; this.clock = 0; this.show = -1; },
    say: 'Смотри, где появляется Зеркалик. Потом повтори его движения на противоположной стороне!',
    tick(dt) {
      if (!this.demo) return;
      this.clock += dt; const idx = Math.floor(this.clock / 0.72);
      this.show = idx < this.seq.length ? this.seq[idx] : -1;
      if (this.clock > this.seq.length * 0.72 + 0.5) { this.demo = false; Voice.say('Теперь ты! Нажимай на зеркальные места справа.'); }
    },
    down(x, y) {
      if (this.demo || x < 640) return;
      for (let i = 0; i < 4; i++) { const px = MX(CORNERS[i][0]), py = CORNERS[i][1]; if (Math.hypot(x - px, y - py) < 75) {
        this.input.push(i); Sound.boing();
        if (this.input[this.input.length - 1] !== this.seq[this.input.length - 1]) { Voice.say('Почти! Посмотри движения ещё раз.'); this.makeRound(); return; }
        if (this.input.length === this.seq.length) { this.score++; Sound.magic(); if (this.score >= 3) this.win('Ты повторил все движения наоборот! Зеркалик в восторге!'); else { this.round++; this.makeRound(); } }
        return;
      } }
    },
    render(ctx, t) {
      split(ctx);
      for (let i = 0; i < 4; i++) for (const right of [false, true]) {
        const x = right ? MX(CORNERS[i][0]) : CORNERS[i][0], y = CORNERS[i][1];
        Art.rr(ctx, x - 62, y - 62, 124, 124, 35); ctx.fillStyle = right ? 'rgba(255,154,213,0.22)' : 'rgba(126,232,255,0.22)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#b9eaff'; ctx.stroke();
      }
      if (this.show >= 0) { const [x, y] = CORNERS[this.show]; Art.dragon(ctx, x, y + 48, 0.3, { kind: 'zerkalik', t, flying: true, happy: true }); }
      if (!this.demo) for (const i of this.input) { const x = MX(CORNERS[i][0]), y = CORNERS[i][1]; Art.roundStar(ctx, x, y, 25, '#fff3a0', LINE); }
      MG.bar(ctx, this.score / 3, 'Танцы: ' + this.score + ' / 3', '#b07cff'); MG.hint(ctx, this.demo ? 'Запоминай движения слева' : 'Повторяй их зеркально справа', 105);
    },
  });

  // 4. Мелодия: запомнить кристаллы и повторить в обратном порядке.
  MG.game('mirrormelody', {
    icon(ctx) { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 20, 25); ctx.lineTo(-30 + i * 20, -10 - i * 6); ctx.lineTo(-18 + i * 20, -25 + i * 3); ctx.closePath(); ctx.fillStyle = COLORS[i + 1].c; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = LINE; ctx.stroke(); } },
    init() { this.round = 0; this.seq = []; this.input = []; this.demo = true; this.clock = 0; this.show = -1; this.makeRound(); },
    makeRound() { this.seq = Array.from({ length: 4 }, () => M.ri(0, 3)); this.input = []; this.demo = true; this.clock = 0; this.show = -1; },
    say: 'Послушай песню кристаллов. Повтори её наоборот — с последней ноты до первой!',
    tick(dt) {
      if (!this.demo) return;
      this.clock += dt; const idx = Math.floor(this.clock / 0.68), next = idx < 4 ? this.seq[idx] : -1;
      if (next !== this.show && next >= 0) Sound.chime(0.8 + next * 0.18);
      this.show = next;
      if (this.clock > 3.3) { this.demo = false; this.show = -1; Voice.say('Теперь наоборот! Начни с последней ноты.'); }
    },
    tapNote(i) { Sound.chime(0.8 + i * 0.18); this.input.push(i); const want = this.seq.slice().reverse(); if (this.input[this.input.length - 1] !== want[this.input.length - 1]) { Voice.say('Послушаем ещё раз. Не забудь: с конца!'); this.makeRound(); return; } if (this.input.length === 4) { this.score++; if (this.score >= 2) this.win('Обратная мелодия прозвучала! Музыкальное отражение готово!'); else { this.round++; this.makeRound(); } } },
    down(x, y) { if (this.demo || y < 350 || y > 590) return; for (let i = 0; i < 4; i++) if (Math.abs(x - (350 + i * 195)) < 80) { this.tapNote(i); return; } },
    render(ctx, t) {
      for (let i = 0; i < 4; i++) {
        const x = 350 + i * 195, active = this.show === i;
        if (active) { ctx.save(); ctx.globalAlpha = 0.4; ell(ctx, x, 450, 100, 100); ctx.fillStyle = Art.rg(ctx, x, 450, 100, COLORS[i + 1].c, 'rgba(0,0,0,0)', 0, 0); ctx.fill(); ctx.restore(); }
        Art.crystal(ctx, x, 535, 1.05, COLORS[i + 1].c); UI.text(ctx, String(i + 1), x, 585, 25, '#ffffff', 'center', true);
      }
      for (let i = 0; i < this.input.length; i++) Art.roundStar(ctx, 545 + i * 65, 290, 19, COLORS[this.input[i] + 1].c, LINE);
      MG.bar(ctx, this.score / 2, 'Песни: ' + this.score + ' / 2', '#7ee8ff'); MG.hint(ctx, this.demo ? 'Слушай и запоминай' : 'Повтори с последней ноты до первой', 110);
    },
  });

  // 5. Поиск различий между миром и отражением.
  MG.game('mirrordiff', {
    icon(ctx) { ell(ctx, -12, -6, 26, 26, '#7ee8ff'); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke(); ctx.beginPath(); ctx.moveTo(8, 14); ctx.lineTo(30, 34); Art.stroke(ctx, 9, '#ff9ad5'); Art.roundStar(ctx, -12, -6, 10, '#ffd23f', LINE); },
    init() {
      this.items = [
        { x: 240, y: 280, type: 'star', c: '#ffd23f' }, { x: 430, y: 245, type: 'ball', c: '#7ee8ff' },
        { x: 250, y: 500, type: 'heart', c: '#ff7eb6' }, { x: 450, y: 475, type: 'crystal', c: '#b07cff' },
        { x: 350, y: 375, type: 'star', c: '#41d982' },
      ];
      this.diff = [1, 2, 4]; this.found = [];
    },
    say: 'Отражение почти такое же, как мир. Найди три различия! Можно нажимать на любой половине.',
    down(x, y) {
      for (let i = 0; i < this.items.length; i++) for (const right of [false, true]) {
        const it = this.items[i], px = right ? MX(it.x) : it.x;
        if (Math.hypot(x - px, y - it.y) < 70) {
          if (!this.diff.includes(i)) { Sound.boing(); Voice.say('Здесь обе стороны одинаковые. Посмотри ещё!'); return; }
          if (!this.found.includes(i)) { this.found.push(i); this.score = this.found.length; Sound.chime(1.2); G.burst(px, it.y, { kind: 'star', n: 12, speed: 150 }); }
          if (this.found.length === 3) this.win('Все три различия найдены! У тебя очень зоркие глаза!'); return;
        }
      }
    },
    item(ctx, it, i, right, t) {
      const x = right ? MX(it.x) : it.x, y = it.y, d = this.diff.includes(i), change = d && right;
      ctx.save(); if (this.found.includes(i)) { ctx.globalAlpha = 0.5; }
      if (it.type === 'star') Art.roundStar(ctx, x, y, 37, change ? '#ff7eb6' : it.c, LINE);
      if (it.type === 'ball') { if (change) Art.rr(ctx, x - 34, y - 34, 68, 68, 12); else { ctx.beginPath(); ctx.arc(x, y, 36, 0, TAU); } ctx.fillStyle = it.c; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke(); }
      if (it.type === 'heart') Art.heart(ctx, x, y, change ? 28 : 42, it.c);
      if (it.type === 'crystal') Art.crystal(ctx, x, y + 38, 0.55, change ? '#ffd23f' : it.c);
      ctx.restore();
      if (this.found.includes(i)) { ctx.beginPath(); ctx.arc(x, y, 56, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); }
    },
    render(ctx, t) { split(ctx); for (let i = 0; i < this.items.length; i++) for (const right of [false, true]) this.item(ctx, this.items[i], i, right, t); MG.bar(ctx, this.score / 3, 'Различия: ' + this.score + ' / 3', '#ffd23f'); },
  });

  // 6. Созвездие: соединить одинаковые по форме и цвету звёзды-двойники.
  const STAR_PAIRS = [
    { x: 210, y: 235, c: '#ff7eb6', n: 5 }, { x: 390, y: 210, c: '#7ee8ff', n: 4 }, { x: 480, y: 355, c: '#ffd23f', n: 6 },
    { x: 240, y: 440, c: '#b07cff', n: 5 }, { x: 410, y: 535, c: '#41d982', n: 4 }, { x: 165, y: 565, c: '#ff9a3c', n: 6 },
  ];
  MG.game('mirrorstars', {
    icon(ctx) { ctx.beginPath(); ctx.moveTo(-30, 25); ctx.lineTo(-12, -20); ctx.lineTo(12, 5); ctx.lineTo(30, -25); Art.stroke(ctx, 4, '#7ee8ff'); for (const [x, y] of [[-30,25],[-12,-20],[12,5],[30,-25]]) Art.roundStar(ctx, x, y, 8, '#ffd23f', LINE); },
    init() { this.sel = -1; this.matched = []; },
    say: 'У каждой звезды есть двойник в отражении. Выбери звезду слева, а потом такую же справа!',
    down(x, y) {
      const right = x > 640;
      for (let i = 0; i < STAR_PAIRS.length; i++) { const p = STAR_PAIRS[i], px = right ? MX(p.x) : p.x; if (Math.hypot(x - px, y - p.y) < 55) {
        if (this.matched.includes(i)) return;
        if (!right) { this.sel = i; Sound.chime(0.9); return; }
        if (this.sel < 0) { Voice.say('Сначала выбери звезду слева!'); return; }
        if (this.sel === i) { this.matched.push(i); this.sel = -1; this.score = this.matched.length; Sound.magic(); if (this.score === STAR_PAIRS.length) this.win('Созвездие-двойник зажглось! Теперь оно видно с обеих сторон!'); }
        else { Sound.boing(); Voice.say('Это другая звезда. Сравни цвет и число лучей!'); this.sel = -1; }
        return;
      } }
    },
    render(ctx, t) {
      split(ctx);
      for (const i of this.matched) { const p = STAR_PAIRS[i]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(MX(p.x), p.y); ctx.lineWidth = 5; ctx.strokeStyle = p.c; ctx.stroke(); }
      for (let i = 0; i < STAR_PAIRS.length; i++) for (const right of [false, true]) {
        const p = STAR_PAIRS[i], x = right ? MX(p.x) : p.x;
        if (this.sel === i && !right) { ctx.beginPath(); ctx.arc(x, p.y, 44 + Math.sin(t * 5) * 4, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
        ctx.save(); if (this.matched.includes(i)) ctx.globalAlpha = 0.55;
        Art.starPath(ctx, x, p.y, 29, 13, p.n); ctx.fillStyle = p.c; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = LINE; ctx.stroke(); ctx.restore();
      }
      MG.bar(ctx, this.score / STAR_PAIRS.length, 'Двойники: ' + this.score + ' / ' + STAR_PAIRS.length, '#ff9ad5');
    },
  });

  // 7. Два ловца движутся зеркально; пропуск не отнимает очки.
  MG.game('mirrorcatch', {
    icon(ctx) { ctx.beginPath(); ctx.moveTo(-38, 12); ctx.quadraticCurveTo(0, 42, 38, 12); Art.stroke(ctx, 8, '#7ee8ff'); Art.roundStar(ctx, 0, -22, 18, '#ffd23f', LINE); },
    init() { this.x = 340; this.goal = 12; this.drops = []; this.spawn = 0; },
    say: 'Веди ловец слева — отражение движется справа! Поймай двенадцать падающих блестяшек. Пропускать не страшно.',
    down(x) { this.x = M.clamp(x < 640 ? x : MX(x), 100, 550); },
    move(x) { this.x = M.clamp(x < 640 ? x : MX(x), 100, 550); },
    tick(dt) {
      this.spawn -= dt;
      if (this.spawn <= 0) { this.spawn = Math.max(0.48, 0.9 - this.lvl * 0.025); this.drops.push({ x: M.rnd(110, 540), y: 100, v: 125 + this.lvl * 6, ph: Math.random() * 6 }); }
      for (const d of this.drops) {
        d.y += d.v * dt;
        if (!d.got && d.y > 525 && Math.abs(d.x - this.x) < 72) { d.got = true; this.score++; Sound.chime(1 + (this.score % 5) * 0.08); G.burst(d.x, 540, { kind: 'star', n: 7, speed: 130 }); G.burst(MX(d.x), 540, { kind: 'star', n: 7, speed: 130 }); if (this.score >= this.goal) this.win('Двенадцать блестяшек пойманы вместе с отражениями! Все игры сияют!'); }
      }
      this.drops = this.drops.filter(d => !d.got && d.y < 660);
    },
    render(ctx, t) {
      split(ctx);
      for (const d of this.drops) for (const right of [false, true]) { ctx.save(); ctx.globalAlpha = right ? 0.72 : 1; Art.treatNamed(ctx, 'starcandy', right ? MX(d.x) : d.x, d.y, 0.65, t + d.ph); ctx.restore(); }
      for (const right of [false, true]) {
        const x = right ? MX(this.x) : this.x;
        ctx.save(); if (right) ctx.globalAlpha = 0.8;
        ctx.beginPath(); ctx.moveTo(x - 65, 550); ctx.quadraticCurveTo(x, 610, x + 65, 550); ctx.lineTo(x + 52, 540); ctx.quadraticCurveTo(x, 577, x - 52, 540); ctx.closePath(); ctx.fillStyle = right ? '#ff9ad5' : '#7ee8ff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke(); ctx.restore();
      }
      Art.dragon(ctx, this.x, 665, 0.23, { kind: 'zerkalik', t, happy: this.won }); Art.dragon(ctx, MX(this.x), 665, 0.23, { kind: 'zerkalik', t, happy: this.won });
      MG.bar(ctx, this.score / this.goal, 'Блестяшки: ' + this.score + ' / ' + this.goal, '#41d982');
    },
  });

  // Совместная игра: два независимых пальца управляют миром и отражением.
  G.scenes.mirrorDuo = {
    enter() {
      this.left = 360; this.right = 360; this.target = 300; this.score = 0; this.goal = 6; this.won = false; this.hold = 0; this.touch = {};
      UI.homeButton(this);
      this.again = UI.add(this, { x: 640, y: 230, r: 64, icon: 'replay', color: '#41d982', hidden: true, onTap: () => G.go('mirrorDuo') });
      Voice.say('Игра вдвоём! Один игрок двигает звезду слева, другой — её отражение справа. Доведите обе до светящейся полоски!');
    },
    pdown(id, x, y) { if (this.won) return; this.touch[id] = x < 640 ? 'left' : 'right'; this[x < 640 ? 'left' : 'right'] = M.clamp(y, 170, 580); },
    pmove(id, x, y) { const side = this.touch[id]; if (side && !this.won) this[side] = M.clamp(y, 170, 580); },
    pup(id) { delete this.touch[id]; },
    update() {
      if (this.won) return;
      if (Math.abs(this.left - this.target) < 55 && Math.abs(this.right - this.target) < 55) {
        this.hold += G.dt;
        if (this.hold > 0.35) { this.hold = 0; this.score++; Sound.chime(0.8 + this.score * 0.1); G.burst(370, this.target, { kind: 'star', n: 12 }); G.burst(910, this.target, { kind: 'star', n: 12 }); this.target = 190 + M.ri(0, 4) * 85; if (this.score >= this.goal) this.win(); }
      } else this.hold = 0;
    },
    win() {
      this.won = true; GW('mirrorDuo'); Sound.win(); UI.reward(6, 640, 400); Voice.say('Ура! Настоящая зеркальная команда!');
      setTimeout(() => { if (G.scene === this) this.again.hidden = false; }, 1200);
    },
    draw(ctx, t) {
      World.bg(ctx, t, { planet: 'mirror', noBeacon: true }); split(ctx);
      ctx.save(); ctx.globalAlpha = 0.45 + Math.sin(t * 5) * 0.12; Art.rr(ctx, 140, this.target - 36, 1000, 72, 30); ctx.fillStyle = '#fff3a0'; ctx.fill(); ctx.restore();
      for (const [x, y, c] of [[370, this.left, '#7ee8ff'], [910, this.right, '#ff9ad5']]) {
        ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 590); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.stroke();
        Art.roundStar(ctx, x, y, 43, c, LINE); Art.sparkle(ctx, x + 32, y - 32, 14, '#ffffff');
      }
      UI.text(ctx, 'Игрок 1', 370, 640, 28, '#d8fbff', 'center', true); UI.text(ctx, 'Игрок 2', 910, 640, 28, '#ffd8f0', 'center', true);
      MG.bar(ctx, this.score / this.goal, 'Вместе: ' + this.score + ' / ' + this.goal, '#7ee8ff');
      if (this.won && !this.again.hidden) UI.text(ctx, 'Ещё раз?', 640, 145, 44, '#ffffff', 'center', true);
    },
    drawTop(ctx) { UI.drawCounterTopRight(ctx); },
  };
})();
