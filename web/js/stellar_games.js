// Семь новых игр Горячей звезды. Нет таймеров поражения и потери заработанных очков.
'use strict';
(function () {
  const TAU = Math.PI * 2, ell = Art.ell, LINE = '#4b2858';
  const WARM = ['#fff3a0', '#ffd23f', '#ff9a70', '#ff7eb6', '#7ee8ff', '#b8fff0', '#b07cff', '#41d982'];
  function warmStar(ctx, x, y, r, color, t) {
    ctx.save(); ctx.globalAlpha = 0.25; ell(ctx, x, y, r * 2.2, r * 2.2); ctx.fillStyle = Art.rg(ctx, x, y, r * 2.2, color || '#fff3a0', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
    Art.roundStar(ctx, x, y, r + Math.sin(t * 3 + x) * 1.5, color || '#fff3a0', LINE);
  }
  function bubbleIcon(ctx, r, t, color) {
    Art.bubble(ctx, 0, 0, r, t || 0); if (color) warmStar(ctx, 0, 0, r * 0.34, color, t || 0);
  }

  MG.game('suninflate', {
    icon(ctx) { bubbleIcon(ctx, 34, 0, '#ffd23f'); ctx.beginPath(); ctx.arc(0, 0, 43, 0, TAU); ctx.setLineDash([5, 6]); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([]); },
    init() { this.goal = 6; this.make(); },
    make() { this.target = 54 + this.score * 5; this.r = 24; this.holding = false; this.lock = false; this.x = 300 + (this.score % 4) * 225; this.y = this.score % 2 ? 430 : 330; },
    say: 'Надувай тёплые пузыри! Нажми на пузырь и держи палец, пока он не дорастёт до белого кольца. Отпустишь раньше — ничего страшного, можно продолжить!',
    down(x, y) { if (!this.lock && Math.hypot(x - this.x, y - this.y) < 115) this.holding = true; },
    up() { this.holding = false; },
    tick(dt) {
      if (!this.holding || this.lock) return;
      this.r = Math.min(this.target + 4, this.r + dt * 48);
      if (this.r >= this.target - 8) {
        this.lock = true; this.holding = false; this.score++; Sound.pop(0.85 + this.score * 0.1); G.burst(this.x, this.y, { kind: 'star', n: 18, colors: ['#fff3a0', '#7ee8ff'], speed: 180 });
        if (this.score >= this.goal) this.win('Шесть пузырей нужного размера! Они понесут тепло ровно по своим тепловым руслам.');
        else G.wait(0.55, () => { if (G.scene === this && !this.won) this.make(); });
      }
    },
    render(ctx, t) {
      Art.rr(ctx, 180, 185, 920, 380, 42); ctx.fillStyle = 'rgba(49,25,75,0.35)'; ctx.fill();
      for (let i = 0; i < this.goal; i++) Art.bubble(ctx, 390 + i * 100, 570, i < this.score ? 19 : 13, t + i);
      ctx.save(); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.arc(this.x, this.y, this.target, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
      Art.bubble(ctx, this.x, this.y, this.r, t); warmStar(ctx, this.x, this.y, Math.max(10, this.r * 0.26), '#ffd23f', t);
      if (!this.lock) UI.text(ctx, this.holding ? 'Растём!' : 'Держи палец', this.x, this.y + this.target + 40, 24, '#ffffff', 'center', true);
      MG.bar(ctx, this.score / this.goal, 'Тёплые пузыри: ' + this.score + ' / ' + this.goal, '#ff9a3c'); MG.hint(ctx, 'Держи, пока пузырь не коснётся белого кольца', 108);
    },
  });

  const TRACE = Array.from({ length: 13 }, (_, i) => [145 + i * 82, 365 + Math.sin(i * 0.83) * 135]);
  MG.game('suntrace', {
    icon(ctx) { ctx.beginPath(); ctx.moveTo(-42, 25); ctx.bezierCurveTo(-15, -50, 20, 55, 43, -20); ctx.lineWidth = 6; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); warmStar(ctx, 43, -20, 12, '#ffd23f', 0); },
    init() { this.step = 0; this.drag = false; },
    say: 'Проведи тёплый след по извилистой дорожке. Коснись первой светящейся искры и веди палец к следующей. Весь путь виден — запоминать ничего не нужно!',
    down(x, y) { this.drag = true; this.move(x, y); },
    move(x, y) {
      if (!this.drag || this.step >= TRACE.length) return;
      const p = TRACE[this.step];
      if (Math.hypot(x - p[0], y - p[1]) > 72) return;
      this.step++; this.score = this.step; Sound.chime(0.7 + this.step * 0.055); G.burst(p[0], p[1], { kind: 'star', n: 9, colors: ['#fff3a0', '#ff9a70'], speed: 120 });
      if (this.step === TRACE.length) this.win('Тёплый след добрался до сердца! Первое русло очищено от холодной звёздной пыли.');
    },
    up() { this.drag = false; },
    render(ctx, t) {
      ctx.save(); ctx.setLineDash([9, 13]); ctx.beginPath(); TRACE.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke(); ctx.restore();
      if (this.step) { ctx.beginPath(); for (let i = 0; i < this.step; i++) { const p = TRACE[i]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.lineWidth = 13; ctx.strokeStyle = '#ffb34f'; ctx.stroke(); }
      TRACE.forEach((p, i) => { if (i < this.step) warmStar(ctx, p[0], p[1], 17, '#fff3a0', t); else if (i === this.step) { Art.bubble(ctx, p[0], p[1], 34 + Math.sin(t * 5) * 4, t); warmStar(ctx, p[0], p[1], 20, '#ffffff', t); UI.text(ctx, i ? 'Сюда' : 'Начни', p[0], p[1] - 60, 22, '#ffffff', 'center', true); } else Art.ell(ctx, p[0], p[1], 9, 9, '#9e6980'); });
      MG.bar(ctx, this.step / TRACE.length, 'Тёплый след: ' + this.step + ' / ' + TRACE.length, '#ffd23f'); MG.hint(ctx, 'Веди палец к пульсирующей искре', 106);
    },
  });

  const DUST_SPOTS = [[270,245],[520,205],[800,250],[1030,215],[390,475],[850,475]];
  MG.game('sundust', {
    icon(ctx) { warmStar(ctx, 0, 0, 27, '#fff3a0', 0); ctx.save(); ctx.globalAlpha = 0.5; for (const p of [[-37,-20],[35,-27],[-30,30],[32,28]]) ell(ctx, p[0], p[1], 12, 12, '#d8c1d8'); ctx.restore(); },
    init() { this.dust = DUST_SPOTS.map(p => ({ x: p[0], y: p[1], v: 1 })); this.x = 640; this.y = 360; this.goal = this.dust.length; },
    say: 'Холодная пыль спрятала тёплые кристаллы. Води пальцем по серым облачкам и стирай пыль. Можно просто задержать палец на каждом облачке!',
    down(x, y) { this.x = x; this.y = y; }, move(x, y) { this.x = x; this.y = y; },
    tick(dt) {
      if (!G.pointer.down) return;
      for (const d of this.dust) if (d.v > 0 && Math.hypot(this.x - d.x, this.y - d.y) < 105) {
        d.v = Math.max(0, d.v - dt * 1.35);
        if (!d.v) { this.score++; Sound.magic(); G.burst(d.x, d.y, { kind: 'star', n: 20, colors: ['#fff3a0', '#b8fff0'], speed: 190 }); if (this.score >= this.goal) { this.win('Вся пыль очищена! Шесть кристаллов снова отдают звезде своё живое тепло.'); return; } }
      }
    },
    render(ctx, t) {
      for (const d of this.dust) {
        ctx.save(); ctx.globalAlpha = 0.25 + (1 - d.v) * 0.75; Art.crystal(ctx, d.x, d.y + 55, 0.85, d.v ? '#aa829e' : '#fff3a0'); ctx.restore();
        if (d.v > 0) { ctx.save(); ctx.globalAlpha = d.v * 0.86; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; ell(ctx, d.x + Math.cos(a) * 49, d.y + Math.sin(a) * 37, 44, 38, '#c9b4cb'); } ctx.restore(); }
        else Art.sparkle(ctx, d.x + 45, d.y - 35, 20, '#ffffff', 0.8);
      }
      if (G.pointer.down) { ctx.beginPath(); ctx.arc(this.x, this.y, 68 + Math.sin(t * 6) * 4, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); }
      MG.bar(ctx, this.score / this.goal, 'Кристаллы очищены: ' + this.score + ' / ' + this.goal, '#b07cff'); MG.hint(ctx, 'Задержи палец на сером облачке', 106);
    },
  });

  const CHOIR_X = [280, 520, 760, 1000];
  MG.game('sunchoir', {
    icon(ctx) { for (let i = 0; i < 3; i++) { Art.bubble(ctx, -30 + i * 30, 10 - (i % 2) * 25, 20, i); warmStar(ctx, -30 + i * 30, 10 - (i % 2) * 25, 7, WARM[i], 0); } },
    init() { this.notes = CHOIR_X.map((x, i) => ({ x, y: 365 + (i % 2) * 45, fill: 0, on: false })); this.active = -1; this.goal = 4; },
    say: 'Пузырьковый хор согревает звезду! Задержи палец на каждом пузыре, пока его кольцо не наполнится. Порядок любой. Если отпустишь раньше, набранное сохранится!',
    down(x, y) { this.active = this.notes.findIndex(n => !n.on && Math.hypot(x - n.x, y - n.y) < 100); },
    move(x, y) { if (this.active >= 0 && Math.hypot(x - this.notes[this.active].x, y - this.notes[this.active].y) > 120) this.active = -1; },
    up() { this.active = -1; },
    tick(dt) {
      if (this.active < 0) return;
      const n = this.notes[this.active]; n.fill = Math.min(1, n.fill + dt * 1.35);
      if (n.fill >= 1) {
        n.on = true; this.active = -1; this.score++; Sound.chime(0.75 + this.score * 0.18); G.burst(n.x, n.y, { kind: 'star', n: 20, colors: [WARM[this.score - 1], '#ffffff'], speed: 190 });
        if (this.score === this.goal) this.win('Все четыре голоса звучат вместе! Пузырьковый хор настроил тёплую волну для сердца звезды.');
      }
    },
    render(ctx, t) {
      this.notes.forEach((n, i) => {
        ctx.save(); if (n.on) { ctx.globalAlpha = 0.25; ell(ctx, n.x, n.y, 120, 120); ctx.fillStyle = Art.rg(ctx, n.x, n.y, 120, WARM[i], 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore(); } else ctx.restore();
        Art.bubble(ctx, n.x, n.y, 65 + (n.on ? Math.sin(t * 4 + i) * 5 : 0), t + i);
        ctx.beginPath(); ctx.arc(n.x, n.y, 88, -Math.PI / 2, -Math.PI / 2 + TAU * n.fill); ctx.lineWidth = 10; ctx.strokeStyle = n.on ? '#fff3a0' : WARM[i]; ctx.stroke();
        warmStar(ctx, n.x, n.y, n.on ? 29 : 20, n.on ? '#fff3a0' : WARM[i], t);
        UI.text(ctx, n.on ? 'Звучит!' : 'Держи', n.x, n.y + 125, 24, '#ffffff', 'center', true);
        if (n.on) for (let j = 0; j < 3; j++) Art.bubble(ctx, n.x + Math.sin(t + j) * 45, n.y - 100 - ((t * 25 + j * 50) % 110), 9 + j * 3, t + j);
      });
      MG.bar(ctx, this.score / this.goal, 'Голоса хора: ' + this.score + ' / ' + this.goal, '#7ee8ff'); MG.hint(ctx, 'Наполни кольцо каждого пузыря', 106);
    },
  });

  MG.game('sunbalance', {
    icon(ctx) { ctx.beginPath(); ctx.moveTo(-43, 5); ctx.lineTo(43, 5); ctx.moveTo(0, -35); ctx.lineTo(0, 40); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); warmStar(ctx, -37, -12, 13, '#ffd23f', 0); warmStar(ctx, 37, -12, 13, '#ffd23f', 0); },
    init() { this.goal = 5; this.target = 2; this.value = 0; this.lock = false; },
    say: 'Уравновесь весы тепла! На левой чаше лежат солнечные звёзды. Добавляй такие же звёзды на правую чашу кнопкой плюс. Лишние можно убрать минусом. Нужно уравновесить пять раз!',
    down(x, y) {
      if (this.lock || y < 465) return;
      if (Math.abs(x - 830) < 72) { this.value = Math.min(7, this.value + 1); Sound.pop(1 + this.value * 0.06); }
      else if (Math.abs(x - 1050) < 72) { this.value = Math.max(0, this.value - 1); Sound.boing(); }
      else return;
      if (this.value === this.target) {
        this.lock = true; this.score++; Sound.magic(); G.burst(640, 365, { kind: 'star', n: 25, speed: 220 });
        if (this.score >= this.goal) this.win('Пять весов уравновешены! Тепло распределяется ровно, и ни один световой сад не останется холодным.');
        else G.wait(0.8, () => { if (G.scene !== this || this.won) return; this.target = 2 + (this.score * 2) % 5; this.value = 0; this.lock = false; });
      }
    },
    render(ctx, t) {
      const level = this.lock ? 0 : M.clamp((this.value - this.target) * 7, -35, 35);
      ctx.save(); ctx.translate(640, 300); ctx.rotate(level * Math.PI / 180);
      ctx.beginPath(); ctx.moveTo(-310, 0); ctx.lineTo(310, 0); ctx.lineWidth = 15; ctx.strokeStyle = '#7ee8ff'; ctx.stroke();
      for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 260, 0); ctx.lineTo(side * 310, 125); ctx.lineTo(side * 210, 125); ctx.closePath(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); Art.rr(ctx, side * 260 - 105, 115, 210, 35, 17); ctx.fillStyle = '#ff9a70'; ctx.fill(); }
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(640, 295); ctx.lineTo(640, 470); ctx.lineWidth = 18; ctx.strokeStyle = '#e8f7ff'; ctx.stroke(); Art.rr(ctx, 530, 460, 220, 30, 15); ctx.fillStyle = '#7b5a8c'; ctx.fill();
      for (let i = 0; i < this.target; i++) warmStar(ctx, 380 + (i % 3) * 55 - (this.target > 3 ? 25 : 0), 390 + ((i / 3) | 0) * 43 - level * 0.9, 21, '#ffd23f', t + i);
      for (let i = 0; i < this.value; i++) warmStar(ctx, 845 + (i % 3) * 55 - (this.value > 3 ? 25 : 0), 390 + ((i / 3) | 0) * 43 + level * 0.9, 21, '#7ee8ff', t + i);
      for (const [x, label, color] of [[830, '+', '#41d982'], [1050, '−', '#ff7eb6']]) { Art.ell(ctx, x, 540, 59, 59, color); ctx.lineWidth = 5; ctx.strokeStyle = LINE; ctx.stroke(); UI.text(ctx, label, x, 539, 54, '#ffffff', 'center', true); }
      UI.text(ctx, 'Добавить', 830, 617, 21, '#ffffff', 'center', true); UI.text(ctx, 'Убрать', 1050, 617, 21, '#ffffff', 'center', true);
      MG.bar(ctx, this.score / this.goal, 'Равновесие: ' + this.score + ' / ' + this.goal, '#ff7eb6'); MG.hint(ctx, 'На обеих чашах должно быть поровну звёзд', 106);
    },
  });

  MG.game('sunshield', {
    icon(ctx) { ctx.beginPath(); ctx.arc(0, 0, 43, Math.PI, TAU); ctx.lineWidth = 7; ctx.strokeStyle = '#b8fff0'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 45); ctx.stroke(); warmStar(ctx, 0, 15, 12, '#ffd23f', 0); },
    init() { this.x = 640; this.y = 350; this.goal = 8; this.drops = []; this.spawn = 0; this.misses = 0; },
    say: 'Холодные капли хотят остудить тёплый росток. Двигай солнечный зонт пальцем и лови капли его куполом. Пропущенная капля ничего не отнимает: росток просто встряхнётся!',
    down(x, y) { this.move(x, y); },
    move(x, y) { this.x = M.clamp(x, 120, 1160); this.y = M.clamp(y, 180, 475); },
    addDrop() { if (this.drops.length < 3) this.drops.push({ x: M.rnd(190, 1090), y: 125, vy: M.rnd(75, 105), wob: M.rnd(0, 6) }); },
    tick(dt) {
      this.spawn -= dt; if (this.spawn <= 0) { this.addDrop(); this.spawn = 0.85; }
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i]; d.y += d.vy * dt; d.x += Math.sin(G.t * 2 + d.wob) * 14 * dt;
        if (d.y > this.y - 25 && d.y < this.y + 40 && Math.abs(d.x - this.x) < 112) {
          this.drops.splice(i, 1); this.score++; Sound.pop(0.9 + this.score * 0.07); G.burst(d.x, d.y, { kind: 'star', n: 14, colors: ['#7ee8ff', '#fff3a0'], speed: 160 });
          if (this.score >= this.goal) { this.win('Восемь холодных капель поймано! Зонт превратил их в тёплый туман, и росток раскрыл новые лучи.'); return; }
        } else if (d.y > 570) { this.drops.splice(i, 1); this.misses++; Sound.boing(); }
      }
    },
    render(ctx, t) {
      Art.ell(ctx, 640, 585, 180, 35, '#8b4b61');
      ctx.beginPath(); ctx.moveTo(640, 570); ctx.quadraticCurveTo(610, 500, 640, 455); ctx.lineWidth = 13; ctx.strokeStyle = '#ffcf6a'; ctx.stroke();
      Art.roundStar(ctx, 640, 445, 42 + Math.sin(t * 3) * 2, this.score >= 6 ? '#fff3a0' : '#ffb36a', LINE);
      for (const d of this.drops) {
        ctx.beginPath(); ctx.moveTo(d.x, d.y - 27); ctx.bezierCurveTo(d.x + 28, d.y + 7, d.x + 20, d.y + 32, d.x, d.y + 32); ctx.bezierCurveTo(d.x - 20, d.y + 32, d.x - 28, d.y + 7, d.x, d.y - 27); ctx.fillStyle = '#7fb8d8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#d8f5ff'; ctx.stroke();
      }
      ctx.save(); ctx.translate(this.x, this.y); ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI, TAU); ctx.lineTo(118, 0); ctx.lineTo(-118, 0); ctx.closePath(); ctx.fillStyle = 'rgba(126,232,255,0.36)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#b8fff0'; ctx.stroke();
      for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 118, Math.sin(a) * 118); ctx.lineWidth = 3; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 80); ctx.quadraticCurveTo(0, 105, 25, 92); ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.restore();
      MG.bar(ctx, this.score / this.goal, 'Капли пойманы: ' + this.score + ' / ' + this.goal, '#41d982'); MG.hint(ctx, 'Подставь купол зонта под холодную каплю', 106);
    },
  });

  MG.game('sunbloom', {
    icon(ctx) { warmStar(ctx, 0, 0, 22, '#fff3a0', 0); ctx.beginPath(); ctx.arc(0, 0, 43, -2.6, 1.4); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(37, 25); ctx.lineTo(47, 12); ctx.lineTo(29, 12); ctx.fillStyle = '#ffd23f'; ctx.fill(); },
    init() { this.total = 0; this.step = 0; this.goal = 8; this.last = null; },
    say: 'Закрути тёплый вихрь вокруг сердца звезды! Проведи пальцем по кругу в любую сторону. За каждый новый участок круга раскроется один золотой луч.',
    down(x, y) { if (Math.hypot(x - 640, y - 365) < 320) this.last = Math.atan2(y - 365, x - 640); },
    move(x, y) {
      if (this.last == null) return;
      const r = Math.hypot(x - 640, y - 365); if (r < 95 || r > 340) { this.last = null; return; }
      const a = Math.atan2(y - 365, x - 640); let d = a - this.last; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      this.last = a; this.total += Math.min(0.3, Math.abs(d));
      const next = Math.min(8, Math.floor((this.total + 1e-6) / (TAU / 8)));
      if (next > this.step) {
        this.step = next; this.score = next; Sound.chime(0.75 + next * 0.08); const ang = -Math.PI / 2 + (next - 1) * TAU / 8; G.burst(640 + Math.cos(ang) * 190, 365 + Math.sin(ang) * 190, { kind: 'star', n: 14, colors: ['#fff3a0', '#ff9a70'], speed: 150 });
        if (this.step === 8) this.win('Полный тёплый вихрь! Восемь золотых лучей раскрылись и понесли тепло к самому сердцу звезды.');
      }
    },
    up() { this.last = null; },
    render(ctx, t) {
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + i * TAU / 8, on = i < this.step;
        ctx.save(); ctx.globalAlpha = on ? 0.75 : 0.2; ctx.beginPath(); ctx.moveTo(640 + Math.cos(a) * 75, 365 + Math.sin(a) * 75); ctx.lineTo(640 + Math.cos(a) * 205, 365 + Math.sin(a) * 205); ctx.lineWidth = on ? 27 : 14; ctx.strokeStyle = on ? WARM[i] : '#9a6983'; ctx.stroke(); ctx.restore();
        warmStar(ctx, 640 + Math.cos(a) * 210, 365 + Math.sin(a) * 210, on ? 29 : 16, on ? WARM[i] : '#8d667e', t + i);
      }
      ctx.save(); ctx.setLineDash([10, 12]); ctx.beginPath(); ctx.arc(640, 365, 260, -Math.PI / 2, -Math.PI / 2 + TAU * this.step / 8); ctx.lineWidth = 9; ctx.strokeStyle = '#fff3a0'; ctx.stroke(); ctx.restore();
      Stellar.star(ctx, 640, 365, 75, t, this.step === 8); Art.bubble(ctx, 640, 365, 102 + Math.sin(t * 3) * 3, t);
      if (!this.step) UI.text(ctx, 'Води по кругу', 640, 650, 28, '#ffffff', 'center', true);
      MG.bar(ctx, this.step / this.goal, 'Золотые лучи: ' + this.step + ' / ' + this.goal, '#ffd23f'); MG.hint(ctx, 'Нарисуй пальцем круг вокруг сердца', 106);
    },
  });
})();
