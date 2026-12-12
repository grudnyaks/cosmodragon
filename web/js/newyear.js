// «Минута перед Новым годом»: временное событие и постоянный снежный шар памяти.
// Праздничный контент отключается 15 января 2027 года в 00:00 по Москве.
'use strict';
const NY_END = Date.parse('2027-01-15T00:00:00+03:00');
const NY_CHAPTERS = [
  [
    { who: 'narrator', text: 'Снежинки вдруг полетели с земли обратно в небо. А на часах маяка навсегда остановилось время: 23 часа 59 минут.' },
    { who: 'ded', text: 'Добрый вечер, друзья! Я Дед Мороз. Мешок у меня пустой: без наступившего будущего у подарков даже имена стёрлись.' },
    { who: 'snegu', text: 'А я Снегурочка. Я уже всё осмотрела: последняя минута года раскололась на три осколка. Пойдём искать их вместе!' },
    { who: 'dragon', text: 'Можно я помогу? Мне так нравится праздник… Особенно когда все рядом.' },
  ],
  [
    { who: 'narrator', text: 'Луч маяка поймал первый осколок. На его грани виден дракончик, который с любопытством тянется к звёздным часам.' },
    { who: 'snegu', text: 'Это не след злодея. Это след желания — очень сильного и очень доброго. Но пока я не понимаю, какого именно.' },
    { who: 'ded', text: 'Следующий блик виден в Зазеркалье. Только смотреть нужно не на одну звезду, а сразу на обе!' },
  ],
  [
    { who: 'snegu', text: 'Второй осколок наш! Видишь: в отражении праздник уже закончился, но никто никуда не ушёл. Друзья остались вместе.' },
    { who: 'ded', text: 'Получается, кто-то боится не самого Нового года, а того, что будет после него.' },
    { who: 'dragon', text: 'После праздника всё становится обычным… А вдруг об этом все забудут?' },
  ],
  [
    { who: 'narrator', text: 'Третий осколок расцветает в снежном саду. Внутри него слышится тихое желание: «Пусть праздник не заканчивается».' },
    { who: 'snegu', text: 'Так это ты остановил время, дракончик! Ты хотел сохранить не снег и подарки, а своих друзей.' },
    { who: 'dragon', text: 'Я не хотел ничего ломать. Мне было так хорошо, что я пожелал: пусть никто никогда не уходит.' },
    { who: 'ded', text: 'Хорошие мгновения дороги нам не потому, что длятся вечно. Их можно сохранить не во льду, а в памяти. Давай покажем это дракончику.' },
  ],
  [
    { who: 'narrator', text: 'Одна звёздная искра превращается в подарок — не себе, а другому. И пустой мешок Деда Мороза снова начинает сиять.' },
    { who: 'snegu', text: 'Всё готово! Осталось двенадцать раз зажечь цифры на часах. Тогда последняя минута закончится, и Новый год наконец начнётся!' },
  ],
];
const NY_GIFT_LINES = {
  ded: 'Дед Мороз получил твою искру и рассмеялся: «Теперь я знаю, кому в первую очередь сказать спасибо в новом году!»',
  snegu: 'Снегурочка бережно подняла твою искру: «Подарок другому — самый верный способ запустить будущее!»',
  cloud: 'Тучка смутилась и устроила самый мягкий снегопад: «Мне ещё никогда не дарили настоящую звезду!»',
};

const NewYear = {
  data() { return S.data.newyear; },
  now() {
    const raw = new URLSearchParams(location.search).get('nydate');
    if (raw) { const n = Date.parse(raw); if (Number.isFinite(n)) return n; }
    return Date.now();
  },
  active() { return this.now() < NY_END; },
  hasMemory() { return !!(this.data() && this.data().complete); },
  init() {
    if (new URLSearchParams(location.search).has('nyreset')) {
      S.data.newyear = S.newYearDefaults();
      const c = Care.data(); c.owned = c.owned.filter(x => x !== 'starhat' && x !== 'snowscarf');
    }
    this.expire(); S.save();
    clearInterval(this.timer);
    this.timer = setInterval(() => this.checkExpiry(), 30000);
  },
  expire() {
    if (this.active()) return false;
    const d = this.data();
    if (!d.converted) {
      const left = Math.max(0, d.sparks || 0);
      if (left) { S.addTreats(left); d.sparks = 0; }
      d.converted = true; d.expiredAt = Date.now(); S.save();
    }
    return true;
  },
  checkExpiry() {
    if (!this.expire()) return;
    const eventScenes = ['newyear', 'newyearStory', 'newyearGift', 'newyearSecret', 'nyBeacon', 'nyMirror', 'nyGarden'];
    if (eventScenes.includes(G.sceneName) || (G.sceneName === 'newyearFinale' && !(G.scene && G.scene.memory))) {
      Voice.stop(); G.toast('Праздник вернулся в снежный шар!', 'star'); G.go('home');
    }
  },
  completeQuest(kind) {
    const d = this.data();
    if (!this.active() || d.shards[kind]) return;
    d.shards[kind] = true; d.sparks += 6;
    d.stage = kind === 'beacon' ? 2 : kind === 'mirror' ? 3 : 4;
    S.save(); Sound.magic();
    G.wait(2.2, () => { if (G.sceneName === ('ny' + kind[0].toUpperCase() + kind.slice(1))) G.go('newyearStory', { chapter: d.stage - 1 }); });
  },
  finish() {
    const d = this.data();
    d.complete = true; d.stage = 6;
    if (!d.rewards) {
      const c = Care.data();
      for (const id of ['starhat', 'snowscarf']) if (!c.owned.includes(id)) c.owned.push(id);
      d.rewards = true;
    }
    S.save();
  },
  primaryLabel() {
    return ['Начать историю', 'Найти осколок на маяке', 'Играть в Зазеркалье', 'Разбудить снежный сад', 'Выбрать подарок', 'Запустить Новый год', 'Пережить финал'][this.data().stage] || 'Продолжить';
  },
  primary() {
    const d = this.data();
    if (d.stage === 0) G.go('newyearStory', { chapter: 0 });
    else if (d.stage === 1) G.go('nyBeacon');
    else if (d.stage === 2) G.go('nyMirror');
    else if (d.stage === 3) G.go('nyGarden');
    else if (d.stage === 4) G.go('newyearGift');
    else if (d.stage === 5) G.go('newyearFinale');
    else G.go('newyearFinale', { memory: true });
  },

  // ---------- Графика события ----------
  snowflakeIcon(ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = color || '#e8fcff';
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.moveTo(0, -15); ctx.lineTo(-7, -21); ctx.moveTo(0, -15); ctx.lineTo(7, -21); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  },
  snow(ctx, t, n) {
    const v = G.view, w = v.x1 - v.x0, h = Math.max(720, v.y1 - v.y0);
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#e8fcff';
    for (let i = 0; i < (n || 40); i++) {
      const y = v.y0 + ((i * 97 + t * (18 + i % 5 * 6)) % h), x = v.x0 + ((i * 223) % w) + Math.sin(t * 0.7 + i) * 18;
      ctx.globalAlpha = 0.35 + (i % 4) * 0.13;
      if (i % 7 === 0) this.snowflakeIcon(ctx, x, y, 0.18 + (i % 3) * 0.04, '#ffffff');
      else { ctx.beginPath(); ctx.arc(x, y, 2 + i % 3, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  },
  winterBg(ctx, t, night) {
    const v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    g.addColorStop(0, night ? '#090c35' : '#243d83'); g.addColorStop(0.65, night ? '#354786' : '#8bbbea'); g.addColorStop(1, '#d9f4ff');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 2027, 140, t, 470);
    Art.ell(ctx, 1050, 170, 86, 86, '#fff6cf');
    Art.ell(ctx, 1025, 150, 14, 10, '#e5e5cf'); Art.ell(ctx, 1070, 190, 20, 14, '#e5e5cf');
    for (const [y, c, amp] of [[520, '#b8dff2', 90], [600, '#e3f5fc', 65], [675, '#f4fcff', 38]]) {
      ctx.beginPath(); ctx.moveTo(v.x0, 720); ctx.lineTo(v.x0, y);
      for (let x = v.x0; x <= v.x1 + 80; x += 80) ctx.quadraticCurveTo(x + 40, y - amp * (0.5 + 0.5 * Math.sin(x * 0.013)), x + 80, y);
      ctx.lineTo(v.x1, 720); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    }
    this.snow(ctx, t, 42);
  },
  tree(ctx, x, y, s, t, decor) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
    Art.rr(ctx, -22, -45, 44, 55, 10); ctx.fillStyle = '#7b4b2a'; ctx.fill();
    for (let i = 0; i < 3; i++) {
      const yy = -80 - i * 90, w = 155 - i * 30;
      ctx.beginPath(); ctx.moveTo(0, yy - 120); ctx.lineTo(-w, yy + 25); ctx.quadraticCurveTo(0, yy - 2, w, yy + 25); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#287a68' : '#319477'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#e8fcff'; ctx.stroke();
    }
    Art.roundStar(ctx, 0, -462, 34 + Math.sin(t * 3) * 3, '#fff3a0', '#6a4a8a');
    const colors = ['#ff7eb6', '#ffd23f', '#7ee8ff', '#b07cff', '#ff8a5a', '#ffffff'];
    for (let i = 0; i < (decor || 0); i++) {
      const yy = -115 - i * 48, xx = Math.sin(i * 2.4) * (105 - i * 9);
      Art.ell(ctx, xx, yy, 14, 14, colors[i % colors.length]); ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      if (Math.sin(t * 4 + i) > 0.65) Art.sparkle(ctx, xx + 18, yy - 14, 7, '#ffffff');
    }
    ctx.restore();
  },
  giftBox(ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Art.rr(ctx, -45, -40, 90, 80, 10); ctx.fillStyle = color || '#ff7eb6'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#4a2a6a'; ctx.stroke();
    ctx.fillStyle = '#fff3a0'; ctx.fillRect(-8, -40, 16, 80); ctx.fillRect(-45, -9, 90, 17);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 18, -49, 22, 12, sd * 0.3, 0, Math.PI * 2); ctx.fillStyle = '#fff3a0'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  },
  ded(ctx, x, y, s, t, talk) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 2); ctx.scale(s, s); ctx.lineJoin = 'round';
    // посох
    ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(115, -245); ctx.lineWidth = 10; ctx.strokeStyle = '#d8f8ff'; ctx.stroke(); Art.roundStar(ctx, 115, -260, 25, '#7ee8ff', '#35406f');
    for (const sd of [-1, 1]) Art.ell(ctx, sd * 42, 0, 35, 17, '#273453');
    Art.rr(ctx, -90, -190, 180, 195, 65); ctx.fillStyle = '#d94855'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#672b50'; ctx.stroke();
    Art.rr(ctx, -94, -190, 188, 24, 12); ctx.fillStyle = '#f7fcff'; ctx.fill(); Art.rr(ctx, -16, -188, 32, 190, 15); ctx.fill();
    Art.rr(ctx, -92, -85, 184, 28, 8); ctx.fillStyle = '#344264'; ctx.fill(); Art.rr(ctx, -20, -91, 40, 38, 7); ctx.fillStyle = '#ffd76a'; ctx.fill();
    Art.ell(ctx, 0, -222, 70, 67, '#ffd3b3');
    ctx.beginPath(); ctx.moveTo(-62, -215); ctx.quadraticCurveTo(-70, -105, 0, -88); ctx.quadraticCurveTo(70, -105, 62, -215); ctx.closePath(); ctx.fillStyle = '#f7fcff'; ctx.fill();
    for (const sd of [-1, 1]) { Art.ell(ctx, sd * 25, -237, 7, 9, '#293654'); Art.ell(ctx, sd * 49, -213, 14, 8, '#f3a3a3'); }
    Art.ell(ctx, 0, -215, 13, 11, '#ee9d8e');
    if (talk) Art.ell(ctx, 0, -190, 12, 9, '#75354b');
    ctx.beginPath(); ctx.moveTo(-75, -265); ctx.quadraticCurveTo(-20, -355, 52, -286); ctx.lineTo(75, -260); ctx.closePath(); ctx.fillStyle = '#d94855'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#672b50'; ctx.stroke();
    Art.rr(ctx, -78, -278, 152, 24, 12); ctx.fillStyle = '#f7fcff'; ctx.fill(); Art.ell(ctx, 56, -291, 18, 18, '#f7fcff');
    ctx.restore();
  },
  snegu(ctx, x, y, s, t, talk) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2 + 1) * 2); ctx.scale(s, s); ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) Art.ell(ctx, sd * 35, 0, 29, 14, '#33548b');
    ctx.beginPath(); ctx.moveTo(-60, -180); ctx.lineTo(-102, 0); ctx.quadraticCurveTo(0, 25, 102, 0); ctx.lineTo(60, -180); ctx.closePath(); ctx.fillStyle = '#62a7df'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#334d82'; ctx.stroke();
    for (const xx of [-45, 0, 45]) this.snowflakeIcon(ctx, xx, -75 - Math.abs(xx), 0.35, '#e8fcff');
    Art.rr(ctx, -104, -15, 208, 23, 11); ctx.fillStyle = '#f4fcff'; ctx.fill();
    Art.ell(ctx, 0, -220, 65, 65, '#ffd8bd');
    // коса
    for (let i = 0; i < 4; i++) Art.ell(ctx, 58 + Math.sin(t * 2 + i) * 3, -190 + i * 34, 17 - i * 2, 23, '#f2e2bd');
    for (const sd of [-1, 1]) { Art.ell(ctx, sd * 23, -229, 7, 9, '#294d79'); Art.ell(ctx, sd * 46, -207, 13, 8, '#f2a1aa'); }
    Art.ell(ctx, 0, -207, 9, 7, '#edaa95'); if (talk) Art.ell(ctx, 0, -188, 10, 8, '#88445b');
    ctx.beginPath(); ctx.moveTo(-70, -264); ctx.lineTo(-50, -320); ctx.lineTo(-18, -286); ctx.lineTo(0, -340); ctx.lineTo(20, -286); ctx.lineTo(52, -320); ctx.lineTo(70, -264); ctx.closePath(); ctx.fillStyle = '#83d5ef'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#e8fcff'; ctx.stroke();
    for (const xx of [-40, 0, 40]) Art.sparkle(ctx, xx, -282 - (xx === 0 ? 26 : 0), 9, '#ffffff');
    ctx.restore();
  },
  cloud(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 7); ctx.scale(s, s);
    for (const [xx, yy, r] of [[-50, 0, 43], [0, -25, 62], [55, 0, 45], [0, 15, 68]]) Art.ell(ctx, xx, yy, r, r * 0.75, '#e8f6ff');
    for (const sd of [-1, 1]) Art.ell(ctx, sd * 28, -4, 7, 10, '#39527c');
    ctx.beginPath(); ctx.arc(0, 10, 18, 0.15, Math.PI - 0.15); ctx.lineWidth = 5; ctx.strokeStyle = '#39527c'; ctx.stroke(); ctx.restore();
  },
  snowGlobe(ctx, x, y, s, t, secret) {
    const d = this.data(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    Art.rr(ctx, -150, 140, 300, 75, 25); ctx.fillStyle = '#5375ad'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#e8fcff'; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, '#273d83'); g.addColorStop(1, '#bfeaff'); ctx.fillStyle = g; ctx.fillRect(-170, -170, 340, 340);
    this.tree(ctx, 0, 130, 0.52, t, Math.max(3, d.decor));
    this.ded(ctx, -90, 130, 0.32, t, false); this.snegu(ctx, 95, 130, 0.32, t, false);
    for (let i = 0; i < 20; i++) { const yy = -150 + ((i * 47 + t * 15) % 290), xx = -145 + (i * 71 % 290); Art.ell(ctx, xx, yy, 3, 3, '#ffffff'); }
    ctx.restore(); ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = '#e8fcff'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.3; Art.ell(ctx, -55, -65, 34, 75, '#ffffff', -0.5); ctx.restore();
    if (secret) Art.roundStar(ctx, 0, 175, 25 + Math.sin(t * 4) * 2, '#fff3a0', '#6a4a8a');
    ctx.restore();
  },
};

// ---------- Праздничная поляна ----------
G.scenes.newyear = {
  enter() {
    if (!NewYear.active()) { G.go(NewYear.hasMemory() ? 'newyearMemory' : 'home'); return; }
    const d = NewYear.data(); d.visited = true; S.save();
    UI.homeButton(this);
    this.main = UI.add(this, { x: 640, y: 656, w: 480, h: 72, label: NewYear.primaryLabel(), fontSize: 27, color: '#d94f73', pulse: true, onTap: () => NewYear.primary() });
    this.decorate = UI.add(this, { x: 220, y: 656, w: 280, h: 64, label: 'Ёлка · 3 искры', fontSize: 24, color: '#319477', onTap: () => this.addDecor() });
    this.memory = UI.add(this, { x: 1080, y: 656, w: 250, h: 64, label: 'Снежный шар', fontSize: 24, color: '#5375ad', hidden: !d.complete, onTap: () => G.go('newyearMemory') });
    this.secret = UI.add(this, { x: 1080, y: 575, w: 250, h: 58, label: 'Тихий подарок', fontSize: 22, color: '#8f6cf2', hidden: !(d.complete && d.decor >= 3 && !d.secret), onTap: () => G.go('newyearSecret') });
    this.collect = [];
    for (let i = 0; i < 5; i++) this.collect.push({ x: 390 + i * 125, y: 180 + (i % 2) * 75, ph: i * 1.7 });
    Voice.say(d.complete ? 'Праздник сияет! Можно украшать ёлку, играть в снежки и пережить финал ещё раз.' : NewYear.primaryLabel() + '. А ещё лови большие снежинки — за них можно украсить ёлку!');
  },
  addDecor() {
    const d = NewYear.data();
    if (d.decor >= 6) { Voice.say('Ёлка уже вся сияет! Какая красота!'); return; }
    if (d.sparks < 3) { Sound.boing(); Voice.say('Нужно три снежные искры. Лови большие снежинки или проходи сюжетные игры!'); return; }
    d.sparks -= 3; d.decor++; S.save(); Sound.magic(); G.burst(640, 330, { kind: 'star', n: 22, speed: 220 });
    Voice.say(d.decor === 3 ? 'Три игрушки! За ёлкой появился тихий зеркальный блик. После финала загляни туда.' : 'Новая игрушка! Ёлка становится всё наряднее!');
  },
  down(x, y) {
    for (let i = this.collect.length - 1; i >= 0; i--) {
      const f = this.collect[i];
      if (Math.hypot(x - f.x, y - f.y) < 45) {
        this.collect.splice(i, 1); NewYear.data().sparks++; S.save(); Sound.chime(1.2); G.floatText(f.x, f.y, '+1 искра', '#fff3a0');
        G.wait(2, () => { if (G.scene === this) this.collect.push({ x: M.rnd(380, 900), y: M.rnd(170, 310), ph: M.rnd(0, 6) }); });
        return;
      }
    }
    if (Math.hypot(x - 230, y - 450) < 140) Voice.say('Дед Мороз: в новом году не обязательно становиться другим. Можно просто бережно сохранить всё хорошее!');
    else if (Math.hypot(x - 1040, y - 450) < 140) Voice.say('Снегурочка: если не знаешь, что делать, нажми на большую кнопку внизу. Я всегда подскажу следующий шаг!');
    else if (Math.hypot(x - 890, y - 520) < 90) { Sound.purr(1.3, { dragon: buddy() }); Voice.say('Дракончик: а после праздника вы ведь останетесь моими друзьями? Конечно, останетесь!'); }
  },
  update() {
    if (!this.main) return;
    const d = NewYear.data(); this.main.label = NewYear.primaryLabel(); this.decorate.disabled = d.sparks < 3 && d.decor < 6;
    this.memory.hidden = !d.complete; this.secret.hidden = !(d.complete && d.decor >= 3 && !d.secret);
    for (const f of this.collect) { f.y += Math.sin(G.t * 1.5 + f.ph) * 0.08; }
  },
  draw(ctx) {
    if (!this.collect) return;
    const t = G.t, d = NewYear.data(); NewYear.winterBg(ctx, t, d.stage < 5);
    NewYear.tree(ctx, 640, 590, 0.9, t, d.decor);
    NewYear.ded(ctx, 230, 590, 0.78, t, false); NewYear.snegu(ctx, 1030, 590, 0.78, t, false);
    Art.dragon(ctx, 885, 600, 0.42, { kind: buddy(), t, happy: d.complete, look: -1 });
    for (const f of this.collect) { NewYear.snowflakeIcon(ctx, f.x, f.y, 0.72 + Math.sin(t * 4 + f.ph) * 0.08, '#fff3a0'); }
    const titles = ['Снег, который падает вверх', 'Осколок на маяке', 'Осколок в Зазеркалье', 'Осколок в снежном саду', 'Подарок не себе', 'Последняя минута', 'Новый год начался!'];
    Art.rr(ctx, 260, 18, 760, 104, 28); ctx.fillStyle = 'rgba(22,29,81,0.82)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#c8f8ff'; ctx.stroke();
    UI.text(ctx, 'Минута перед Новым годом', 640, 46, 30, '#fff3a0', 'center', false);
    UI.text(ctx, titles[d.stage] || titles[0], 640, 89, 27, '#ffffff', 'center', false);
    for (let i = 0; i < 3; i++) {
      const on = [d.shards.beacon, d.shards.mirror, d.shards.garden][i];
      Art.crystal(ctx, 535 + i * 105, 170, 0.32, on ? '#fff3a0' : '#6680aa');
    }
  },
  drawTop(ctx) {
    Art.rr(ctx, G.view.x1 - 245, 20, 220, 60, 30); ctx.fillStyle = 'rgba(30,45,95,0.82)'; ctx.fill();
    NewYear.snowflakeIcon(ctx, G.view.x1 - 205, 50, 0.55, '#fff3a0'); UI.text(ctx, String(NewYear.data().sparks), G.view.x1 - 115, 52, 34, '#ffffff', 'center', false);
  },
};

// ---------- Сюжетные главы ----------
G.scenes.newyearStory = {
  enter(args) {
    if (!NewYear.active()) { G.go('home'); return; }
    this.ch = M.clamp((args && args.chapter) || 0, 0, NY_CHAPTERS.length - 1); this.i = 0;
    UI.add(this, { x: 1190, y: 640, r: 50, icon: 'next', color: '#41d982', pulse: true, onTap: () => this.next() }); this.say();
  },
  say() {
    const s = NY_CHAPTERS[this.ch][this.i]; Voice.say(s.text);
    if (s.who === 'dragon') Sound.purr(1.2, { dragon: buddy() });
  },
  next() {
    if (G.fadeDir) return;
    if (this.i + 1 < NY_CHAPTERS[this.ch].length) { this.i++; this.say(); return; }
    Voice.stop();
    if (this.ch === 0) NewYear.data().stage = Math.max(1, NewYear.data().stage);
    S.save(); G.go(this.ch === 4 ? 'newyearFinale' : 'newyear');
  },
  draw(ctx) {
    if (!NY_CHAPTERS[this.ch]) return;
    const t = G.t, s = NY_CHAPTERS[this.ch][this.i]; NewYear.winterBg(ctx, t, true);
    NewYear.tree(ctx, 640, 640, 0.65, t, NewYear.data().decor);
    NewYear.ded(ctx, 210, 640, 0.72, t, s.who === 'ded'); NewYear.snegu(ctx, 1060, 640, 0.72, t, s.who === 'snegu');
    Art.dragon(ctx, 840, 630, 0.52, { kind: buddy(), t, happy: s.who === 'dragon', look: -1, mouth: s.who === 'dragon' && Math.sin(t * 12) > 0 ? 0.4 : 0 });
    Art.rr(ctx, 100, 24, 1080, 165, 30); ctx.fillStyle = s.who === 'narrator' ? 'rgba(247,252,255,0.96)' : 'rgba(27,34,86,0.95)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#9de6f5'; ctx.stroke();
    const names = { ded: 'Дед Мороз', snegu: 'Снегурочка', dragon: Care.name(buddy()) };
    if (s.who !== 'narrator') UI.text(ctx, names[s.who], 140, 53, 22, s.who === 'narrator' ? '#334d82' : '#fff3a0', 'left', false);
    UI.wrap(ctx, s.text, 640, 116, 980, 25, s.who === 'narrator' ? '#28385f' : '#ffffff', 32);
  },
};

// ---------- Подарок другому ----------
G.scenes.newyearGift = {
  enter() {
    if (!NewYear.active()) { G.go('home'); return; }
    UI.homeButton(this); this.choices = ['ded', 'snegu', 'cloud'];
    this.btns = this.choices.map((id, i) => UI.add(this, { x: 300 + i * 340, y: 590, w: 280, h: 72, label: id === 'ded' ? 'Деду Морозу' : id === 'snegu' ? 'Снегурочке' : 'Тучке', fontSize: 25, color: ['#d94855', '#539bd4', '#6688bb'][i], onTap: () => this.choose(id) }));
    Voice.say('Кому подарим звёздную искру? Выбирай сердцем. Каждый подарок приведёт к Новому году!');
  },
  choose(id) { const d = NewYear.data(); d.gift = id; d.stage = 5; S.save(); Sound.magic(); G.go('newyearStory', { chapter: 4 }); },
  draw(ctx) {
    const t = G.t; NewYear.winterBg(ctx, t, false); UI.text(ctx, 'Подарок не себе', 640, 72, 46, '#fff3a0', 'center', true);
    Art.rr(ctx, 235, 100, 730, 125, 28); ctx.fillStyle = 'rgba(27,34,86,0.66)'; ctx.fill();
    UI.wrap(ctx, 'У тебя одна тёплая звёздная искра. Кому она сделает праздник особенно радостным?', 600, 162, 670, 25, '#ffffff', 32);
    NewYear.ded(ctx, 300, 510, 0.7, t, false); NewYear.snegu(ctx, 640, 510, 0.7, t, false); NewYear.cloud(ctx, 980, 385, 0.9, t);
    for (const x of [300, 640, 980]) NewYear.giftBox(ctx, x, 500, 0.42, '#ff7eb6');
  },
};

// ---------- Двенадцать ударов и постоянные награды ----------
G.scenes.newyearFinale = {
  enter(args) {
    this.memory = !!(args && args.memory);
    if (!NewYear.active() && !this.memory) { G.go(NewYear.hasMemory() ? 'newyearMemory' : 'home'); return; }
    this.on = Array(12).fill(false); this.done = false; this.k = 0;
    UI.homeButton(this);
    this.nextBtn = UI.add(this, { x: 1110, y: 640, w: 260, h: 68, label: this.memory ? 'В снежный шар' : 'На праздник!', fontSize: 25, color: '#41d982', pulse: true, hidden: true, onTap: () => G.go(this.memory ? 'newyearMemory' : 'newyear') });
    Voice.say(this.memory ? 'Снежный шар сохранил этот миг. Зажги двенадцать чисел ещё раз!' : 'Нажимай на все двенадцать чисел! Когда зажжётся последнее, наступит Новый год!');
  },
  down(x, y) {
    if (this.done) return;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, px = 640 + Math.cos(a) * 350, py = 390 + Math.sin(a) * 220;
      if (Math.hypot(x - px, y - py) < 48) {
        if (!this.on[i]) { this.on[i] = true; Sound.chime(0.75 + i * 0.055); G.burst(px, py, { kind: 'star', n: 12, speed: 170 }); }
        if (this.on.every(Boolean)) this.solve(); return;
      }
    }
  },
  solve() {
    this.done = true; if (!this.memory) NewYear.finish(); Sound.magic(); Sound.win(); G.tween(this, { k: 1 }, 2.2, G.ease.inOutQuad, () => { this.nextBtn.hidden = false; });
    for (let i = 0; i < 10; i++) setTimeout(() => G.burst(M.rnd(180, 1100), M.rnd(90, 520), { kind: 'confetti', n: 26, speed: 330 }), i * 180);
    const gift = NY_GIFT_LINES[NewYear.data().gift] || NY_GIFT_LINES.snegu;
    Voice.say('Двенадцать! С Новым годом! ' + gift + ' В гардеробе появились шапка звёздного года и шарф снежной искры. А праздник сохранится в снежном шаре памяти!');
  },
  draw(ctx) {
    const t = G.t; NewYear.winterBg(ctx, t, true);
    if (this.done) { ctx.save(); ctx.globalAlpha = this.k * 0.18; ctx.fillStyle = '#fff8d0'; ctx.fillRect(G.view.x0, G.view.y0, G.view.x1 - G.view.x0, G.view.y1 - G.view.y0); ctx.restore(); }
    Art.ell(ctx, 640, 390, 115, 115, 'rgba(30,40,100,0.82)'); ctx.lineWidth = 6; ctx.strokeStyle = '#c8f8ff'; ctx.stroke();
    Art.roundStar(ctx, 640, 390, 52 + Math.sin(t * 4) * 4, this.done ? '#fff3a0' : '#6a7eb8', '#ffffff');
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, x = 640 + Math.cos(a) * 350, y = 390 + Math.sin(a) * 220;
      Art.ell(ctx, x, y, 38, 38, this.on[i] ? '#fff3a0' : '#4c5a91'); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      UI.text(ctx, String(i + 1), x, y + 1, 25, this.on[i] ? '#35426d' : '#ffffff', 'center', false);
    }
    NewYear.ded(ctx, 170, 680, 0.55, t, this.done); NewYear.snegu(ctx, 1080, 680, 0.55, t, this.done);
    Art.dragon(ctx, 880, 670, 0.42, { kind: buddy(), t, happy: this.done, flying: this.done, lift: this.done ? 40 + Math.sin(t * 4) * 15 : 0 });
    MG.bar(ctx, this.on.filter(Boolean).length / 12, this.done ? 'С Новым годом!' : 'До Нового года: ' + this.on.filter(Boolean).length + ' / 12', '#fff3a0');
  },
};

// ---------- Постоянный снежный шар после отката ----------
G.scenes.newyearMemory = {
  enter() {
    if (!NewYear.hasMemory()) { G.go('home'); return; }
    UI.homeButton(this);
    UI.add(this, { x: 640, y: 645, w: 390, h: 68, label: 'Пережить финал ещё раз', fontSize: 25, color: '#5375ad', onTap: () => G.go('newyearFinale', { memory: true }) });
    Voice.say(NewYear.data().secret ? 'Внутри снежного шара сияет золотая снежинка. Даже тихие добрые дела оставляют свет.' : 'Праздник закончился, но не исчез. Он остался здесь — вместе с друзьями и твоим подарком.');
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#13183f'); g.addColorStop(1, '#44548d'); ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 1501, 150, t); NewYear.snowGlobe(ctx, 640, 335, 1, t, NewYear.data().secret);
    UI.text(ctx, 'Снежный шар памяти', 640, 65, 44, '#fff3a0', 'center', true);
    UI.text(ctx, NewYear.data().secret ? 'Здесь живёт и твой тихий подарок' : 'Хорошие мгновения остаются с нами', 640, 585, 25, '#ffffff', 'center', false);
  },
};

G.scenes.newyearSecret = {
  enter() {
    if (!NewYear.active() || !NewYear.hasMemory()) { G.go(NewYear.hasMemory() ? 'newyearMemory' : 'home'); return; }
    this.done = NewYear.data().secret; UI.homeButton(this);
    this.act = UI.add(this, { x: 640, y: 635, w: 360, h: 68, label: this.done ? 'В снежный шар' : 'Оставить подарок', fontSize: 25, color: '#8f6cf2', onTap: () => this.place() });
    Voice.say(this.done ? 'Отражение бережно хранит твой подарок.' : 'За ёлкой нашлось маленькое пустое зеркало. Можно оставить подарок без имени — просто для того, кто его найдёт.');
  },
  place() {
    if (this.done) { G.go('newyearMemory'); return; }
    NewYear.data().secret = true; this.done = true; S.save(); this.act.label = 'В снежный шар'; Sound.magic();
    for (let i = 0; i < 5; i++) setTimeout(() => G.burst(640, 360, { kind: 'star', n: 20, speed: 220, colors: ['#fff3a0', '#ffffff', '#d8baff'] }), i * 170);
    Voice.say('В отражении кто-то улыбнулся. В снежном шаре появилась золотая снежинка — память о добром деле без награды и аплодисментов.');
  },
  draw(ctx) {
    const t = G.t; NewYear.winterBg(ctx, t, true);
    ctx.save(); ctx.translate(640, 420); ctx.beginPath(); ctx.ellipse(0, -70, 150, 210, 0, 0, Math.PI * 2); ctx.fillStyle = '#252d69'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = '#c8f8ff'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 3) * 0.1; Art.ell(ctx, -40, -120, 45, 100, '#ffffff', -0.45); ctx.restore();
    if (this.done) { NewYear.giftBox(ctx, 0, 30, 0.9, '#b07cff'); Art.roundStar(ctx, 0, -130, 36 + Math.sin(t * 4) * 4, '#fff3a0', '#ffffff'); }
    ctx.restore(); UI.text(ctx, 'Тихий подарок', 640, 70, 44, '#fff3a0', 'center', true);
    Art.rr(ctx, 300, 535, 680, 58, 29); ctx.fillStyle = 'rgba(27,34,86,0.76)'; ctx.fill();
    UI.text(ctx, this.done ? 'Подарок сохранился в снежном шаре' : 'Подарок без имени — для того, кто его найдёт', 640, 565, 23, '#ffffff', 'center', false);
  },
};

// ---------- Сезонный слой над привычной игрой ----------
(function () {
  const home = G.scenes.home, oldEnter = home.enter, oldDraw = home.draw, oldUpdate = home.update;
  home.enter = function () {
    oldEnter.apply(this, arguments);
    if (NewYear.active() || NewYear.hasMemory()) {
      this.nyBtn = UI.add(this, { x: G.view.x0 + 52 + 9 * 78, y: 56, r: 35, color: NewYear.active() ? '#4f9bd8' : '#7868a8', pulse: NewYear.active() && !NewYear.data().complete,
        place: b => { b.x = G.view.x0 + 52 + 9 * 78; b.y = 56; },
        draw: ctx => NewYear.active() ? NewYear.snowflakeIcon(ctx, 0, 0, 0.85, '#ffffff') : NewYear.snowGlobe(ctx, 0, 0, 0.13, G.t, NewYear.data().secret),
        onTap: () => { Voice.stop(); G.go(NewYear.active() ? 'newyear' : 'newyearMemory'); } });
      if (NewYear.active() && NewYear.data().stage === 0) setTimeout(() => { if (G.scene === this && !this.busy) G.toast('На маяке появился снежный след!', 'star'); }, 2400);
    }
  };
  home.update = function (dt) { oldUpdate.call(this, dt); if (this.nyBtn) this.nyBtn.pulse = NewYear.active() && !NewYear.data().complete; };
  home.draw = function (ctx) {
    oldDraw.apply(this, arguments);
    if (NewYear.active()) {
      // Гирлянда и снег не закрывают игровые кнопки.
      ctx.save(); ctx.beginPath(); ctx.moveTo(G.view.x0, 125); ctx.quadraticCurveTo(640, 190, G.view.x1, 125); ctx.lineWidth = 4; ctx.strokeStyle = '#334f70'; ctx.stroke();
      for (let i = 0; i < 15; i++) { const x = G.view.x0 + 40 + i * ((G.view.x1 - G.view.x0 - 80) / 14), y = 132 + Math.sin(i / 14 * Math.PI) * 45; Art.ell(ctx, x, y, 6, 9, ['#ff7eb6', '#fff3a0', '#7ee8ff'][i % 3]); }
      ctx.restore(); NewYear.snow(ctx, G.t, 24);
    }
  };
  const map = G.scenes.map, mapEnter = map.enter, mapDraw = map.draw;
  map.enter = function () {
    mapEnter.apply(this, arguments);
    if (NewYear.active()) UI.add(this, { x: G.view.x1 - 70, y: 65, r: 40, color: '#4f9bd8', pulse: !NewYear.data().complete,
      place: b => { b.x = G.view.x1 - 70; b.y = 65; },
      draw: ctx => NewYear.snowflakeIcon(ctx, 0, 0, 0.95, '#ffffff'), onTap: () => { Voice.stop(); G.go('newyear'); } });
  };
  map.draw = function (ctx) { mapDraw.apply(this, arguments); if (NewYear.active()) NewYear.snow(ctx, G.t, 28); };
})();
