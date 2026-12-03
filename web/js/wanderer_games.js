// Семь игр Странницы: навигация, стыковка, стихии, гравитация и карта.
'use strict';
(function () {
  const TAU = Math.PI * 2, ell = Art.ell, LINE = '#172544';
  const NAV_COLORS = ['#7ee8ff', '#ff7eb6', '#ffd23f', '#41d982', '#b07cff', '#ff9a3c'];
  function seed(ctx, x, y, r, t, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + x) * 0.12);
    Art.roundStar(ctx, 0, 0, r, color || '#ffd23f', LINE);
    ctx.beginPath(); ctx.moveTo(0, r * 0.7); ctx.quadraticCurveTo(r * 0.4, r * 1.3, r * 1.1, r * 1.45); ctx.lineWidth = 4; ctx.strokeStyle = '#41d982'; ctx.stroke(); ctx.restore();
  }
  function navNode(ctx, x, y, n, active, t) {
    ctx.save(); if (active) { ctx.globalAlpha = 0.35; ell(ctx, x, y, 70, 70); ctx.fillStyle = Art.rg(ctx, x, y, 70, '#fff8b0', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.globalAlpha = 1; }
    Art.roundStar(ctx, x, y, 43 + (active ? Math.sin(t * 4) * 4 : 0), active ? '#ffd23f' : '#7ee8ff', LINE);
    ell(ctx, x, y, 18, 18, '#fff8e8'); UI.text(ctx, String(n + 1), x, y + 1, 23, '#28345f', 'center', false); ctx.restore();
  }

  MG.game('naviorbit', {
    icon(ctx) { ctx.beginPath(); ctx.ellipse(0, 0, 37, 23, -0.3, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); Art.roundStar(ctx, 28, -17, 13, '#ffd23f', LINE); },
    init() { this.history = [0, 1, 2, 0]; this.goal = 5; },
    say: 'Странница облетает три звезды по кругу: первая, вторая, третья — и снова первая. Предскажи следующую звезду пять раз!',
    down(x, y) {
      const pts = [[300, 350], [640, 510], [980, 340]], answer = (this.history[this.history.length - 1] + 1) % 3;
      for (let i = 0; i < 3; i++) if (Math.hypot(x - pts[i][0], y - pts[i][1]) < 80) {
        if (i !== answer) { Sound.boing(); Voice.say('Посмотри на порядок звёзд. После первой идёт вторая, после второй третья, а после третьей снова первая.'); return; }
        this.history.push(i); this.score++; Sound.chime(0.8 + this.score * 0.1); G.burst(x, y, { kind: 'star', n: 15, speed: 180 });
        if (this.score >= this.goal) this.win('Пять верных прогнозов! Ты научился читать движущуюся орбиту Странницы.');
        return;
      }
    },
    render(ctx, t) {
      const pts = [[300, 350], [640, 510], [980, 340]];
      ctx.save(); ctx.setLineDash([9, 12]); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke(); ctx.restore();
      pts.forEach((p, i) => navNode(ctx, p[0], p[1], i, i === (this.history[this.history.length - 1] + 1) % 3 && this.won, t));
      this.history.slice(-6).forEach((v, i, arr) => { Art.roundStar(ctx, 450 + i * 75, 175, 20, NAV_COLORS[v], LINE); UI.text(ctx, String(v + 1), 450 + i * 75, 176, 18, LINE, 'center', false); });
      MG.bar(ctx, this.score / this.goal, 'Верные прогнозы: ' + this.score + ' / ' + this.goal, '#7ee8ff'); MG.hint(ctx, 'Продолжи повторяющийся маршрут', 108);
    },
  });

  MG.game('navidock', {
    icon(ctx) { Art.rocket(ctx, -9, 24, 0.23, { t: 0, flame: 1 }); ctx.beginPath(); ctx.arc(22, -20, 17, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); },
    init() { this.x = 300; this.y = 480; this.goal = 3; this.hold = 0; this.phase = 0; },
    say: 'Веди ракету пальцем. Попади в движущееся зелёное кольцо и оставайся внутри, пока стыковка не завершится. Нужно пристыковаться трижды!',
    down(x, y) { this.move(x, y); },
    move(x, y) { this.x = M.clamp(x, 100, 1180); this.y = M.clamp(y, 185, 570); },
    target() { return [640 + Math.sin(G.t * 0.85 + this.phase) * 330, 350 + Math.cos(G.t * 1.1 + this.phase) * 105]; },
    tick(dt) {
      const p = this.target(), near = Math.hypot(this.x - p[0], this.y - p[1]) < 88;
      this.hold = M.clamp(this.hold + dt * (near ? 1 : -1.8), 0, 0.75);
      if (this.hold >= 0.75) {
        this.score++; this.hold = 0; this.phase += 1.7; Sound.magic(); G.burst(p[0], p[1], { kind: 'star', n: 24, speed: 240 });
        if (this.score >= this.goal) this.win('Три стыковки удались! Ракета и планета-корабль теперь летят как одна команда.');
      }
    },
    render(ctx, t) {
      const p = this.target();
      ctx.save(); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(p[0], p[1]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); ctx.restore();
      ell(ctx, p[0], p[1], 87, 87, 'rgba(65,217,130,0.18)'); ctx.beginPath(); ctx.arc(p[0], p[1], 82, -Math.PI / 2, -Math.PI / 2 + TAU * this.hold / 0.75); ctx.lineWidth = 12; ctx.strokeStyle = '#41d982'; ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0], p[1], 82, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#d8fff0'; ctx.stroke(); Art.planet(ctx, p[0], p[1], 45, '#79d6bd', '#385b83', '#ffffff');
      Art.rocket(ctx, this.x, this.y + 60, 0.55, { t, flame: 1 });
      MG.bar(ctx, this.score / this.goal, 'Стыковки: ' + this.score + ' / ' + this.goal, '#ff7eb6'); MG.hint(ctx, 'Держи ракету внутри зелёного кольца', 105);
    },
  });

  const NAV_ROUTE = [[210, 450], [340, 245], [510, 415], [650, 210], [800, 445], [960, 250], [1090, 470]];
  MG.game('navistars', {
    icon(ctx) { for (const p of [[-28,20],[0,-22],[28,18]]) Art.roundStar(ctx, p[0], p[1], 12, '#ffd23f', LINE); ctx.beginPath(); ctx.moveTo(-28,20); ctx.lineTo(0,-22); ctx.lineTo(28,18); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); },
    init() { this.step = 0; },
    say: 'Проложи маршрут по созвездию. Нажимай звёзды по номерам — от первой до седьмой. Линия останется на навигационной карте!',
    down(x, y) {
      for (let i = 0; i < NAV_ROUTE.length; i++) if (Math.hypot(x - NAV_ROUTE[i][0], y - NAV_ROUTE[i][1]) < 62) {
        if (i !== this.step) { Sound.boing(); Voice.say('Следующая звезда — номер ' + (this.step + 1) + '. Маршрут идёт по порядку!'); return; }
        this.step++; this.score = this.step; Sound.chime(0.75 + i * 0.08); G.burst(x, y, { kind: 'star', n: 10, speed: 150 });
        if (this.step === NAV_ROUTE.length) this.win('Созвездие соединено! Получился маршрут через сады и облачные озёра.');
        return;
      }
    },
    render(ctx, t) {
      ctx.save(); ctx.beginPath(); for (let i = 0; i < this.step; i++) { const p = NAV_ROUTE[i]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.lineWidth = 8; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); ctx.restore();
      NAV_ROUTE.forEach((p, i) => navNode(ctx, p[0], p[1], i, i < this.step, t));
      MG.bar(ctx, this.step / NAV_ROUTE.length, 'Звёзды маршрута: ' + this.step + ' / ' + NAV_ROUTE.length, '#ffd23f');
    },
  });

  function cargoIcon(ctx, type, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (type === 0) seed(ctx, 0, 0, 45, t, '#ffd23f');
    else if (type === 1) { ctx.beginPath(); ctx.moveTo(0, -55); ctx.bezierCurveTo(55, 10, 45, 58, 0, 58); ctx.bezierCurveTo(-45, 58, -55, 10, 0, -55); ctx.fillStyle = '#7ee8ff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = LINE; ctx.stroke(); ell(ctx, -14, 12, 8, 17, '#ffffff'); }
    else if (type === 2) { Art.crystal(ctx, 0, 48, 0.9, '#ff7a5a'); Art.sparkle(ctx, 22, -34, 15, '#ffd23f'); }
    else Art.cloud(ctx, 0, 10, 0.48 + Math.sin(t * 2) * 0.01, '#ffffff', '#b8d8ff');
    ctx.restore();
  }
  const CARGO_NAMES = ['Сад', 'Вода', 'Огонь', 'Ветер'], CARGO_COLORS = ['#41d982', '#7ee8ff', '#ff7a5a', '#b07cff'];
  MG.game('navicargo', {
    icon(ctx) { cargoIcon(ctx, 0, -20, -5, 0.45, 0); cargoIcon(ctx, 1, 24, 4, 0.4, 0); },
    init() { this.items = M.shuffle([0, 0, 1, 1, 2, 2, 3, 3]); this.goal = 8; },
    say: 'Разложи груз по комнатам стихий. Семена — в сад, капли — к воде, тёплые кристаллы — к огню, облака — к ветру. Нажимай на нужную комнату!',
    down(x, y) {
      if (y < 450) return;
      for (let i = 0; i < 4; i++) if (Math.abs(x - (225 + i * 277)) < 120) {
        if (i !== this.items[0]) { Sound.boing(); Voice.say('Этому грузу нужна другая стихия. Посмотри на его форму и цвет!'); return; }
        const type = this.items.shift(); this.score++; Sound.pop(1 + i * 0.12); G.burst(225 + i * 277, 500, { kind: 'star', n: 14, colors: [CARGO_COLORS[i]], speed: 160 });
        if (!this.items.length) this.win('Все восемь грузов на месте! Сады, озёра и комнаты стихий снова работают вместе.');
        return;
      }
    },
    render(ctx, t) {
      if (this.items.length) { ell(ctx, 640, 285, 135, 105, 'rgba(255,255,255,0.13)'); cargoIcon(ctx, this.items[0], 640, 285, 1.35, t); }
      for (let i = 0; i < 4; i++) {
        const x = 225 + i * 277; Art.rr(ctx, x - 118, 460, 236, 135, 26); ctx.fillStyle = CARGO_COLORS[i]; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = LINE; ctx.stroke();
        cargoIcon(ctx, i, x, 502, 0.43, t); UI.text(ctx, CARGO_NAMES[i], x, 567, 25, '#ffffff', 'center', true);
      }
      MG.bar(ctx, this.score / this.goal, 'Груз разложен: ' + this.score + ' / ' + this.goal, '#41d982');
    },
  });

  const GRAV_START = [[180,220],[400,180],[680,230],[980,190],[1090,430],[850,520],[500,490],[230,450]];
  MG.game('navigrav', {
    icon(ctx) { ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); seed(ctx, 0, 0, 14, 0, '#ffd23f'); },
    init() {
      this.seeds = GRAV_START.map((p, i) => ({ x: p[0], y: p[1], vx: Math.sin(i) * 20, vy: Math.cos(i) * 18, got: false }));
      this.x = 640; this.y = 360; this.goal = this.seeds.length;
    },
    say: 'Ты управляешь искусственной гравитацией! Веди сияющее кольцо пальцем. Оно притягивает звёздные семена. Собери все восемь.',
    down(x, y) { this.move(x, y); }, move(x, y) { this.x = M.clamp(x, 95, 1185); this.y = M.clamp(y, 145, 580); },
    tick(dt) {
      for (const s of this.seeds) {
        if (s.got) continue;
        const dx = this.x - s.x, dy = this.y - s.y, d = Math.max(35, Math.hypot(dx, dy));
        if (d < 230) { const pull = (1 - d / 230) * 340; s.vx += dx / d * pull * dt; s.vy += dy / d * pull * dt; }
        s.vx *= Math.pow(0.985, dt * 60); s.vy *= Math.pow(0.985, dt * 60); s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < 100 || s.x > 1180) { s.vx *= -0.8; s.x = M.clamp(s.x, 100, 1180); }
        if (s.y < 150 || s.y > 570) { s.vy *= -0.8; s.y = M.clamp(s.y, 150, 570); }
        if (Math.hypot(s.x - this.x, s.y - this.y) < 48) {
          s.got = true; this.score++; Sound.chime(0.75 + this.score * 0.08); G.burst(this.x, this.y, { kind: 'star', n: 12, speed: 170 });
          if (this.score >= this.goal) { this.win('Все семена собраны гравитацией! Теперь их можно высадить в любом саду корабля.'); return; }
        }
      }
    },
    render(ctx, t) {
      for (const s of this.seeds) if (!s.got) {
        const d = Math.hypot(s.x - this.x, s.y - this.y);
        if (d < 230) { ctx.save(); ctx.globalAlpha = (1 - d / 230) * 0.6; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(this.x, this.y); ctx.lineWidth = 3; ctx.strokeStyle = '#b07cff'; ctx.stroke(); ctx.restore(); }
        seed(ctx, s.x, s.y, 24, t, '#ffd23f');
      }
      ctx.save(); ctx.globalAlpha = 0.3; ell(ctx, this.x, this.y, 100, 100); ctx.fillStyle = Art.rg(ctx, this.x, this.y, 100, '#d8baff', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(this.x, this.y, 65 + Math.sin(t * 4) * 4, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = '#b07cff'; ctx.stroke(); Art.dragon(ctx, this.x, this.y + 80, 0.28, { kind: 'kosmik', t, flying: true, happy: this.won });
      MG.bar(ctx, this.score / this.goal, 'Семена в кольце: ' + this.score + ' / ' + this.goal, '#b07cff'); MG.hint(ctx, 'Поднеси кольцо — семена сами потянутся к нему', 105);
    },
  });

  function mapPiece(ctx, type, x, y, selected) {
    Art.rr(ctx, x - 92, y - 70, 184, 140, 18); ctx.fillStyle = selected ? '#fff8d0' : '#e8fbff'; ctx.fill(); ctx.lineWidth = selected ? 8 : 4; ctx.strokeStyle = selected ? '#ffd23f' : NAV_COLORS[type]; ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(-86, -64, 172, 128); ctx.clip();
    ctx.lineWidth = 9; ctx.strokeStyle = NAV_COLORS[type]; ctx.beginPath(); ctx.moveTo(-90, 35 - type * 9); ctx.bezierCurveTo(-25, -70 + type * 14, 35, 70 - type * 12, 95, -25 + type * 7); ctx.stroke();
    Art.roundStar(ctx, -42 + type * 16, -22 + (type % 3) * 22, 18, NAV_COLORS[(type + 2) % NAV_COLORS.length], LINE);
    ell(ctx, 50 - type * 12, 30 - type * 6, 23, 14, '#8be0b2'); ctx.restore();
    ell(ctx, x - 73, y - 51, 17, 17, '#28345f'); UI.text(ctx, String(type + 1), x - 73, y - 50, 19, '#ffffff', 'center', false);
  }
  MG.game('navimap', {
    icon(ctx) { mapPiece(ctx, 0, -18, 0, false); mapPiece(ctx, 2, 20, 0, true); },
    init() { this.order = [2, 0, 3, 1, 5, 4]; this.selected = -1; this.goal = 6; this.sync(); },
    sync() { this.score = this.order.filter((v, i) => v === i).length; },
    say: 'Навигационная карта рассыпалась на шесть фрагментов. Нажми на два фрагмента, чтобы поменять их местами. Номер на карточке должен совпасть с номером места!',
    down(x, y) {
      for (let i = 0; i < 6; i++) {
        const px = 360 + (i % 3) * 280, py = 270 + ((i / 3) | 0) * 230;
        if (Math.abs(x - px) < 105 && Math.abs(y - py) < 88) {
          Sound.pop(1.1);
          if (this.selected < 0) { this.selected = i; return; }
          if (this.selected === i) { this.selected = -1; return; }
          [this.order[this.selected], this.order[i]] = [this.order[i], this.order[this.selected]]; this.selected = -1; this.sync();
          G.burst(px, py, { kind: 'star', n: 10, speed: 130 });
          if (this.score === 6) this.win('Все фрагменты совпали! На карте появилась целая сеть дорог между двенадцатью маяками.');
          return;
        }
      }
    },
    render(ctx, t) {
      for (let i = 0; i < 6; i++) {
        const x = 360 + (i % 3) * 280, y = 270 + ((i / 3) | 0) * 230;
        ell(ctx, x + 77, y - 54, 16, 16, this.order[i] === i ? '#41d982' : '#6c7d9c'); UI.text(ctx, String(i + 1), x + 77, y - 53, 18, '#ffffff', 'center', false);
        mapPiece(ctx, this.order[i], x, y, this.selected === i);
        if (this.order[i] === i) Art.sparkle(ctx, x - 75, y + 50, 12, '#41d982', 0.8);
      }
      MG.bar(ctx, this.score / 6, 'Фрагменты на месте: ' + this.score + ' / 6', '#ff9a3c'); MG.hint(ctx, 'Выбери одну карточку, затем вторую — они поменяются', 105);
    },
  });

  const COMPASS = [[640, 175], [1000, 365], [640, 555], [280, 365]], COMPASS_NAMES = ['север', 'восток', 'юг', 'запад'];
  MG.game('navicompass', {
    icon(ctx) { Art.roundStar(ctx, 0, 0, 32, '#ffd23f', LINE); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.stroke(); },
    init() { this.target = M.ri(0, 3); this.goal = 6; },
    say: 'Космик — живой компас! Его звёздная стрелка показывает направление. Нажми на тот маяк, куда указывает стрелка. Нужно шесть верных ответов.',
    down(x, y) {
      for (let i = 0; i < 4; i++) if (Math.hypot(x - COMPASS[i][0], y - COMPASS[i][1]) < 80) {
        if (i !== this.target) { Sound.boing(); Voice.say('Стрелка показывает на ' + COMPASS_NAMES[this.target] + '. Проследи её кончик глазами!'); return; }
        this.score++; Sound.chime(0.85 + this.score * 0.08); G.burst(COMPASS[i][0], COMPASS[i][1], { kind: 'star', n: 18, speed: 190 });
        if (this.score >= this.goal) { this.win('Шесть маршрутов найдено! Космик — настоящий живой компас и отличный друг.'); return; }
        let next = M.ri(0, 3); if (next === this.target) next = (next + 1) % 4; this.target = next; return;
      }
    },
    render(ctx, t) {
      for (let i = 0; i < 4; i++) {
        const p = COMPASS[i]; Art.ell(ctx, p[0], p[1], 48, 48, '#31577c'); ctx.lineWidth = 5; ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); Art.roundStar(ctx, p[0], p[1], 25, NAV_COLORS[i], LINE);
        UI.text(ctx, COMPASS_NAMES[i], p[0], p[1] + 67, 22, '#ffffff', 'center', true);
      }
      const a = -Math.PI / 2 + this.target * Math.PI / 2, len = 205;
      ctx.save(); ctx.translate(640, 365); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 35); ctx.lineTo(0, -len); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -len - 35); ctx.lineTo(-25, -len + 8); ctx.lineTo(25, -len + 8); ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.restore();
      Art.dragon(ctx, 640, 465, 0.42, { kind: 'kosmik', t, happy: this.won, look: this.target === 1 ? 1 : this.target === 3 ? -1 : 0 });
      MG.bar(ctx, this.score / this.goal, 'Верные направления: ' + this.score + ' / ' + this.goal, '#7ee8ff');
    },
  });
})();
