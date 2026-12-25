// Двадцать одна игра Звёздного рубежа: без наказательных таймеров и потери набранного прогресса.
'use strict';
(function () {
  function sfGame(key, id, mode, def) {
    def.noDragon = true; def.sfWorld = id; def.sfMode = mode;
    if (!def.icon) def.icon = function (ctx) { const game = STARFRONTIER_BY_ID[id].games.find(g => g.scene === key); sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, 0, 0, 32, game ? game.color : SF_CONFIG[id].color, 0, true); };
    MG.game(key, def);
  }
  function actor(ctx, sc, t, x, y, s) {
    Starfrontier.drawCharacter(ctx, sc.sfWorld, x == null ? 170 : x, y == null ? 635 : y, s || 0.4, t, { happy: sc.won, solid: true });
  }
  function hit(list, x, y, pad) {
    for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; if (!o.done && Math.hypot(x - o.x, y - o.y) < (o.r || 45) + (pad == null ? 15 : pad)) return i; }
    return -1;
  }
  function burst(o, color) { Sound.chime(0.8 + Math.random() * 0.35); G.burst(o.x, o.y, { kind: 'star', n: 10, colors: [color, '#ffffff'], speed: 130 }); }

  function tapGame(key, id, title, text) {
    sfGame(key, id, 'tap', {
      say: text,
      init() { this.items = SF_POINTS.map((q, i) => ({ x: q[0], y: q[1], r: 47, color: SF_COLORS[i], done: false })); },
      down(x, y) { const i = hit(this.items, x, y); if (i < 0) { Voice.say('Коснись любого большого светящегося знака. Можно в любом порядке!'); return; } const o = this.items[i]; o.done = true; this.score++; burst(o, o.color); if (this.score === 6) this.win('Все шесть знаков откликнулись! ' + SF_CONFIG[id].short + ' очень рад общей работе.'); },
      render(ctx, t) {
        MG.bar(ctx, this.score / 6, title + ': ' + this.score + ' / 6', SF_CONFIG[id].color); MG.hint(ctx, 'Касайся больших знаков в любом порядке', 105);
        this.items.forEach((o, i) => { ctx.save(); if (o.done) ctx.globalAlpha = 0.55; Art.ell(ctx, o.x, o.y, 63 + Math.sin(t * 3 + i) * 4, 63 + Math.sin(t * 3 + i) * 4, o.done ? 'rgba(255,243,160,0.25)' : 'rgba(30,25,65,0.28)'); sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, o.x, o.y, 36, o.done ? '#fff3a0' : o.color, t + i, true); if (!o.done) Art.sparkle(ctx, o.x, o.y, 55, '#ffffff'); ctx.restore(); }); actor(ctx, this, t);
      },
    });
  }

  function matchGame(key, id, title, text) {
    sfGame(key, id, 'match', {
      say: text,
      init() {
        this.items = Array.from({ length: 4 }, (_, i) => ({ x: 280 + i * 240, y: 220, sx: 280 + i * 240, sy: 220, tx: 280 + i * 240, ty: 475, r: 48, color: SF_COLORS[i], done: false })); this.drag = -1;
      },
      down(x, y) { this.drag = hit(this.items, x, y, 22); },
      move(x, y) { if (this.drag >= 0) { const o = this.items[this.drag]; o.x = M.clamp(x, 75, 1205); o.y = M.clamp(y, 145, 595); } },
      up(x, y) {
        if (this.drag < 0) return; this.move(x, y); const o = this.items[this.drag]; this.drag = -1;
        if (Math.hypot(o.x - o.tx, o.y - o.ty) < 95) { o.x = o.tx; o.y = o.ty; o.done = true; this.score++; burst(o, o.color); if (this.score === 4) this.win('Все четыре части нашли свои места! Цвета помогли друзьям не перепутать дорогу.'); }
        else { o.x = o.sx; o.y = o.sy; Sound.boing(); Voice.say('Это место другого цвета. Вернись к кругу такого же цвета и попробуй ещё раз!'); }
      },
      render(ctx, t) {
        MG.bar(ctx, this.score / 4, title + ': ' + this.score + ' / 4', SF_CONFIG[id].color); MG.hint(ctx, 'Перетаскивай предметы к кругам того же цвета', 105);
        this.items.forEach(o => { ctx.save(); ctx.setLineDash([9, 8]); Art.ell(ctx, o.tx, o.ty, 76, 76); ctx.lineWidth = 7; ctx.strokeStyle = o.color; ctx.stroke(); ctx.restore(); if (o.done) sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, o.x, o.y, 38, o.color, t, true); });
        this.items.forEach((o, i) => { if (!o.done) { Art.ell(ctx, o.x, o.y, 60, 60, 'rgba(255,255,255,0.18)'); sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, o.x, o.y, 38, o.color, t + i, true); if (this.drag === i) Art.sparkle(ctx, o.x, o.y, 60, '#ffffff'); } });
      },
    });
  }

  const ROUTES = {
    topotuniya: [[190, 500], [360, 350], [545, 455], [730, 285], [930, 420], [1090, 245]],
    lentosvetiya: [[175, 260], [350, 445], [545, 260], [735, 465], [925, 280], [1100, 440]],
    mertsaniya: [[180, 480], [350, 290], [545, 410], [735, 235], [920, 430], [1100, 275]],
    chasoviya: [[175, 455], [345, 280], [535, 430], [725, 255], [920, 410], [1100, 235]],
    puhoviya: [[170, 290], [355, 460], [540, 285], [735, 440], [925, 250], [1105, 425]],
    ehoniya: [[180, 470], [350, 330], [535, 455], [720, 270], [915, 425], [1100, 290]],
  };
  function routeGame(key, id, title, text) {
    sfGame(key, id, 'route', {
      say: text,
      init() { this.route = ROUTES[id]; this.step = 0; this.drag = false; this.path = []; },
      down(x, y) { this.drag = true; this.move(x, y); },
      move(x, y) {
        if (!this.drag || this.step >= this.route.length) return; const q = this.route[this.step]; if (Math.hypot(x - q[0], y - q[1]) > 72) return;
        this.path.push(q.slice()); this.step++; this.score = this.step; Sound.pop(0.75 + this.step * 0.07); G.burst(q[0], q[1], { kind: 'dot', n: 10, colors: [SF_CONFIG[id].color, '#ffffff'], speed: 110 });
        if (this.step === this.route.length) this.win('Маршрут соединён от начала до конца! Можно отпускать палец: пройденные точки всегда остаются.');
      },
      up() { this.drag = false; },
      render(ctx, t) {
        MG.bar(ctx, this.step / this.route.length, title + ': ' + this.step + ' / ' + this.route.length, SF_CONFIG[id].color); MG.hint(ctx, 'Веди по очереди к самому яркому кругу', 105);
        sfLine(ctx, this.route, 'rgba(255,255,255,0.25)', 15, [9, 12]); sfLine(ctx, this.path, SF_CONFIG[id].color, 12);
        this.route.forEach((q, i) => { const past = i < this.step, next = i === this.step; ctx.save(); ctx.globalAlpha = past || next ? 1 : 0.35; Art.ell(ctx, q[0], q[1], next ? 47 + Math.sin(t * 4) * 5 : 34, next ? 47 + Math.sin(t * 4) * 5 : 34, past ? '#fff3a0' : 'rgba(30,25,65,0.4)'); ctx.lineWidth = 5; ctx.strokeStyle = next ? '#ffffff' : SF_CONFIG[id].color; ctx.stroke(); if (next) UI.text(ctx, i ? 'СЮДА' : 'НАЧНИ', q[0], q[1] - 65, 19, '#ffffff', 'center', true); ctx.restore(); });
      },
    });
  }

  function holdGame(key, id, title, text) {
    sfGame(key, id, 'hold', {
      say: text,
      init() { this.items = [[300, 245], [640, 220], [980, 245], [640, 475]].map((q, i) => ({ x: q[0], y: q[1], r: 65, charge: 0, color: SF_COLORS[i], done: false })); this.active = -1; },
      down(x, y) { this.active = hit(this.items, x, y, 25); if (this.active < 0) Voice.say('Нажми на большой круг и держи палец, пока кольцо не наполнится. Можно отпустить и продолжить!'); },
      move(x, y) { if (this.active >= 0 && Math.hypot(x - this.items[this.active].x, y - this.items[this.active].y) > 105) this.active = -1; },
      up() { this.active = -1; },
      tick(dt) {
        if (this.active < 0) return; const o = this.items[this.active]; o.charge = Math.min(1, o.charge + dt * 1.15);
        if (o.charge >= 1 && !o.done) { o.done = true; this.score++; this.active = -1; burst(o, o.color); if (this.score === 4) this.win('Четыре кольца наполнены! Спокойное удержание помогло использовать особенность героя без спешки.'); }
      },
      render(ctx, t) {
        MG.bar(ctx, this.score / 4, title + ': ' + this.score + ' / 4', SF_CONFIG[id].color); MG.hint(ctx, 'Нажми и удерживай • Набранное не исчезает', 105);
        this.items.forEach((o, i) => {
          Art.ell(ctx, o.x, o.y, 82, 82, 'rgba(25,20,60,0.35)'); ctx.beginPath(); ctx.arc(o.x, o.y, 69, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o.charge); ctx.lineWidth = 15; ctx.strokeStyle = o.done ? '#fff3a0' : o.color; ctx.stroke();
          sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, o.x, o.y, 34, o.done ? '#fff3a0' : o.color, t + i, true); if (this.active === i) Art.sparkle(ctx, o.x, o.y, 85, '#ffffff'); if (o.done) UI.text(ctx, 'ГОТОВО', o.x, o.y + 112, 19, '#fff3c0', 'center', true);
        }); actor(ctx, this, t, 155, 650, 0.34);
      },
    });
  }

  function catchGame(key, id, title, text) {
    sfGame(key, id, 'catch', {
      say: text,
      init() { this.basketX = 640; this.drops = Array.from({ length: 4 }, (_, i) => ({ x: 280 + i * 240, y: 145 - i * 95, speed: 95 + i * 9, color: SF_COLORS[i] })); },
      down(x) { this.basketX = M.clamp(x, 150, 1130); }, move(x) { this.basketX = M.clamp(x, 150, 1130); },
      tick(dt) {
        for (const o of this.drops) {
          o.y += o.speed * dt;
          if (o.y > 500 && o.y < 575 && Math.abs(o.x - this.basketX) < 115) {
            this.score++; Sound.pop(0.85 + this.score % 5 * 0.08); G.burst(o.x, 525, { kind: 'star', n: 9, colors: [o.color, '#ffffff'] }); o.y = 135; o.x = 220 + M.rnd(0, 840); o.speed = 95 + Math.min(45, this.score * 3);
            if (this.score >= 8) { this.win('Восемь подарков пойманы! Пропущенные просто возвращались наверх, а всё пойманное оставалось у друзей.'); return; }
          } else if (o.y > 595) { o.y = 130; o.x = 220 + M.rnd(0, 840); Sound.boing(); }
        }
      },
      render(ctx, t) {
        MG.bar(ctx, this.score / 8, title + ': ' + this.score + ' / 8', SF_CONFIG[id].color); MG.hint(ctx, 'Двигай большую чашу внизу влево и вправо', 105);
        this.drops.forEach((o, i) => { sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, o.x, o.y, 25, o.color, t + i, true); sfLine(ctx, [[o.x, o.y - 50], [o.x, o.y - 25]], 'rgba(255,255,255,0.35)', 5); });
        ctx.beginPath(); ctx.moveTo(this.basketX - 120, 505); ctx.quadraticCurveTo(this.basketX - 95, 605, this.basketX, 610); ctx.quadraticCurveTo(this.basketX + 95, 605, this.basketX + 120, 505); ctx.closePath(); ctx.fillStyle = SF_CONFIG[id].color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff3c0'; ctx.stroke(); Art.ell(ctx, this.basketX, 510, 120, 24, '#554c78');
      },
    });
  }

  function rotateGame(key, id, title, text) {
    sfGame(key, id, 'rotate', {
      say: text,
      init() { const pts = [[270, 250, 0], [640, 210, 1], [1010, 250, 2], [435, 475, 3], [845, 475, 0]]; this.nodes = pts.map((q, i) => ({ x: q[0], y: q[1], want: q[2], rot: (q[2] + 1 + i % 3) % 4, r: 65, done: false })); },
      down(x, y) {
        const i = hit(this.nodes, x, y, 20); if (i < 0) return; const o = this.nodes[i]; o.rot = (o.rot + 1) % 4; Sound.pop(0.9);
        if (o.rot === o.want) { o.done = true; this.score++; burst(o, SF_COLORS[i]); if (this.score === 5) this.win('Все пять деталей повернуты к своим зелёным стрелкам! Общая конструкция заработала.'); }
      },
      render(ctx, t) {
        MG.bar(ctx, this.score / 5, title + ': ' + this.score + ' / 5', SF_CONFIG[id].color); MG.hint(ctx, 'Касайся деталь, пока луч не совпадёт со стрелкой', 105);
        this.nodes.forEach((o, i) => {
          const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(angles[o.want]); ctx.beginPath(); ctx.moveTo(70, 0); ctx.lineTo(100, 0); ctx.lineTo(82, -15); ctx.moveTo(100, 0); ctx.lineTo(82, 15); ctx.lineWidth = 6; ctx.strokeStyle = '#41d982'; ctx.stroke(); ctx.restore();
          Art.ell(ctx, o.x, o.y, 66, 66, o.done ? '#4b9c96' : '#5c527a'); ctx.lineWidth = 6; ctx.strokeStyle = o.done ? '#fff3a0' : SF_COLORS[i]; ctx.stroke(); ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(angles[o.rot]); Art.rr(ctx, 0, -9, 70, 18, 9); ctx.fillStyle = o.done ? '#ffffff' : SF_COLORS[i]; ctx.fill(); ctx.restore(); Art.ell(ctx, o.x, o.y, 14, 14, '#fff3c0');
        });
      },
    });
  }

  function finaleGame(key, id, title, text) {
    sfGame(key, id, 'final', {
      say: text,
      init() { this.lamps = SF_POINTS.map((q, i) => ({ x: q[0], y: q[1] + (q[1] > 350 ? -20 : 0), r: 43, color: SF_COLORS[i], done: false })); this.ready = false; },
      down(x, y) {
        if (this.ready && Math.hypot(x - 640, y - 590) < 85) { this.win('Большой общий знак зажжён! ' + SF_CONFIG[id].short + ' готов к финалу собственной истории.'); return; }
        const i = hit(this.lamps, x, y, 18); if (i < 0) return; const o = this.lamps[i]; o.done = true; this.score++; burst(o, o.color);
        if (this.score === 6) { this.ready = true; Sound.magic(); Voice.say('Все шесть огней готовы! Теперь коснись большой звезды внизу по центру.'); }
      },
      render(ctx, t) {
        MG.bar(ctx, this.score / 6, title + ': ' + this.score + ' / 6', SF_CONFIG[id].color); MG.hint(ctx, this.ready ? 'Коснись большой звезды внизу!' : 'Зажги шесть огней в любом порядке', 105);
        this.lamps.forEach((o, i) => { Art.ell(ctx, o.x, o.y, 54, 54, o.done ? '#fff3a0' : 'rgba(35,28,70,0.4)'); sfToken(ctx, STARFRONTIER_BY_ID[id].frontier, o.x, o.y, 30, o.done ? '#ffffff' : o.color, t + i, true); });
        Art.ell(ctx, 640, 590, this.ready ? 72 + Math.sin(t * 4) * 5 : 52, this.ready ? 72 + Math.sin(t * 4) * 5 : 52, this.ready ? '#ffd23f' : '#58516e'); Art.roundStar(ctx, 640, 590, this.ready ? 45 : 30, this.ready ? '#ffffff' : '#888197', '#594771'); if (this.ready) Art.sparkle(ctx, 640, 590, 75, '#ffffff');
      },
    });
  }

  tapGame('bullbells', BULL_PLANET.id, 'Колокольные холмы', 'Коснись шести колокольчиков в любом порядке. Каждый ответит мягким звоном и останется включённым.');
  matchGame('bullstones', BULL_PLANET.id, 'Камни для арок', 'Перетащи четыре камня к разметке такого же цвета. Громик поддержит арку, пока ты выбираешь место.');
  routeGame('bullpath', BULL_PLANET.id, 'Осторожные шаги', 'Проведи маршрут через светящиеся следы. Громик пойдёт только за твоим спокойным пальцем.');
  holdGame('bullstrength', BULL_PLANET.id, 'Сила без спешки', 'Удерживай четыре каменные опоры, пока кольца не наполнятся. Громик будет прикладывать ровно столько силы, сколько нужно.');
  catchGame('bullseeds', BULL_PLANET.id, 'Урожай для моста', 'Двигай чашу и поймай восемь семян для садов у моста. Пропущенные семена возвращаются наверх.');
  rotateGame('bullarches', BULL_PLANET.id, 'Звёздные арки', 'Поверни пять арок к зелёным стрелкам. Каждая правильная арка зафиксируется сама.');
  finaleGame('bullchimes', BULL_PLANET.id, 'Большой перезвон', 'Зажги шесть колокольных огней, а затем коснись большой звезды. Это подготовит финальный перезвон.');

  tapGame('catstars', CAT_PLANET.id, 'Звёзды на хвосте', 'Коснись шести сине-белых звёзд. Лента осторожно перенесёт их на разные острова своим длинным телом.');
  matchGame('catribbons', CAT_PLANET.id, 'Ленты по цвету', 'Перетащи четыре световые ленты к островам такого же цвета. Неправильная лента просто вернётся.');
  routeGame('catpath', CAT_PLANET.id, 'Между островами', 'Проведи путь по светящимся кругам. По нему Лента протянет мягкий мост между островами.');
  holdGame('catstretch', CAT_PLANET.id, 'Мягкое растяжение', 'Удерживай четыре световые петли. Лента будет вытягиваться плавно, без рывков и торопливости.');
  catchGame('catparcels', CAT_PLANET.id, 'Посылки с небес', 'Двигай чашу и поймай восемь посылок для жителей островов. Ничего не разобьётся и не потеряется.');
  rotateGame('catknots', CAT_PLANET.id, 'Волшебные узелки', 'Поверни пять узелков к зелёным стрелкам. Так ленты не запутаются даже на самом длинном коте.');
  finaleGame('catlights', CAT_PLANET.id, 'Лентосветный фестиваль', 'Зажги шесть праздничных огней и коснись большой звезды. Лента готовит общую гирлянду!');

  tapGame('ghostwisps', GHOST_PLANET.id, 'Огоньки в тумане', 'Коснись шести мерцающих огоньков. Мерцай пролетит к ним сквозь туман и позовёт остальных.');
  matchGame('ghostkeys', GHOST_PLANET.id, 'Ключи двух миров', 'Перетащи четыре призрачных ключа к замкам такого же цвета. Мерцай пронесёт их сквозь двери.');
  routeGame('ghostpath', GHOST_PLANET.id, 'Тропа сквозь туман', 'Соедини светящиеся круги по очереди. Туман не стирает уже найденный путь.');
  holdGame('ghostforms', GHOST_PLANET.id, 'Две формы Мерцая', 'Удерживай четыре круга: сначала Мерцай станет осязаемым и возьмёт огонёк, потом снова сможет стать прозрачным.');
  catchGame('ghostlights', GHOST_PLANET.id, 'Ловец отражений', 'Двигай чашу и поймай восемь отражений. Пропущенный огонёк не гаснет, а снова поднимается.');
  rotateGame('ghostdoors', GHOST_PLANET.id, 'Двери-фонари', 'Поверни пять лучей к зелёным стрелкам. Мерцай пройдёт внутри и проверит каждую дверь.');
  finaleGame('ghostdawn', GHOST_PLANET.id, 'Рассветный узор', 'Зажги шесть частей рассветного узора, затем коснись большой звезды. Мерцай останется призраком — и это прекрасно!');

  tapGame('turtledawns', TURTLE_PLANET.id, 'Лучи доброго утра', 'Коснись шести золотых лучей в любом порядке. Темпа поможет каждому часовому холму встретить своё утро.');
  matchGame('turtlegears', TURTLE_PLANET.id, 'Шестерёнки по цвету', 'Перетащи четыре шестерёнки к часам такого же цвета. Неверная деталь спокойно вернётся на место.');
  routeGame('turtlepath', TURTLE_PLANET.id, 'Дорожка солнца', 'Проведи солнечный луч по светящимся кругам. Уже найденный путь не исчезнет, если отпустить палец.');
  holdGame('turtlependulum', TURTLE_PLANET.id, 'Спокойный маятник', 'Удерживай четыре маятника, пока кольца не наполнятся. Здесь важен спокойный темп, а не скорость.');
  catchGame('turtleminutes', TURTLE_PLANET.id, 'Ловец минуток', 'Двигай чашу и поймай восемь золотых минуток. Пропущенные не исчезают, а возвращаются наверх.');
  rotateGame('turtlehands', TURTLE_PLANET.id, 'Стрелки на место', 'Поверни пять часовых лучей к зелёным стрелкам. Каждый правильный луч зафиксируется сам.');
  finaleGame('turtlechorus', TURTLE_PLANET.id, 'Большой часовой хор', 'Зажги шесть колокольных огней и коснись большой звезды. Каждый звук займёт своё место в общем хоре.');

  tapGame('sheepclouds', SHEEP_PLANET.id, 'Облачные дома', 'Коснись шести пушистых знаков. Пух вернёт каждому дому мягкое облачное крыльцо.');
  matchGame('sheepblankets', SHEEP_PLANET.id, 'Пледы по цвету', 'Перетащи четыре облачных пледа к домам такого же цвета. Неверный плед просто вернётся.');
  routeGame('sheeppath', SHEEP_PLANET.id, 'Пушистая дорожка', 'Проведи дорогу через светящиеся круги. Пух будет сплетать нити следом, а готовые участки останутся.');
  holdGame('sheepwool', SHEEP_PLANET.id, 'Мягкие клубочки', 'Удерживай четыре клубка, пока кольца не наполнятся. Можно отпустить и продолжить — петли не распустятся.');
  catchGame('sheepcatch', SHEEP_PLANET.id, 'Лови пушинки', 'Двигай чашу и поймай восемь светлых пушинок. Пропущенные снова поднимутся к облакам.');
  rotateGame('sheeplooms', SHEEP_PLANET.id, 'Звёздные прялки', 'Поверни пять прялок к зелёным стрелкам. Так облачные нити сплетутся в прочную дорогу.');
  finaleGame('sheepfestival', SHEEP_PLANET.id, 'Праздник облачной шерсти', 'Зажги шесть праздничных огней и коснись большой звезды. Пух готовит мягкий мост для всех гостей!');

  tapGame('echorings', BAT_PLANET.id, 'Кольца доброго эха', 'Коснись шести светящихся колец. Каждое покажет, как голос Эхи дружелюбно возвращается от стен.');
  matchGame('echostones', BAT_PLANET.id, 'Звенящие камни', 'Перетащи четыре камня к нишам такого же цвета. Свет подскажет дорогу, запоминать звуки не нужно.');
  routeGame('echopath', BAT_PLANET.id, 'Тропа ответов', 'Соедини светящиеся круги по очереди. Эха полетит следом, а найденные ответы останутся видимыми.');
  holdGame('echovoice', BAT_PLANET.id, 'Тихий и смелый голос', 'Удерживай четыре звуковых круга, пока кольца не наполнятся. Эха поздоровается с каждым отражением.');
  catchGame('echolights', BAT_PLANET.id, 'Светлячки в гроте', 'Двигай чашу и поймай восемь светлячков. Пропущенные огоньки не гаснут и возвращаются наверх.');
  rotateGame('echodoors', BAT_PLANET.id, 'Двери звуковых лучей', 'Поверни пять лучей к зелёным стрелкам. Свет покажет, как эхо находит открытые проходы.');
  finaleGame('echosong', BAT_PLANET.id, 'Песня всех пещер', 'Зажги шесть частей светящейся песни и коснись большой звезды. Эха больше не боится собственного голоса!');
})();
