// Семь игр Цветляндии: собираем ягоды и возвращаем планете цвета и музыку.
'use strict';
(function () {
  const TAU = Math.PI * 2, ell = Art.ell, LINE = '#2a1650';
  const PETALS = ['#ff7eb6', '#ffd23f', '#7ee8ff', '#b07cff'];
  function flower(ctx, x, y, r, c, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin((t || 0) * 1.8 + x) * 0.035);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ell(ctx, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, r * 0.58, r * 0.58, c); }
    ell(ctx, 0, 0, r * 0.43, r * 0.43, '#fff3a0'); ctx.lineWidth = Math.max(2, r * 0.08); ctx.strokeStyle = LINE; ctx.stroke(); ctx.restore();
  }
  function berry(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin((t || 0) * 3 + x) * 0.08);
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9; ell(ctx, Math.cos(a) * 17, Math.sin(a) * 17 + 5, 14, 14, i % 2 ? '#ff4f88' : '#d92e69'); }
    ell(ctx, 0, 3, 18, 21, '#ed3d78'); ell(ctx, -6, -5, 4, 4, '#ffc0d8');
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(18, -40, 34, -27); ctx.quadraticCurveTo(17, -14, 0, -16); ctx.fillStyle = '#63c76a'; ctx.fill(); ctx.restore();
  }
  function flowerIcon(ctx) { flower(ctx, 0, 0, 30, '#ff7eb6', 0); }

  MG.game('bloomcatch', {
    icon(ctx) { berry(ctx, 0, -5, 0.75, 0); ctx.beginPath(); ctx.moveTo(-36, 22); ctx.quadraticCurveTo(0, 48, 36, 22); Art.stroke(ctx, 6, '#7ee8ff'); },
    init() { this.x = 640; this.goal = 10; this.drops = []; this.spawn = 0.4; },
    say: 'Ягодка собирает малину для друзей! Веди корзинку пальцем и поймай десять ягод. Пропускать не страшно.',
    down(x) { this.x = M.clamp(x, 100, 1180); }, move(x) { this.x = M.clamp(x, 100, 1180); },
    tick(dt) {
      this.spawn -= dt;
      if (this.spawn <= 0) { this.spawn = 0.72; this.drops.push({ x: M.rnd(100, 1180), y: 105, v: 135 + this.lvl * 4 }); }
      for (const d of this.drops) {
        d.y += d.v * dt;
        if (!d.got && d.y > 520 && Math.abs(d.x - this.x) < 75) {
          d.got = true; this.score++; Sound.chime(0.9 + this.score * 0.07); G.burst(d.x, 535, { kind: 'heart', n: 6, colors: ['#ff7eb6', '#ffd23f'], speed: 120 });
          if (this.score >= this.goal) this.win('Десять малиновых ягод в корзинке! Ягодка очень доволен!');
        }
      }
      this.drops = this.drops.filter(d => !d.got && d.y < 650);
    },
    render(ctx, t) {
      for (const d of this.drops) berry(ctx, d.x, d.y, 0.7, t);
      Art.dragon(ctx, this.x, 630, 0.42, { kind: 'yagodka', t, happy: this.won });
      ctx.beginPath(); ctx.moveTo(this.x - 65, 520); ctx.quadraticCurveTo(this.x, 595, this.x + 65, 520); ctx.lineTo(this.x + 50, 508); ctx.quadraticCurveTo(this.x, 555, this.x - 50, 508); ctx.closePath(); ctx.fillStyle = '#c89050'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = LINE; ctx.stroke();
      MG.bar(ctx, this.score / this.goal, 'Малина: ' + this.score + ' / ' + this.goal, '#ff7eb6');
    },
  });

  MG.game('bloomcolors', {
    icon(ctx) { flower(ctx, -12, -8, 22, '#ff7eb6', 0); for (let i = 0; i < 3; i++) ell(ctx, -24 + i * 24, 30, 9, 9, PETALS[i]); },
    init() { this.target = M.ri(0, 3); this.goal = 8; },
    say: 'Подбери краску к каждому цветку! Посмотри на большой цветок и нажми на кружок такого же цвета.',
    down(x, y) {
      if (y < 520) return;
      for (let i = 0; i < 4; i++) if (Math.hypot(x - (370 + i * 180), y - 570) < 68) {
        if (i !== this.target) { Sound.boing(); Voice.say('Это другой цвет. Сравни с лепестками большого цветка!'); return; }
        this.score++; Sound.pop(1 + i * 0.12); G.burst(640, 320, { kind: 'confetti', n: 18, colors: [PETALS[i], '#ffffff'], speed: 220 });
        if (this.score >= this.goal) this.win('Восемь цветков нашли свои краски! Клумба стала ещё ярче!');
        else { let next = M.ri(0, 3); if (next === this.target) next = (next + 1) % 4; this.target = next; }
        return;
      }
    },
    render(ctx, t) {
      flower(ctx, 640, 315, 115, PETALS[this.target], t);
      for (let i = 0; i < 4; i++) { ell(ctx, 370 + i * 180, 570, 58, 58, PETALS[i]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); Art.sparkle(ctx, 350 + i * 180, 548, 10, '#ffffff'); }
      MG.bar(ctx, this.score / this.goal, 'Цветы: ' + this.score + ' / ' + this.goal, '#ffd23f'); MG.hint(ctx, 'Выбери такой же цвет внизу', 110);
    },
  });

  MG.game('bloommemory', {
    icon(ctx) { for (const x of [-21, 21]) { Art.rr(ctx, x - 18, -29, 36, 58, 8); ctx.fillStyle = x < 0 ? '#b07cff' : '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = LINE; ctx.stroke(); } flower(ctx, -21, 0, 11, '#ff7eb6', 0); flower(ctx, 21, 0, 11, '#ff7eb6', 0); },
    init() { this.cards = M.shuffle([0, 0, 1, 1, 2, 2]); this.open = []; this.matched = []; this.lock = 0; },
    say: 'На карточках спрятались цветы. Открывай по две и найди три одинаковые пары!',
    tick(dt) { if (this.lock > 0 && (this.lock -= dt) <= 0) this.open = []; },
    down(x, y) {
      if (this.lock > 0) return;
      for (let i = 0; i < 6; i++) {
        const px = 400 + (i % 3) * 240, py = 285 + ((i / 3) | 0) * 220;
        if (Math.abs(x - px) < 85 && Math.abs(y - py) < 85 && !this.matched.includes(i) && !this.open.includes(i)) {
          this.open.push(i); Sound.pop(1 + this.cards[i] * 0.15);
          if (this.open.length === 2) {
            const [a, b] = this.open;
            if (this.cards[a] === this.cards[b]) {
              this.matched.push(a, b); this.open = []; this.score = this.matched.length / 2; Sound.magic(); G.burst((px + 400 + ((a % 3) * 240)) / 2, py, { kind: 'star', n: 12, speed: 150 });
              if (this.matched.length === 6) this.win('Все цветочные пары найдены! Какая хорошая память!');
            } else this.lock = 0.8;
          }
          return;
        }
      }
    },
    render(ctx, t) {
      for (let i = 0; i < 6; i++) {
        const x = 400 + (i % 3) * 240, y = 285 + ((i / 3) | 0) * 220, show = this.open.includes(i) || this.matched.includes(i);
        Art.rr(ctx, x - 83, y - 83, 166, 166, 25); ctx.fillStyle = show ? '#fff8f0' : '#7655b8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = this.matched.includes(i) ? '#ffd23f' : '#d8c8ff'; ctx.stroke();
        if (show) flower(ctx, x, y, 50, PETALS[this.cards[i]], t); else { Art.roundStar(ctx, x, y, 34, '#d8c8ff', LINE); ell(ctx, x - 8, y - 9, 7, 5, '#ffffff'); }
      }
      MG.bar(ctx, this.score / 3, 'Пары: ' + this.score + ' / 3', '#b07cff');
    },
  });

  const PATH = [[240, 480], [390, 270], [570, 430], [730, 240], [870, 455], [1040, 300], [1080, 535]];
  MG.game('bloompath', {
    icon(ctx) { ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(-34, 24); ctx.quadraticCurveTo(-5, -35, 34, 10); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]); flower(ctx, -32, 22, 13, '#ff7eb6', 0); flower(ctx, 32, 8, 13, '#7ee8ff', 0); },
    init() { this.step = 0; },
    say: 'Проведи Ягодку по цветочной дорожке к дому. Нажимай на цветы по номерам: один, два, три и дальше!',
    down(x, y) {
      for (let i = 0; i < PATH.length; i++) {
        if (Math.hypot(x - PATH[i][0], y - PATH[i][1]) < 62) {
          if (i !== this.step) { Sound.boing(); Voice.say('Сначала найди номер ' + (this.step + 1) + '. Дорожка идёт по порядку!'); return; }
          this.step++; this.score = this.step; Sound.chime(0.75 + this.step * 0.1); G.burst(x, y, { kind: 'star', n: 9, speed: 140 });
          if (this.step === PATH.length) this.win('Вся дорожка расцвела! Ягодка добрался до уютного домика!');
          return;
        }
      }
    },
    render(ctx, t) {
      ctx.save(); ctx.setLineDash([8, 12]); ctx.beginPath(); PATH.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke(); ctx.restore();
      for (let i = 0; i < PATH.length; i++) {
        const [x, y] = PATH[i]; flower(ctx, x, y, 43, PETALS[i % 4], t);
        Art.ell(ctx, x, y, 19, 19, '#fff8e8'); UI.text(ctx, String(i + 1), x, y + 1, 25, '#4a346f', 'center', false);
        if (i < this.step) Art.roundStar(ctx, x + 38, y - 35, 14, '#ffd23f', LINE);
      }
      if (this.step < PATH.length) Art.dragon(ctx, PATH[this.step][0], PATH[this.step][1] + 70, 0.22, { kind: 'yagodka', t, happy: this.won });
      MG.bar(ctx, this.step / PATH.length, 'Цветы: ' + this.step + ' / ' + PATH.length, '#41d982');
    },
  });

  MG.game('bloommelody', {
    icon(ctx) { for (let i = 0; i < 4; i++) flower(ctx, -30 + i * 20, 10 - (i % 2) * 18, 13, PETALS[i], 0); },
    init() { this.wave = 0; this.seq = []; this.input = []; this.demo = true; this.clock = 0; this.show = -1; this.makeSong(); },
    makeSong() { this.seq = Array.from({ length: 3 + this.wave }, () => M.ri(0, 3)); this.input = []; this.demo = true; this.clock = 0; this.show = -1; },
    say: 'Цветочные колокольчики поют! Запомни песню и повтори её в том же порядке. Нужно спеть две песни.',
    tick(dt) {
      if (!this.demo) return;
      this.clock += dt; const idx = Math.floor(this.clock / 0.7), next = idx < this.seq.length ? this.seq[idx] : -1;
      if (next !== this.show && next >= 0) Sound.chime(0.8 + next * 0.17);
      this.show = next;
      if (this.clock > this.seq.length * 0.7 + 0.5) { this.demo = false; this.show = -1; Voice.say('Теперь повтори песню по цветам!'); }
    },
    down(x, y) {
      if (this.demo || y < 390) return;
      for (let i = 0; i < 4; i++) if (Math.abs(x - (370 + i * 180)) < 75) {
        Sound.chime(0.8 + i * 0.17); this.input.push(i); const at = this.input.length - 1;
        if (this.input[at] !== this.seq[at]) { Sound.boing(); Voice.say('Почти! Послушаем ту же песню ещё раз.'); this.makeSong(); return; }
        if (this.input.length === this.seq.length) {
          this.wave++; this.score = this.wave; Sound.magic(); G.burst(640, 360, { kind: 'star', n: 22, speed: 230 });
          if (this.wave >= 2) this.win('Обе цветочные песни прозвучали! Даже туча остановилась послушать.'); else this.makeSong();
        }
        return;
      }
    },
    render(ctx, t) {
      for (let i = 0; i < 4; i++) {
        const x = 370 + i * 180, active = this.show === i;
        if (active) { ctx.save(); ctx.globalAlpha = 0.45; ell(ctx, x, 465, 95, 95); ctx.fillStyle = Art.rg(ctx, x, 465, 95, PETALS[i], 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore(); }
        flower(ctx, x, 465, active ? 67 : 57, PETALS[i], t);
      }
      for (let i = 0; i < this.input.length; i++) Art.roundStar(ctx, 530 + i * 58, 300, 17, PETALS[this.input[i]], LINE);
      MG.bar(ctx, this.wave / 2, 'Песни: ' + this.wave + ' / 2', '#7ee8ff'); MG.hint(ctx, this.demo ? 'Слушай и запоминай' : 'Повтори в том же порядке', 108);
    },
  });

  MG.game('bloompuzzle', {
    icon: flowerIcon,
    init() { this.rot = [1, 2, 3, 1]; this.solvedFlash = 0; },
    say: 'Ветер повернул четыре части большого цветка. Нажимай на части и собери целую клумбу!',
    down(x, y) {
      for (let i = 0; i < 4; i++) {
        const px = 510 + (i % 2) * 260, py = 285 + ((i / 2) | 0) * 210;
        if (Math.abs(x - px) < 105 && Math.abs(y - py) < 90) {
          this.rot[i] = (this.rot[i] + 1) % 4; this.score = this.rot.filter(v => v === 0).length; Sound.pop(1 + this.rot[i] * 0.1);
          if (this.rot.every(v => v === 0)) this.win('Клумба собрана! Получился большой разноцветный цветок дружбы!');
          return;
        }
      }
    },
    render(ctx, t) {
      for (let i = 0; i < 4; i++) {
        const x = 510 + (i % 2) * 260, y = 285 + ((i / 2) | 0) * 210;
        Art.rr(ctx, x - 108, y - 86, 216, 172, 26); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = this.rot[i] === 0 ? '#ffd23f' : '#8f6cf2'; ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.rotate(this.rot[i] * Math.PI / 2);
        for (let p = 0; p < 3; p++) { const a = (-0.7 + p * 0.7) + (i % 2) * Math.PI; ell(ctx, Math.cos(a) * 40, Math.sin(a) * 40, 32, 22, PETALS[(i + p) % 4]); }
        Art.roundStar(ctx, 0, 0, 22, '#fff3a0', LINE); ctx.restore();
        if (this.rot[i] === 0) Art.sparkle(ctx, x + 85, y - 65, 12, '#ffffff');
      }
      MG.bar(ctx, this.score / 4, 'Части на месте: ' + this.score + ' / 4', '#ff9a3c'); MG.hint(ctx, 'Нажатие поворачивает одну часть', 105);
    },
  });

  const LIGHTS = [[210, 240], [380, 450], [510, 230], [660, 390], [810, 215], [1010, 430], [1090, 260], [720, 555]];
  MG.game('bloomlights', {
    icon(ctx) { for (const [x, y] of [[-25,12],[0,-20],[25,15]]) { Art.roundStar(ctx, x, y, 13, '#ffd23f', LINE); Art.sparkle(ctx, x + 13, y - 13, 7, '#ffffff'); } },
    init() { this.found = []; },
    say: 'Солнечные искорки спрятались между цветами. Найди и коснись всех восьми — они осветят путь домой дракончикам!',
    down(x, y) {
      for (let i = 0; i < LIGHTS.length; i++) {
        const px = LIGHTS[i][0] + Math.sin(G.t * 1.5 + i) * 14, py = LIGHTS[i][1] + Math.cos(G.t * 1.3 + i) * 10;
        if (!this.found.includes(i) && Math.hypot(x - px, y - py) < 65) {
          this.found.push(i); this.score = this.found.length; Sound.chime(0.75 + i * 0.07); G.burst(px, py, { kind: 'star', n: 16, speed: 180 });
          if (this.found.length === LIGHTS.length) this.win('Все восемь солнечных искр сияют! Цветляндия готова к большому празднику!');
          return;
        }
      }
    },
    render(ctx, t) {
      for (let i = 0; i < LIGHTS.length; i++) {
        const x = LIGHTS[i][0] + Math.sin(t * 1.5 + i) * 14, y = LIGHTS[i][1] + Math.cos(t * 1.3 + i) * 10, got = this.found.includes(i);
        if (!got) {
          ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 4 + i) * 0.15; ell(ctx, x, y, 58, 58); ctx.fillStyle = Art.rg(ctx, x, y, 58, '#fff8a0', 'rgba(255,255,255,0)', 0, 0); ctx.fill(); ctx.restore();
          Art.roundStar(ctx, x, y, 29 + Math.sin(t * 3 + i) * 3, '#ffd23f', LINE); Art.sparkle(ctx, x + 28, y - 26, 11, '#ffffff');
        } else { Art.heart(ctx, x, y, 28, '#ff7eb6'); Art.sparkle(ctx, x, y - 38, 9, '#ffffff'); }
      }
      MG.bar(ctx, this.score / LIGHTS.length, 'Искры: ' + this.score + ' / ' + LIGHTS.length, '#ffd23f'); MG.hint(ctx, 'Коснись каждой мерцающей звёздочки', 105);
    },
  });
})();
