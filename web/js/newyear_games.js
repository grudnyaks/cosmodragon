// Три сюжетных задания события «Минута перед Новым годом».
// Все игры визуальные, без повторения мелодий и без проигрыша за ошибку.
'use strict';
(function () {
  const TAU = Math.PI * 2;
  function enterQuest(scene, kind, text) {
    if (!NewYear.active()) { G.go(NewYear.hasMemory() ? 'newyearMemory' : 'home'); return false; }
    if (NewYear.data().shards[kind]) { G.go('newyear'); return false; }
    scene.kind = kind; scene.score = 0; scene.won = false;
    UI.homeButton(scene); Voice.say(text); return true;
  }
  function questWin(scene) {
    if (scene.won) return;
    scene.won = true; Sound.win(); Sound.purr(1.4, { dragon: buddy() });
    G.burst(640, 340, { kind: 'star', n: 34, speed: 300, colors: ['#fff3a0', '#ffffff', '#7ee8ff'] });
    Voice.say('Осколок последней минуты найден! Возвращаемся к друзьям!');
    NewYear.completeQuest(scene.kind);
  }
  function shard(ctx, t, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2) * 0.12);
    Art.crystal(ctx, 0, 45, 0.85 + Math.sin(t * 4) * 0.04, '#fff3a0');
    for (let i = 0; i < 4; i++) Art.sparkle(ctx, Math.cos(t + i * 1.57) * 60, Math.sin(t + i * 1.57) * 65 - 10, 9, '#ffffff');
    ctx.restore();
  }

  // 1. Луч маяка ловит снежинки, которые летят вверх.
  G.scenes.nyBeacon = {
    enter() {
      if (!enterQuest(this, 'beacon', 'Веди луч маяка пальцем и лови большие снежинки! Они летят вверх, потому что время остановилось. Нужно восемь снежинок.')) return;
      this.goal = 8; this.light = { x: 640, y: 355 }; this.flakes = [];
      for (let i = 0; i < 7; i++) this.flakes.push(this.makeFlake(190 + i * 67));
    },
    makeFlake(y) { return { x: M.rnd(285, 1040), y: y == null ? M.rnd(650, 790) : y, v: M.rnd(42, 66), ph: M.rnd(0, TAU), r: M.rnd(0.48, 0.7) }; },
    down(x, y) { if (!this.won) { this.light.x = M.clamp(x, 245, 1080); this.light.y = M.clamp(y, 160, 565); } },
    move(x, y) { this.down(x, y); },
    update(dt) {
      if (this.won || !this.flakes) return;
      for (let i = 0; i < this.flakes.length; i++) {
        const f = this.flakes[i]; f.y -= f.v * dt; f.x += Math.sin(G.t * 1.4 + f.ph) * 15 * dt;
        if (Math.hypot(f.x - this.light.x, f.y - this.light.y) < 76) {
          this.score++; Sound.chime(0.85 + this.score * 0.055);
          G.burst(f.x, f.y, { kind: 'star', n: 10, speed: 140, colors: ['#ffffff', '#fff3a0', '#7ee8ff'] });
          G.floatText(f.x, f.y, '+1', '#fff3a0'); this.flakes[i] = this.makeFlake();
          if (this.score >= this.goal) { questWin(this); return; }
        } else if (f.y < 125) this.flakes[i] = this.makeFlake();
      }
    },
    draw(ctx) {
      if (!this.light) return;
      const t = G.t; NewYear.winterBg(ctx, t, true);
      // Маяк и широкий мягкий луч.
      ctx.save(); ctx.globalAlpha = 0.19;
      ctx.beginPath(); ctx.moveTo(190, 525); ctx.lineTo(this.light.x - 85, this.light.y - 85); ctx.lineTo(this.light.x + 85, this.light.y + 85); ctx.closePath(); ctx.fillStyle = '#fff9bd'; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(120, 680); ctx.lineTo(150, 525); ctx.lineTo(230, 525); ctx.lineTo(265, 680); ctx.closePath(); ctx.fillStyle = '#f4fcff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#43578b'; ctx.stroke();
      for (const y of [565, 625]) { ctx.fillStyle = '#d94f63'; ctx.fillRect(143 - (y - 565) * 0.12, y, 102 + (y - 565) * 0.25, 24); }
      Art.rr(ctx, 139, 485, 104, 55, 15); ctx.fillStyle = '#354b7b'; ctx.fill(); Art.ell(ctx, 191, 508, 27, 22, '#fff3a0');
      const glow = ctx.createRadialGradient(this.light.x, this.light.y, 12, this.light.x, this.light.y, 100);
      glow.addColorStop(0, 'rgba(255,250,190,0.48)'); glow.addColorStop(0.7, 'rgba(255,250,190,0.15)'); glow.addColorStop(1, 'rgba(255,250,190,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(this.light.x, this.light.y, 100, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(this.light.x, this.light.y, 72 + Math.sin(t * 4) * 4, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#fff3a0'; ctx.stroke();
      for (const f of this.flakes) NewYear.snowflakeIcon(ctx, f.x, f.y, f.r, '#e8fcff');
      if (this.won) shard(ctx, t, 640, 350);
      Art.dragon(ctx, 1080, 675, 0.34, { kind: buddy(), t, happy: this.won, look: -1 });
      MG.bar(ctx, this.score / this.goal, 'Снежинки в луче: ' + this.score + ' / ' + this.goal, '#fff3a0');
      MG.hint(ctx, this.won ? 'Первый осколок сияет!' : 'Касайся экрана и веди светящийся круг', 105);
    },
  };

  // 2. Игрок собирает созвездие, а отражение повторяет каждый шаг.
  const CONSTELLATIONS = [
    [[-155, -80], [-45, -150], [85, -105], [150, 15], [40, 120], [-120, 85]],
    [[0, -165], [110, -75], [165, 65], [30, 135], [-125, 95], [-160, -55]],
  ];
  G.scenes.nyMirror = {
    enter() {
      if (!enterQuest(this, 'mirror', 'Собери два созвездия! Нажимай на сияющую звезду слева, а отражение справа повторит твою линию. Ошибиться не страшно.')) return;
      this.round = 0; this.step = 0; this.goal = 2; this.pause = 0;
    },
    pos(i, right) { const p = CONSTELLATIONS[this.round][i], cx = right ? 920 : 360; return [cx + (right ? -p[0] : p[0]), 385 + p[1]]; },
    down(x, y) {
      if (this.won || this.pause > 0) return;
      for (let i = 0; i < CONSTELLATIONS[this.round].length; i++) {
        const [px, py] = this.pos(i, false);
        if (Math.hypot(x - px, y - py) < 48) {
          if (i !== this.step) { Sound.boing(); Voice.say('Сначала нажми звезду, вокруг которой сияет белое кольцо!'); return; }
          this.step++; Sound.chime(0.8 + this.step * 0.07); G.burst(px, py, { kind: 'star', n: 8, speed: 120 });
          if (this.step === CONSTELLATIONS[this.round].length) {
            this.score++; this.pause = 1.35; Sound.magic();
            if (this.score >= this.goal) { questWin(this); return; }
            Voice.say('Первое созвездие зажглось в обоих мирах! Теперь второе!');
            G.wait(1.25, () => { if (G.scene === this) { this.round = 1; this.step = 0; } });
          }
          return;
        }
      }
    },
    update(dt) { this.pause = Math.max(0, this.pause - dt); },
    draw(ctx) {
      if (!CONSTELLATIONS[this.round]) return;
      const t = G.t; NewYear.winterBg(ctx, t, true);
      ctx.save(); ctx.fillStyle = 'rgba(19,20,66,0.42)'; ctx.fillRect(90, 155, 1100, 480); ctx.restore();
      ctx.save(); ctx.setLineDash([8, 12]); ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(640, 635); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke(); ctx.restore();
      UI.text(ctx, 'Звёздный мир', 360, 175, 26, '#d8fbff', 'center', true); UI.text(ctx, 'Отражение', 920, 175, 26, '#ffd8f0', 'center', true);
      for (const right of [false, true]) {
        ctx.save(); if (right) ctx.globalAlpha = 0.82;
        if (this.step > 1) {
          ctx.beginPath(); for (let i = 0; i < this.step; i++) { const [x, y] = this.pos(i, right); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = right ? '#ff9ad5' : '#7ee8ff'; ctx.stroke();
        }
        for (let i = 0; i < CONSTELLATIONS[this.round].length; i++) {
          const [x, y] = this.pos(i, right), done = i < this.step, next = i === this.step && !right;
          if (next) { ctx.beginPath(); ctx.arc(x, y, 40 + Math.sin(t * 5) * 5, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
          Art.roundStar(ctx, x, y, done ? 25 : 21, done ? '#fff3a0' : right ? '#ff9ad5' : '#7ee8ff', '#35426d');
        }
        ctx.restore();
      }
      if (this.won) shard(ctx, t, 640, 375);
      MG.bar(ctx, this.score / this.goal, 'Созвездия: ' + this.score + ' / ' + this.goal, '#ff9ad5');
      MG.hint(ctx, this.won ? 'Второй осколок сияет!' : 'Нажимай звезду с белым кольцом', 105);
    },
  };

  // 3. Зимний сад: простые и наглядные смешения основных цветов.
  const INKS = [
    { id: 'red', name: 'красный', c: '#ff4d5e', x: 400 },
    { id: 'yellow', name: 'жёлтый', c: '#ffd23f', x: 640 },
    { id: 'blue', name: 'голубой', c: '#3fb8ff', x: 880 },
  ];
  const RECIPES = [
    { name: 'оранжевый', c: '#ff9a2a', needs: ['red', 'yellow'] },
    { name: 'зелёный', c: '#41c862', needs: ['yellow', 'blue'] },
    { name: 'фиолетовый', c: '#a05ae0', needs: ['red', 'blue'] },
  ];
  function flower(ctx, x, y, s, color, open, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 15); ctx.quadraticCurveTo(-12, 75, 0, 125); ctx.lineWidth = 10; ctx.strokeStyle = '#45956f'; ctx.stroke();
    Art.ell(ctx, -22, 78, 28, 13, '#57b982', -0.45); Art.ell(ctx, 23, 98, 28, 13, '#57b982', 0.45);
    const k = M.clamp(open, 0, 1);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, r = 37 * k;
      Art.ell(ctx, Math.cos(a) * r, Math.sin(a) * r, 18 + 17 * k, 12 + 18 * k, color, a);
    }
    Art.ell(ctx, 0, 0, 22, 22, '#fff3a0'); ctx.lineWidth = 4; ctx.strokeStyle = '#765178'; ctx.stroke();
    if (k > 0.9) Art.sparkle(ctx, 50, -48, 9 + Math.sin(t * 4) * 2, '#ffffff');
    ctx.restore();
  }
  G.scenes.nyGarden = {
    enter() {
      if (!enterQuest(this, 'garden', 'Разбудим три зимних цветка! Выбирай две краски внизу. Красный и жёлтый дадут оранжевый, жёлтый и голубой — зелёный, а красный и голубой — фиолетовый.')) return;
      this.round = 0; this.goal = 3; this.selected = []; this.phase = 'choose'; this.bloom = 0;
    },
    down(x, y) {
      if (this.won || this.phase !== 'choose') return;
      for (const ink of INKS) if (Math.hypot(x - ink.x, y - 580) < 65) {
        if (this.selected.includes(ink.id)) { this.selected = this.selected.filter(id => id !== ink.id); Sound.pop(0.8); return; }
        this.selected.push(ink.id); Sound.pop(1 + this.selected.length * 0.18);
        if (this.selected.length === 2) this.mix();
        return;
      }
    },
    mix() {
      const r = RECIPES[this.round], good = r.needs.every(id => this.selected.includes(id));
      if (good) {
        this.phase = 'bloom'; this.bloom = 0; Sound.magic();
        G.tween(this, { bloom: 1 }, 0.8, G.ease.outBack, () => {
          this.score++; G.burst(640, 310, { kind: 'star', n: 18, speed: 200, colors: [r.c, '#fff3a0', '#ffffff'] });
          if (this.score >= this.goal) { questWin(this); return; }
          Voice.say('Цветок проснулся! Теперь попробуем другой цвет.');
          G.wait(0.9, () => { if (G.scene === this) { this.round++; this.selected = []; this.bloom = 0; this.phase = 'choose'; } });
        });
      } else {
        this.phase = 'oops'; Sound.boing(); Voice.say('Этот цвет не подходит цветку. Сейчас краски вернутся, и попробуем ещё раз!');
        G.wait(0.9, () => { if (G.scene === this) { this.selected = []; this.phase = 'choose'; } });
      }
    },
    draw(ctx) {
      const t = G.t, r = RECIPES[this.round]; if (!r) return; NewYear.winterBg(ctx, t, false);
      for (let i = 0; i < 7; i++) flower(ctx, 190 + i * 150, 470 + (i % 2) * 35, 0.42, '#9fb9cd', 0.65, t);
      Art.rr(ctx, 390, 160, 500, 280, 45); ctx.fillStyle = 'rgba(32,48,92,0.52)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#c8f8ff'; ctx.stroke();
      flower(ctx, 640, 330, 1.05, this.phase === 'choose' || this.phase === 'oops' ? '#a8bdd0' : r.c, this.phase === 'choose' || this.phase === 'oops' ? 0.32 : this.bloom, t);
      Art.ell(ctx, 640, 180, 34, 12, r.c);
      // Чаша показывает выбранные краски.
      Art.ell(ctx, 640, 486, 94, 28, '#354b73');
      for (let i = 0; i < this.selected.length; i++) { const ink = INKS.find(q => q.id === this.selected[i]); Art.ell(ctx, 615 + i * 50, 477, 34, 18, ink.c); }
      for (const ink of INKS) {
        const selected = this.selected.includes(ink.id);
        ctx.beginPath(); ctx.arc(ink.x, 580, selected ? 58 : 51, 0, TAU); ctx.fillStyle = ink.c; ctx.fill(); ctx.lineWidth = selected ? 8 : 5; ctx.strokeStyle = selected ? '#ffffff' : '#35426d'; ctx.stroke();
        UI.text(ctx, ink.name, ink.x, 656, 23, '#ffffff', 'center', true);
        if (selected) UI.text(ctx, '✓', ink.x, 580, 38, '#ffffff', 'center', true);
      }
      if (this.won) shard(ctx, t, 640, 315);
      MG.bar(ctx, this.score / this.goal, 'Цветы: ' + this.score + ' / ' + this.goal, '#41d982');
      MG.hint(ctx, this.won ? 'Третий осколок сияет!' : 'Цель: ' + r.name + ' цвет · выбери две краски', 100);
    },
  };
})();
