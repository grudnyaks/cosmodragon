// 2.5D: параллакс фоновых слоёв, сферический свет, мягкие тени и атмосфера.
// Интерактивные объекты и их координаты не трансформируются.
'use strict';
const Depth = {
  x: 0, y: 0, hover: false, hoverX: 0, hoverY: 0,
  reduced: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
  update(dt) {
    if (this.reduced) { this.x = 0; this.y = 0; return; }
    const p = G.pointer, v = G.view;
    const inside = p.down && p.st != null && p.x >= v.x0 && p.x <= v.x1 && p.y >= v.y0 && p.y <= v.y1;
    const strength = p.down ? 1 : 0.42;
    const tx = inside ? M.clamp((p.x - 640) / 640, -1, 1) * 14 * strength : this.hover ? this.hoverX * 5.4 : 0;
    const ty = inside ? M.clamp((p.y - 350) / 350, -1, 1) * 8 * strength : this.hover ? this.hoverY * 3.2 : 0;
    const k = 1 - Math.exp(-Math.max(0, dt) * 3.8);
    this.x += (tx - this.x) * k; this.y += (ty - this.y) * k;
  },
  layer(ctx, amount, draw) {
    const a = this.reduced ? 0 : amount;
    ctx.save();
    ctx.translate(this.x * a, this.y * a + (this.reduced ? 0 : Math.sin(G.t * 0.38 + amount) * a * 0.35));
    draw(); ctx.restore();
  },
  shadow(ctx, x, y, rx, ry, alpha) {
    rx = Math.max(2, Math.abs(rx)); ry = Math.max(1, Math.abs(ry));
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(-rx * 0.12, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(8,4,28,' + (alpha == null ? 0.28 : alpha) + ')');
    g.addColorStop(0.58, 'rgba(8,4,28,' + (alpha == null ? 0.14 : alpha * 0.5) + ')');
    g.addColorStop(1, 'rgba(8,4,28,0)');
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  },
  planet(ctx, x, y, r, c0, c1, ring, t) {
    // Тень остаётся за планетой, а свет и тень лежат только внутри сферы.
    this.shadow(ctx, x + r * 0.18, y + r * 0.38, r * 1.08, r * 0.5, 0.24);
    Art.planet(ctx, x, y, r, c0, c1, ring, t);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    let g = ctx.createLinearGradient(x - r * 0.7, y - r * 0.8, x + r * 0.8, y + r);
    g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.46, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(5,3,32,0.3)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.45, r * 0.02, x - r * 0.2, y - r * 0.2, r * 0.95);
    g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(0.36, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    // Отражённый холодный свет снизу и тонкие облачные полосы усиливают объём.
    g = ctx.createRadialGradient(x + r * 0.35, y + r * 0.65, 0, x + r * 0.3, y + r * 0.55, r * 0.7);
    g.addColorStop(0, 'rgba(126,232,255,0.16)'); g.addColorStop(1, 'rgba(126,232,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.save(); ctx.globalAlpha = 0.13; ctx.lineCap = 'round';
    const drift = Math.sin((t || 0) * 0.35 + x * 0.01) * r * 0.08 + this.x * 0.12;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.moveTo(x - r * 0.9, y - r * 0.18 + i * r * 0.38);
      ctx.bezierCurveTo(x - r * 0.35 + drift, y - r * 0.35 + i * r * 0.38, x + r * 0.25 + drift, y + i * r * 0.38, x + r * 0.9, y - r * 0.12 + i * r * 0.38);
      ctx.lineWidth = Math.max(1.2, r * 0.09); ctx.strokeStyle = '#ffffff'; ctx.stroke();
    }
    ctx.restore(); ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(x, y, r * 0.94, Math.PI * 1.08, Math.PI * 1.62);
    ctx.lineWidth = Math.max(1.4, r * 0.045); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.globalAlpha *= 0.45; ctx.beginPath(); ctx.arc(x, y, r * 0.96, 0.1, 1.12); ctx.strokeStyle = '#7ee8ff'; ctx.stroke(); ctx.restore();
  },
  haze(ctx, t) {
    const v = G.view;
    ctx.save();
    const g = ctx.createLinearGradient(0, 390, 0, World.GROUND + 15);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.68, 'rgba(255,244,238,0.1)'); g.addColorStop(1, 'rgba(255,244,238,0)');
    ctx.fillStyle = g; ctx.fillRect(v.x0, 390, v.x1 - v.x0, World.GROUND - 375); ctx.restore();
  },
  foreground(ctx, t, pd) {
    const v = G.view, base = v.y1 + 24, col = Art.mix(pd.ground[2], '#0b0624', 0.42);
    this.layer(ctx, 1.35, () => {
      ctx.save(); ctx.globalAlpha = 0.42; ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(v.x0 - 50, base); ctx.lineTo(v.x0 - 50, v.y1 - 12);
      ctx.quadraticCurveTo(v.x0 + 65, v.y1 - 42 - Math.sin(t * 0.5) * 3, v.x0 + 245, base); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(v.x1 + 50, base); ctx.lineTo(v.x1 + 50, v.y1 - 12);
      ctx.quadraticCurveTo(v.x1 - 65, v.y1 - 42 + Math.sin(t * 0.5) * 3, v.x1 - 245, base); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.13; ctx.fillStyle = '#ffffff';
      for (const [x, y, r] of [[v.x0 + 35, v.y1 - 38, 19], [v.x1 - 48, v.y1 - 62, 13]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    });
  },
  atmosphere(ctx, t) {
    const v = G.view, w = v.x1 - v.x0, h = v.y1 - v.y0;
    ctx.save();
    let g = ctx.createRadialGradient(640, 310, 170, 640, 350, 790);
    g.addColorStop(0, 'rgba(10,5,35,0)'); g.addColorStop(0.72, 'rgba(10,5,35,0.025)'); g.addColorStop(1, 'rgba(10,5,35,0.17)');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, w, h);
    g = ctx.createRadialGradient(170, 80, 10, 170, 80, 520);
    g.addColorStop(0, 'rgba(255,238,214,0.075)'); g.addColorStop(1, 'rgba(255,238,214,0)');
    ctx.fillStyle = g; ctx.fillRect(v.x0, v.y0, w, h); ctx.restore();
  },
};
G.cv.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  Depth.hover = true; Depth.hoverX = M.clamp(e.clientX / Math.max(1, window.innerWidth) * 2 - 1, -1, 1);
  Depth.hoverY = M.clamp(e.clientY / Math.max(1, window.innerHeight) * 2 - 1, -1, 1);
}, { passive: true });
G.cv.addEventListener('pointerleave', () => { Depth.hover = false; }, { passive: true });
