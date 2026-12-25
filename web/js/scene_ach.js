// Достижения и настройки для взрослых
'use strict';
const DIFFS = [[0, 'Легко'], [2, 'Средне'], [4, 'Сложно'], [6, 'Очень сложно']];
const ACH_PAGE_SIZE = 54;
function achGrid() { return { compact: true, step: 54, half: 25 }; }
G.scenes.ach = {
  enter(args) {
    this.tab = args.tab || 'ach';
    this.page = 0; this.pages = Math.max(1, Math.ceil(ACH.length / ACH_PAGE_SIZE));
    UI.homeButton(this);
    this.tabA = UI.add(this, { x: 500, y: 64, w: 260, h: 66, label: 'Достижения', fontSize: 26, color: '#8f6cf2', onTap: () => this.setTab('ach') });
    this.tabL = { hidden: true };
    this.tabS = UI.add(this, { x: 780, y: 64, w: 260, h: 66, label: 'Для взрослых', fontSize: 26, color: '#5a5a7a', onTap: () => this.setTab('set') });
    this.achPrev = UI.add(this, { x: 190, y: 660, w: 230, h: 58, label: 'Назад', icon: 'back', iconX: -75, fontSize: 22, color: '#8f6cf2', hidden: true, onTap: () => { this.page = Math.max(0, this.page - 1); this.syncAchPages(); Sound.pop(0.95); } });
    this.achNext = UI.add(this, { x: 1090, y: 660, w: 230, h: 58, label: 'Ещё', icon: 'next', iconX: 70, fontSize: 22, color: '#7ee8ff', hidden: true, onTap: () => { this.page = Math.min(this.pages - 1, this.page + 1); this.syncAchPages(); Sound.pop(1.1); } });
    this.setBtns = [];
    DIFFS.forEach(([v, name], i) => this.setBtns.push(UI.add(this, { x: 330 + i * 210, y: 230, w: 196, h: 64, label: name, fontSize: name.length > 8 ? 22 : 26, color: '#5a5a7a', diff: v,
      onTap: () => { S.data.diff = v; S.save(); this.refresh(); } })));
    [[0, 'выкл'], [20, '20 мин'], [30, '30 мин'], [45, '45 мин']].forEach(([v, name], i) => this.setBtns.push(UI.add(this, { x: 520 + i * 170, y: 410, w: 156, h: 54, label: name, fontSize: 22, color: '#5a5a7a', brk: v,
      onTap: () => { S.data.breakMin = v; S.data.playSec = 0; S.save(); this.refresh(); } })));
    this.musicBtn = UI.add(this, { x: 435, y: 330, w: 300, h: 64, label: '', fontSize: 26, color: '#38d6c3', onTap: () => { Sound.setMusic(!S.data.music); this.refresh(); } });
    this.voiceBtn = UI.add(this, { x: 845, y: 330, w: 300, h: 64, label: '', fontSize: 26, color: '#38d6c3', onTap: () => { S.data.voice = !S.data.voice; S.save(); this.refresh(); } });
    this.updBtn = UI.add(this, { x: 640, y: 678, w: 420, h: 64, label: 'Проверить обновления', fontSize: 26, color: '#41d982',
      onTap: () => { if (window.Android && Android.checkUpdates) { Android.checkUpdates(); this.msg = 'Проверяю…'; setTimeout(() => this.readInfo(), 4000); } else this.msg = 'Доступно только в приложении'; } });
    this.resetBtn = UI.add(this, { x: 1105, y: 678, w: 290, h: 64, label: 'Сбросить прогресс', fontSize: 22, color: '#c8304a', onTap: () => this.openGate() });
    this.setBtns.push(this.musicBtn, this.voiceBtn, this.updBtn, this.resetBtn);
    // «взрослый» вопрос перед сбросом, чтобы ребёнок случайно не стёр игру
    this.gate = null;
    this.gateBtns = [0, 1, 2].map(i => UI.add(this, { x: 440 + i * 200, y: 430, w: 170, h: 80, label: '', fontSize: 34, color: '#8f6cf2', hidden: true, onTap: () => this.answerGate(i) }));
    this.gateCancel = UI.add(this, { x: 640, y: 560, w: 260, h: 64, label: 'Отмена', fontSize: 26, color: '#41d982', hidden: true, onTap: () => this.closeGate() });
    this.readInfo(); this.msg = '';
    this.setTab(this.tab);
  },
  openGate() {
    const a = M.ri(6, 9), b = M.ri(5, 9), r = a + b, opts = M.shuffle([r, r + M.pick([1, 2]), r - M.pick([1, 2, 3])]);
    this.gate = { a, b, r, opts };
    for (const btn of this.setBtns) btn.hidden = true;
    this.tabA.hidden = this.tabL.hidden = this.tabS.hidden = true;
    this.gateBtns.forEach((btn, i) => { btn.hidden = false; btn.label = String(opts[i]); });
    this.gateCancel.hidden = false;
  },
  closeGate() {
    this.gate = null;
    this.gateBtns.forEach(btn => { btn.hidden = true; }); this.gateCancel.hidden = true;
    this.tabA.hidden = this.tabS.hidden = false;
    this.setTab('set');
  },
  answerGate(i) {
    if (!this.gate) return;
    if (this.gate.opts[i] !== this.gate.r) { Sound.boing(); this.closeGate(); this.msg = 'Ответ неверный — прогресс не стёрт.'; return; }
    try { localStorage.removeItem(KEY); } catch (e) { }
    Voice.stop();
    location.reload();
  },
  readInfo() {
    this.info = null;
    try { if (window.Android && Android.updateInfo) this.info = JSON.parse(Android.updateInfo()); } catch (e) { }
    if (this.msg === 'Проверяю…') this.msg = '';
  },
  syncAchPages() {
    this.achPrev.hidden = this.tab !== 'ach' || this.page <= 0;
    this.achNext.hidden = this.tab !== 'ach' || this.page >= this.pages - 1;
  },
  visibleAchievements() { return ACH.slice(this.page * ACH_PAGE_SIZE, this.page * ACH_PAGE_SIZE + ACH_PAGE_SIZE); },
  setTab(tab) {
    this.tab = tab;
    this.tabA.color = tab === 'ach' ? '#8f6cf2' : '#5a5a7a';
    this.tabS.color = tab === 'set' ? '#8f6cf2' : '#5a5a7a';
    for (const b of this.setBtns) b.hidden = tab !== 'set';
    this.syncAchPages(); this.refresh();
  },
  refresh() {
    for (const b of this.setBtns) if (b.diff != null) b.color = S.data.diff === b.diff ? '#ff7eb6' : '#5a5a7a';
    for (const b of this.setBtns) if (b.brk != null) b.color = (S.data.breakMin || 0) === b.brk ? '#ff7eb6' : '#5a5a7a';
    this.musicBtn.label = S.data.music ? 'Музыка: вкл' : 'Музыка: выкл';
    this.voiceBtn.label = S.data.voice ? 'Голос: вкл' : 'Голос: выкл';
  },
  down(x, y) {
    if (this.tab !== 'ach') return;
    const a = this.hitCard(x, y);
    if (a) { Voice.say(a.title + '. ' + a.desc + '.'); Sound.pop(1); }
  },
  layout(i) { const c = i % 6, r = Math.floor(i / 6), grid = achGrid(); return { x: 140 + c * 200, y: 140 + r * grid.step }; },
  hitCard(x, y) {
    const half = achGrid().half + 2, visible = this.visibleAchievements();
    for (let i = 0; i < visible.length; i++) { const p = this.layout(i); if (Math.abs(x - p.x) < 96 && Math.abs(y - p.y) < half) return visible[i]; }
    return null;
  },
  draw(ctx) {
    const t = G.t;
    World.calm(ctx, t, 0.6);
    if (this.gate) {
      UI.text(ctx, 'Стереть весь прогресс?', 640, 170, 40, '#fff', 'center', true);
      UI.text(ctx, 'Планеты, вкусняшки, достижения и все истории начнутся заново. Отменить это нельзя.', 640, 235, 22, '#ffd6f0', 'center', false);
      UI.text(ctx, 'Вопрос для взрослых: сколько будет ' + this.gate.a + ' + ' + this.gate.b + '?', 640, 330, 30, '#ffd23f', 'center', true);
      return;
    }
    if (this.tab === 'ach') {
      UI.text(ctx, 'Получено: ' + Ach.count() + ' из ' + ACH.length + '  •  ' + (this.page + 1) + '/' + this.pages, 1120, 64, 18, '#ffd6f0', 'center', true);
      const grid = achGrid(), visible = this.visibleAchievements();
      visible.forEach((a, i) => {
        const p = this.layout(i), got = !!S.data.ach[a.id], k = Ach.progress(a), compact = grid.compact, half = grid.half;
        Art.rr(ctx, p.x - 96, p.y - half, 192, half * 2, 15); ctx.fillStyle = got ? 'rgba(255,248,230,0.97)' : 'rgba(60,40,110,0.8)'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = got ? '#ffd23f' : '#2a1650'; ctx.stroke();
        Art.ell(ctx, p.x - 66, p.y, compact ? 20 : 23, compact ? 20 : 23, got ? '#ffd23f' : '#4a3a70'); Art.stroke(ctx, 3);
        ctx.save(); if (!got) ctx.globalAlpha = 0.4; Art.icon(ctx, a.icon, p.x - 66, p.y, compact ? 0.42 : 0.48, t); ctx.restore();
        UI.text(ctx, a.title, p.x + 28, p.y - (compact ? 10 : 13), a.title.length > 18 ? 11 : a.title.length > 15 ? 13 : a.title.length > 12 ? 15 : 17, got ? '#5a3fa0' : '#d6c8ff', 'center', false);
        if (!got && !a.ok) { UI.progress(ctx, p.x - 36, p.y + 6, 118, compact ? 16 : 20, k, '#ff7eb6'); }
        else UI.text(ctx, got ? '★ получено' : 'ещё нет', p.x + 22, p.y + (compact ? 15 : 18), compact ? 13 : 15, got ? '#ff7eb6' : '#a898d0', 'center', false);
      });
    } else {
      UI.text(ctx, 'Сложность игр', 640, 170, 30, '#fff', 'center', true);
      UI.text(ctx, 'Сложность растёт сама с каждой победой; здесь — стартовый уровень.', 640, 280, 20, '#d6c8ff', 'center', false);
      UI.text(ctx, 'Перерыв:', 370, 412, 24, '#fff', 'center', true);
      const inf = this.info;
      let err = '';
      if (inf && inf.error) err = /404/.test(inf.error) ? 'Сервер обновлений недоступен (404): репозиторий на GitHub должен быть публичным.'
        : /Unknown|resolve|connect|timeout/i.test(inf.error) ? 'Нет связи с интернетом — проверим позже.' : 'Ошибка: ' + inf.error.slice(0, 70);
      const lines = inf ? [
        'Версия игры: ' + inf.webActive + '   (в APK: ' + inf.webBundled + ', скачано: ' + inf.webDownloaded + ')',
        'Версия приложения (APK): ' + inf.apk + (inf.remoteApk > inf.apk ? '   → доступна ' + inf.remoteApk : ''),
        'На сервере: игра ' + (inf.remoteWeb || '—') + '.  Статус: ' + inf.result,
      ].concat(err ? [err] : []) : ['Версия игры: ' + G.webVersion, 'Обновление по воздуху работает в Android-приложении.'];
      Art.rr(ctx, 140, 505, 1000, 135, 24); ctx.fillStyle = 'rgba(30,14,70,0.75)'; ctx.fill();
      lines.forEach((ln, i) => UI.text(ctx, ln, 640, 528 + i * 32, 20, i === 3 ? '#ffb3c8' : '#fff', 'center', false));
      if (this.msg) UI.text(ctx, this.msg, 360, 678, 22, '#ffd23f', 'center', true);
    }
  },
  drawTop(ctx) { },
};
