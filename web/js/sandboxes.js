// Орбитальная песочница открывается после глобального финала.
// Ракетная лаборатория — самостоятельное направление с отдельным входом на карте.
'use strict';

G.scenes.sandboxHub = {
  enter() {
    if (!Constellation.data().completed) { G.go('map'); return; }
    UI.add(this, { x: G.view.x0 + 70, y: 70, r: 46, icon: 'map', color: '#8f6cf2', place: b => { b.x = G.view.x0 + 70; }, onTap: () => G.go('map') });
    Voice.say('Это орбитальная песочница. Строй собственные системы и проверяй их устойчивость.');
  },
  down(x, y) {
    if (x > 380 && x < 900 && y > 155 && y < 575) G.go('livingGalaxySlots');
  },
  draw(ctx) {
    const t = G.t, v = G.view, g = ctx.createLinearGradient(0, v.y0, 0, v.y1);
    g.addColorStop(0, '#090625'); g.addColorStop(1, '#30204c');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    Art.stars(ctx, 42424, 180, t);
    UI.text(ctx, 'Орбитальная песочница', 640, 65, 42, '#fff3c0', 'center', true);
    UI.text(ctx, 'Собери систему • Запусти время • Проверь орбиты', 640, 112, 22, '#d8f5ff', 'center', false);
    Art.rr(ctx, 380, 155, 520, 420, 34); ctx.fillStyle = 'rgba(255,252,238,0.96)'; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = '#41d982'; ctx.stroke();
    Art.rr(ctx, 410, 180, 460, 245, 26); ctx.fillStyle = '#10183b'; ctx.fill();
    ctx.save(); ctx.translate(640, 300);
    GalaxyArt.body(ctx, { kind: 'star', variant: 0 }, -65, -15, t, 1.25);
    ctx.beginPath(); ctx.ellipse(0, 0, 170, 80, -0.18, 0, Math.PI * 2);
    ctx.strokeStyle = '#7ee8ff'; ctx.lineWidth = 4; ctx.stroke();
    const a = t * 0.28; GalaxyArt.body(ctx, { kind: 'rocky', water: true, atmosphere: true, variant: 1 }, Math.cos(a) * 150, Math.sin(a) * 68, t, 1.05);
    GalaxyArt.body(ctx, { kind: 'moon', variant: 2 }, Math.cos(a) * 150 + 48, Math.sin(a) * 68 - 24, t, 0.42);
    ctx.restore();
    const n = LivingGalaxy.root().slots.filter(d => d.system.bodies.length).length;
    UI.text(ctx, 'Орбитальная лаборатория', 640, 466, 28, '#4b3168', 'center', true);
    UI.text(ctx, n + ' / 3 систем • гравитация, луны и чёрные дыры', 640, 508, 19, '#725581', 'center', false);
    UI.text(ctx, 'Открыть проекты', 640, 548, 21, '#8f6cf2', 'center', true);
    UI.text(ctx, 'Все системы и результаты испытаний сохраняются', 640, 625, 22, '#fff3c0', 'center', false);
  }
};
