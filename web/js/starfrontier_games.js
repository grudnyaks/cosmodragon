// Общие визуальные и игровые помощники для самостоятельных миров рубежа.
// Топотуния и Лентосветия сохраняют собственные модули; четыре следующих мира
// используют только этот UI-слой, но не общие игровые фабрики.
'use strict';
const DeepGames = (() => {
  const clamp = M.clamp;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function game(key, id, mode, title, def, icon) {
    def.noDragon = true; def.sfWorld = id; def.sfMode = mode; def.decor = true;
    def.say = ''; def.title = title;
    def.icon = function (ctx, t) { icon(ctx, t || 0); };
    MG.game(key, def);
  }
  function header(ctx, sc, k, title, color) {
    Art.rr(ctx, 390, 20, 500, 64, 29); ctx.fillStyle = 'rgba(20,23,58,0.8)'; ctx.fill();
    UI.text(ctx, title || sc.title || '', 640, 44, 23, '#ffffff', 'center', true);
    Art.rr(ctx, 425, 65, 430, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    if (k > 0) { Art.rr(ctx, 425, 65, 430 * clamp(k, 0, 1), 8, 4); ctx.fillStyle = color || '#b8fff0'; ctx.fill(); }
  }
  function path(ctx, pts, color, width, dash) {
    if (!pts || pts.length < 2) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = width || 5; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
  }
  function hand(ctx, a, b, t) {
    if (!a || !b) return; const p = (t * 0.48) % 1, k = p < 0.75 ? G.ease.inOutQuad(p / 0.75) : 1;
    const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
    ctx.save(); ctx.globalAlpha = p > 0.88 ? (1 - p) / 0.12 : 0.75; path(ctx, [a, b], '#ffffff', 4, [7, 10]);
    Art.ell(ctx, x, y, 22, 22, 'rgba(255,255,255,0.25)'); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    path(ctx, [[x + 7, y + 12], [x + 22, y + 38]], '#ffffff', 12); ctx.restore();
  }
  function circleHand(ctx, x, y, r, t, start) {
    const a = (start || 0) + t * 1.15, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.setLineDash([7, 10]); ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]);
    Art.ell(ctx, px, py, 22, 22, 'rgba(255,255,255,0.25)'); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  }
  function pop(x, y, color, n, kind) {
    Sound.chime(0.9 + Math.random() * 0.25); G.burst(x, y, { kind: kind || 'star', n: n || 14, colors: [color || '#b8fff0', '#ffffff'], speed: 145 });
  }
  function character(ctx, id, x, y, s, t, opts) { Starfrontier.drawCharacter(ctx, id, x, y, s, t, opts || {}); }
  function cloud(ctx, x, y, s, color, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha == null ? 1 : alpha;
    const p = [[-58,5,43],[-28,-22,48],[14,-30,54],[55,-5,43],[12,10,62]];
    for (const q of p) { Art.ell(ctx, q[0], q[1], q[2], q[2] * 0.76, color || '#fff8fc'); }
    ctx.restore();
  }
  function rock(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = r * (i % 2 ? 0.86 : 1); const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.closePath(); ctx.fillStyle = color || '#665e91'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.stroke(); ctx.restore();
  }
  function gear(ctx, x, y, r, color, rot, teeth) {
    const n = teeth || 12; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr = i % 2 ? r * 0.84 : r; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff0c0'; ctx.stroke();
    Art.ell(ctx, 0, 0, r * 0.36, r * 0.36, '#4c5670'); Art.ell(ctx, 0, 0, r * 0.15, r * 0.15, '#fff3a0'); ctx.restore();
  }
  function arrow(ctx, x, y, dir, color, s) {
    const a = dir === 'left' ? Math.PI : dir === 'up' ? -Math.PI / 2 : dir === 'down' ? Math.PI / 2 : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s || 1, s || 1); path(ctx, [[-25,0],[22,0]], color || '#ffffff', 10); path(ctx, [[7,-15],[24,0],[7,15]], color || '#ffffff', 9); ctx.restore();
  }
  function flame(ctx, x, y, r, color, t, on) {
    ctx.save(); ctx.globalAlpha = on === false ? 0.35 : 1; Art.ell(ctx, x, y, r * 1.25, r * 1.25, 'rgba(30,28,68,0.42)');
    Art.roundStar(ctx, x, y, r * (0.75 + Math.sin(t * 4) * 0.04), on === false ? '#77718e' : color, '#ffffff'); ctx.restore();
  }
  function nextButton(sc, id, replay) {
    UI.homeButton(sc); sc.nextBtn = UI.add(sc, { x: 1200, y: 620, r: 50, icon: 'next', color: '#41d982', pulse: true, hidden: !replay, onTap: () => G.go('home') });
  }
  function complete(sc, id, colors) {
    Starfrontier.finish(id); sc.nextBtn.hidden = false; Sound.win();
    G.burst(640, 340, { kind: 'confetti', n: 110, colors: colors || [SF_CONFIG[id].color, '#ffffff', '#fff3a0'], speed: 360 }); Voice.say(SF_CONFIG[id].finale);
  }
  function knob(ctx, x, y, color, t, r) {
    Art.ell(ctx, x, y, r || 27, r || 27, 'rgba(255,255,255,0.2)'); ctx.lineWidth = 5; ctx.strokeStyle = color || '#ffffff'; ctx.stroke();
    Art.sparkle(ctx, x, y, (r || 27) + 10 + Math.sin(t * 5) * 3, color || '#ffffff');
  }
  return { clamp, dist, angleDiff, game, header, path, hand, circleHand, pop, character, cloud, rock, gear, arrow, flame, nextButton, complete, knob };
})();
