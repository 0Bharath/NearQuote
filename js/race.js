/* NearQuote hero animation: an original night-time street race drawn on <canvas>.
 * Resolution-independent (renders at device pixel ratio), 60 fps, pauses when hidden,
 * and shows a still frame when the user prefers reduced motion.
 */
const RaceScene = (() => {
  let canvas, ctx, W = 0, H = 0, DPR = 1;
  let running = false, rafId = 0, lastT = 0, t = 0, world = 0;
  let layers = [], streaks = [], sparks = [], stars = [];
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Deterministic random for layout
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  /* ---------- Layout ---------- */
  const G = {}; // geometry derived from size
  let floorY = null;  // top of the free strip for the road (below the page content)
  let bandBottomY = null; // bottom of that strip (null = bottom of the screen)
  function computeGeometry() {
    if (bandBottomY != null) {
      // phone layout: the road lives in a fixed window between headline and form
      G.roadTop = floorY + 10;
      const bottom = Math.min(bandBottomY, H);
      const band = Math.max(120, bottom - G.roadTop);
      G.bandBottom = G.roadTop + band;
      G.laneFar = G.roadTop + band * 0.42;
      G.laneNear = G.roadTop + band * 0.88;
      G.carLen = Math.min(Math.max(W * 0.5, 170), 300, band * 1.6);
    } else {
      const wanted = floorY == null ? H * 0.665 : floorY + 18;
      G.roadTop = Math.min(Math.max(wanted, H * 0.55), H * 0.80);
      const band = H - G.roadTop;
      G.bandBottom = H;
      G.laneFar = G.roadTop + band * 0.40;
      G.laneNear = G.roadTop + band * 0.90;
      G.carLen = Math.min(Math.max(W * 0.26, 200), 470, band * 1.9);
    }
    G.horizon = G.roadTop - H * 0.065;
    G.speed = G.carLen * 5.2; // world px per second
  }
  function setFloor(top, bottom = null) {
    if (floorY !== null && Math.abs((top ?? 0) - floorY) < 2 && bottom === bandBottomY) return;
    floorY = top;
    bandBottomY = bottom;
    if (canvas) resize();
  }

  function makeSkylineLayer(seed, opts) {
    const r = rng(seed);
    const tileW = Math.ceil(Math.max(W, 900) * 1.4);
    const c = document.createElement('canvas');
    const hPx = Math.ceil(opts.maxH + 10);
    c.width = Math.ceil(tileW * DPR);
    c.height = Math.ceil(hPx * DPR);
    const g = c.getContext('2d');
    g.scale(DPR, DPR);
    let x = 0;
    while (x < tileW) {
      const bw = opts.minW + r() * (opts.maxW - opts.minW);
      const bh = opts.minH + r() * (opts.maxH - opts.minH);
      const top = hPx - bh;
      // body
      const grad = g.createLinearGradient(0, top, 0, hPx);
      grad.addColorStop(0, opts.colorTop);
      grad.addColorStop(1, opts.colorBottom);
      g.fillStyle = grad;
      g.fillRect(x, top, bw, bh);
      // roof details
      if (r() > 0.6) { g.fillRect(x + bw * 0.35, top - bh * 0.08, bw * 0.3, bh * 0.08); }
      if (r() > 0.75) { g.fillRect(x + bw * 0.48, top - bh * 0.22, 2, bh * 0.22); }
      // windows
      const cols = Math.max(2, Math.floor(bw / opts.win));
      const rows = Math.max(3, Math.floor(bh / (opts.win * 1.4)));
      const cw = bw / cols, rh = bh / rows;
      for (let cx = 0; cx < cols; cx++) {
        for (let ry = 1; ry < rows; ry++) {
          if (r() < opts.lit) {
            const warm = r() > 0.35;
            g.fillStyle = warm ? `rgba(255, ${190 + Math.floor(r() * 50)}, ${110 + Math.floor(r() * 60)}, ${0.35 + r() * 0.55})`
              : `rgba(${140 + Math.floor(r() * 60)}, ${210 + Math.floor(r() * 40)}, 255, ${0.3 + r() * 0.5})`;
            g.fillRect(x + cx * cw + cw * 0.28, top + ry * rh + rh * 0.25, cw * 0.44, rh * 0.42);
          }
        }
      }
      x += bw + opts.gap * r();
    }
    return { canvas: c, tileW, hPx, factor: opts.factor, baseY: opts.baseY, blinkers: opts.blinkers ? makeBlinkers(r, tileW, hPx) : [] };
  }

  function makeBlinkers(r, tileW, hPx) {
    const arr = [];
    for (let i = 0; i < 9; i++) arr.push({ x: r() * tileW, y: hPx * (0.05 + r() * 0.35), phase: r() * 6 });
    return arr;
  }

  function buildScene() {
    const r = rng(42);
    layers = [
      makeSkylineLayer(7, { factor: 0.06, baseY: G.horizon + 4, minW: 40, maxW: 110, minH: H * 0.10, maxH: H * 0.30, gap: 6, win: 7, lit: 0.22, colorTop: '#1b1d45', colorBottom: '#14163a' }),
      makeSkylineLayer(19, { factor: 0.16, baseY: G.horizon + 10, minW: 60, maxW: 150, minH: H * 0.08, maxH: H * 0.24, gap: 14, win: 9, lit: 0.32, colorTop: '#121433', colorBottom: '#0c0d26', blinkers: true }),
    ];
    stars = [];
    for (let i = 0; i < 110; i++) stars.push({ x: r() * W, y: r() * G.horizon * 0.75, s: r() * 1.3 + 0.2, p: r() * 6 });
    streaks = [];
    for (let i = 0; i < 46; i++) streaks.push(newStreak(r, true));
  }

  function newStreak(r = Math.random, anywhere = false) {
    const near = Math.random() > 0.5;
    return {
      x: anywhere ? r() * W * 1.4 : W + r() * W * 0.5,
      y: near ? G.roadTop + r() * (G.bandBottom - G.roadTop) : G.horizon - H * 0.12 + r() * (G.roadTop - G.horizon + H * 0.12),
      len: 60 + r() * 260,
      v: 1.6 + r() * 2.2,
      a: 0.05 + r() * 0.22,
      hue: r() > 0.5 ? '255,255,255' : (r() > 0.5 ? '120,220,255' : '255,170,90'),
    };
  }

  /* ---------- Drawing helpers ---------- */
  // A soft, feathered ellipse of light: radial gradient squashed to rx × ry
  function softEllipse(g, cx, cy, rx, ry, rgb, alpha) {
    if (rx <= 0 || ry <= 0) return;
    g.save();
    g.translate(cx, cy);
    g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, `rgba(${rgb},${alpha})`);
    gr.addColorStop(0.5, `rgba(${rgb},${alpha * 0.35})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr;
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
    g.restore();
  }
  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, G.roadTop);
    g.addColorStop(0, '#05061a');
    g.addColorStop(0.45, '#14113d');
    g.addColorStop(0.78, '#3b1c55');
    g.addColorStop(1, '#ff7a3d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, G.roadTop);
    // moon glow
    const mx = W * 0.93, my = H * 0.13, mr = Math.min(W, H) * 0.04;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 5);
    mg.addColorStop(0, 'rgba(255,236,210,0.55)');
    mg.addColorStop(0.2, 'rgba(255,200,170,0.12)');
    mg.addColorStop(1, 'rgba(255,200,170,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
    ctx.fillStyle = '#ffeedd';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(20,17,61,0.92)';
    ctx.beginPath(); ctx.arc(mx + mr * 0.42, my - mr * 0.18, mr * 0.92, 0, Math.PI * 2); ctx.fill();
    // stars
    for (const s of stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + s.p);
      ctx.fillStyle = `rgba(255,255,255,${0.25 + tw * 0.6})`;
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    // horizon haze
    const hz = ctx.createLinearGradient(0, G.horizon - H * 0.12, 0, G.roadTop);
    hz.addColorStop(0, 'rgba(255,120,60,0)');
    hz.addColorStop(1, 'rgba(255,120,60,0.35)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, G.horizon - H * 0.12, W, G.roadTop - G.horizon + H * 0.12);
  }

  function drawLayer(L) {
    const off = -((world * L.factor) % L.tileW);
    const y = L.baseY - L.hPx;
    for (let x = off; x < W; x += L.tileW) {
      ctx.drawImage(L.canvas, x, y, L.tileW, L.hPx);
      for (const b of L.blinkers) {
        const on = Math.sin(t * 3 + b.phase) > 0.6;
        if (on) {
          const bx = x + b.x, by = y + b.y;
          const gg = ctx.createRadialGradient(bx, by, 0, bx, by, 7);
          gg.addColorStop(0, 'rgba(255,60,60,0.95)');
          gg.addColorStop(1, 'rgba(255,60,60,0)');
          ctx.fillStyle = gg;
          ctx.fillRect(bx - 7, by - 7, 14, 14);
        }
      }
    }
  }

  function drawLamps() {
    const spacing = Math.max(W * 0.42, 380);
    const f = 0.88;
    const off = -((world * f) % spacing);
    const poleTop = H * 0.30;
    for (let x = off - spacing; x < W + spacing; x += spacing) {
      // light cone onto road (drawn first, additive)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cone = ctx.createLinearGradient(0, poleTop, 0, G.roadTop + H * 0.08);
      cone.addColorStop(0, 'rgba(255,190,110,0.09)');
      cone.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(x + 52, poleTop + 6);
      ctx.lineTo(x + 52 - 90, G.roadTop + H * 0.08);
      ctx.lineTo(x + 52 + 90, G.roadTop + H * 0.08);
      ctx.closePath();
      ctx.fill();
      // glow
      const gg = ctx.createRadialGradient(x + 52, poleTop + 4, 0, x + 52, poleTop + 4, 70);
      gg.addColorStop(0, 'rgba(255,214,150,0.9)');
      gg.addColorStop(0.15, 'rgba(255,180,100,0.35)');
      gg.addColorStop(1, 'rgba(255,160,80,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(x - 20, poleTop - 66, 144, 140);
      ctx.restore();
      // pole
      ctx.strokeStyle = '#0a0b1c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, G.roadTop);
      ctx.lineTo(x, poleTop + 20);
      ctx.quadraticCurveTo(x, poleTop, x + 22, poleTop);
      ctx.lineTo(x + 58, poleTop);
      ctx.stroke();
      ctx.fillStyle = '#ffe2b0';
      ctx.fillRect(x + 40, poleTop + 1, 24, 5);
    }
  }

  function drawRoad() {
    // verge / barrier band
    const vg = ctx.createLinearGradient(0, G.horizon, 0, G.roadTop);
    vg.addColorStop(0, '#0b0c22');
    vg.addColorStop(1, '#090a1a');
    ctx.fillStyle = vg;
    ctx.fillRect(0, G.horizon, W, G.roadTop - G.horizon);

    // asphalt
    const rg = ctx.createLinearGradient(0, G.roadTop, 0, H);
    rg.addColorStop(0, '#1a1b2e');
    rg.addColorStop(0.5, '#121322');
    rg.addColorStop(1, '#0a0a14');
    ctx.fillStyle = rg;
    ctx.fillRect(0, G.roadTop, W, H - G.roadTop);

    // guard rail
    const railY = G.roadTop - H * 0.022;
    const postGap = 56;
    const off = -((world * 0.97) % postGap);
    ctx.fillStyle = '#2b2d4a';
    for (let x = off; x < W; x += postGap) ctx.fillRect(x, railY, 4, G.roadTop - railY);
    const railG = ctx.createLinearGradient(0, railY - 6, 0, railY + 4);
    railG.addColorStop(0, '#6b6f9c');
    railG.addColorStop(1, '#30324f');
    ctx.fillStyle = railG;
    ctx.fillRect(0, railY - 6, W, 8);
    // reflectors on rail
    for (let x = off; x < W; x += postGap * 2) {
      ctx.fillStyle = 'rgba(255,150,60,0.85)';
      ctx.fillRect(x + 1, railY - 4, 3, 3);
    }

    // road edge lines
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(0, G.roadTop + 3, W, 2);
    ctx.fillStyle = 'rgba(255,200,60,0.7)';
    ctx.fillRect(0, G.bandBottom - 6, W, 3);

    // lane dashes
    const laneY = (G.laneFar + G.laneNear) / 2 - H * 0.03;
    const dash = Math.max(W * 0.08, 70), gap = dash * 1.3;
    const doff = -((world) % (dash + gap));
    for (let x = doff; x < W; x += dash + gap) {
      const lg = ctx.createLinearGradient(x, 0, x + dash, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0.15)');
      lg.addColorStop(1, 'rgba(255,255,255,0.75)');
      ctx.fillStyle = lg;
      ctx.fillRect(x, laneY, dash, 3.5);
    }

    // wet road reflections of lamps (vertical smeared streaks)
    const spacing = Math.max(W * 0.42, 380);
    const loff = -((world * 0.88) % spacing);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let x = loff - spacing; x < W + spacing; x += spacing) {
      const band = G.bandBottom - G.roadTop;
      softEllipse(ctx, x + 52, G.roadTop + band * 0.32, 16, band * 0.42, '255,180,100', 0.16);
      softEllipse(ctx, x + 52, G.roadTop + band * 0.08, 70, 14, '255,190,110', 0.10);
    }
    ctx.restore();
  }

  /* ---------- Car ---------- */
  function carBodyPath(g) {
    g.beginPath();
    g.moveTo(6, -24);
    g.lineTo(3, -34);
    g.quadraticCurveTo(2, -46, 16, -49);
    g.lineTo(62, -53);
    g.bezierCurveTo(88, -80, 146, -82, 176, -61);
    g.quadraticCurveTo(204, -50, 244, -42);
    g.quadraticCurveTo(263, -38, 260, -24);
    g.lineTo(254, -14);
    g.lineTo(229, -14);
    g.arc(200, -22, 30, 0.27, Math.PI - 0.27, true);
    g.lineTo(89, -14);
    g.arc(60, -22, 30, 0.27, Math.PI - 0.27, true);
    g.lineTo(10, -14);
    g.closePath();
  }

  function drawWheel(g, cx, cy, r, angle, rimColor) {
    // tyre
    g.fillStyle = '#07070c';
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#25263a'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, r - 2, 0, Math.PI * 2); g.stroke();
    // rim
    const rg = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 1, cx, cy, r * 0.72);
    rg.addColorStop(0, '#f2f4ff');
    rg.addColorStop(0.6, '#9aa0bd');
    rg.addColorStop(1, '#3c3f57');
    g.fillStyle = rg;
    g.beginPath(); g.arc(cx, cy, r * 0.68, 0, Math.PI * 2); g.fill();
    // motion-blurred spokes
    g.save();
    g.translate(cx, cy);
    for (let k = 0; k < 3; k++) {
      g.rotate(angle * 0.02 * k);
      g.strokeStyle = `rgba(30,32,48,${0.55 - k * 0.15})`;
      g.lineWidth = r * 0.16;
      g.lineCap = 'round';
      for (let s = 0; s < 5; s++) {
        const a = angle + s * (Math.PI * 2 / 5) - k * 0.09;
        g.beginPath();
        g.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16);
        g.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
        g.stroke();
      }
    }
    g.restore();
    // spin blur ring
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.lineWidth = r * 0.12;
    g.beginPath(); g.arc(cx, cy, r * 0.48, angle, angle + 2.2); g.stroke();
    // brake caliper + hub
    g.fillStyle = rimColor;
    g.beginPath(); g.arc(cx, cy, r * 0.5, -2.4, -1.4); g.lineTo(cx, cy); g.fill();
    g.fillStyle = '#1b1c2b';
    g.beginPath(); g.arc(cx, cy, r * 0.14, 0, Math.PI * 2); g.fill();
  }

  function drawCar(x, groundY, scale, palette, wheelAngle, bob, dim) {
    const g = ctx;
    const s = scale;
    // shadow
    g.save();
    g.translate(x + 130 * s, groundY);
    g.scale(1, 0.12);
    const sh = g.createRadialGradient(0, 0, 10 * s, 0, 0, 160 * s);
    sh.addColorStop(0, 'rgba(0,0,0,0.7)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.fillRect(-160 * s, -160 * s, 320 * s, 320 * s);
    g.restore();

    // headlight beam on road (additive)
    g.save();
    g.globalCompositeOperation = 'lighter';
    const bx = x + 258 * s, by = groundY - 32 * s;
    // two stacked cones (wide + faint, narrow + bright) give a feathered beam edge
    for (const [spread, alpha, len] of [[1.0, 0.13, 460], [0.55, 0.22, 380]]) {
      const beam = g.createLinearGradient(bx, by, bx + len * s, by);
      beam.addColorStop(0, `rgba(255,250,225,${alpha * dim})`);
      beam.addColorStop(1, 'rgba(255,250,225,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(bx, by - 3 * s);
      g.lineTo(bx + len * s, by - 44 * s * spread);
      g.lineTo(bx + len * s, by + 38 * s * spread);
      g.lineTo(bx, by + 5 * s);
      g.closePath();
      g.fill();
    }
    softEllipse(g, bx + 150 * s, groundY + 2 * s, 150 * s, 14 * s, '255,245,215', 0.16 * dim);
    // tail light trail
    const tx = x + 4 * s, ty = groundY - 40 * s;
    const trail = g.createLinearGradient(tx, ty, tx - 380 * s, ty);
    trail.addColorStop(0, `rgba(255,40,70,${0.75 * dim})`);
    trail.addColorStop(1, 'rgba(255,40,70,0)');
    g.fillStyle = trail;
    g.fillRect(tx - 380 * s, ty - 2.2 * s, 380 * s, 4.4 * s);
    const trail2 = g.createLinearGradient(tx, ty, tx - 220 * s, ty);
    trail2.addColorStop(0, `rgba(255,90,120,${0.35 * dim})`);
    trail2.addColorStop(1, 'rgba(255,90,120,0)');
    g.fillStyle = trail2;
    g.fillRect(tx - 220 * s, ty - 7 * s, 220 * s, 14 * s);
    // wet-road reflection of the car's body colour and lights (soft ellipses)
    softEllipse(g, x + 135 * s, groundY + 10 * s, 120 * s, 22 * s, `${palette.glow}`, 0.22 * dim);
    softEllipse(g, x + 255 * s, groundY + 14 * s, 26 * s, 30 * s, '255,250,225', 0.30 * dim);
    softEllipse(g, x + 6 * s, groundY + 12 * s, 18 * s, 26 * s, '255,50,80', 0.35 * dim);
    g.restore();

    g.save();
    g.translate(x, groundY - 0 * s + bob);
    g.scale(s, s);

    // body
    carBodyPath(g);
    const bg = g.createLinearGradient(0, -82, 0, -14);
    bg.addColorStop(0, palette.top);
    bg.addColorStop(0.45, palette.mid);
    bg.addColorStop(1, palette.bottom);
    g.fillStyle = bg;
    g.fill();
    // rim light along top edge
    g.strokeStyle = palette.edge;
    g.lineWidth = 1.6;
    g.stroke();

    // side sculpt line & stripe
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(20, -40);
    g.bezierCurveTo(80, -44, 160, -44, 250, -36);
    g.stroke();
    g.fillStyle = palette.stripe;
    g.beginPath();
    g.moveTo(96, -26); g.lineTo(168, -28); g.lineTo(164, -22); g.lineTo(98, -20); g.closePath();
    g.fill();

    // windows
    g.beginPath();
    g.moveTo(72, -54);
    g.bezierCurveTo(96, -75, 140, -77, 168, -59);
    g.lineTo(72, -54);
    g.closePath();
    const wg = g.createLinearGradient(80, -76, 150, -54);
    wg.addColorStop(0, '#2a3760');
    wg.addColorStop(0.5, '#0b0f22');
    wg.addColorStop(1, '#151b38');
    g.fillStyle = wg;
    g.fill();
    // window reflection
    g.fillStyle = 'rgba(180,210,255,0.22)';
    g.beginPath();
    g.moveTo(132, -71); g.lineTo(150, -66); g.lineTo(122, -56); g.lineTo(108, -57); g.closePath();
    g.fill();
    // B-pillar
    g.fillStyle = palette.bottom;
    g.fillRect(124, -72, 4, 17);
    // mirror
    g.fillStyle = palette.mid;
    g.beginPath(); g.ellipse(164, -56, 6, 3.5, -0.2, 0, Math.PI * 2); g.fill();
    // door handle
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(140, -44, 12, 2.4);
    // side air intake
    g.fillStyle = 'rgba(0,0,0,0.55)';
    g.beginPath(); g.moveTo(88, -38); g.lineTo(108, -40); g.lineTo(104, -30); g.lineTo(90, -30); g.closePath(); g.fill();
    // spoiler
    g.fillStyle = palette.bottom;
    g.beginPath(); g.moveTo(6, -50); g.lineTo(2, -60); g.lineTo(36, -60); g.lineTo(38, -54); g.closePath(); g.fill();
    g.fillRect(18, -55, 4, 6);

    // headlight
    g.fillStyle = '#fffbe8';
    g.beginPath(); g.moveTo(246, -40); g.lineTo(259, -36); g.lineTo(257, -31); g.lineTo(243, -35); g.closePath(); g.fill();
    // tail light
    g.fillStyle = '#ff2b55';
    g.fillRect(2, -46, 6, 9);
    // lower splitter + diffuser
    g.fillStyle = '#0b0b14';
    g.fillRect(226, -16, 32, 3);
    g.fillRect(8, -18, 18, 4);

    // wheels
    drawWheel(g, 60, -22, 24, wheelAngle, palette.caliper);
    drawWheel(g, 200, -22, 24, wheelAngle, palette.caliper);
    g.restore();

    // light glows (additive, screen space)
    g.save();
    g.globalCompositeOperation = 'lighter';
    const hl = g.createRadialGradient(x + 255 * s, groundY - 35 * s + bob, 0, x + 255 * s, groundY - 35 * s + bob, 46 * s);
    hl.addColorStop(0, `rgba(255,255,235,${0.95 * dim})`);
    hl.addColorStop(0.25, `rgba(255,240,200,${0.35 * dim})`);
    hl.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = hl;
    g.fillRect(x + 205 * s, groundY - 85 * s, 100 * s, 100 * s);
    const tl = g.createRadialGradient(x + 5 * s, groundY - 41 * s + bob, 0, x + 5 * s, groundY - 41 * s + bob, 30 * s);
    tl.addColorStop(0, `rgba(255,50,80,${0.9 * dim})`);
    tl.addColorStop(1, 'rgba(255,50,80,0)');
    g.fillStyle = tl;
    g.fillRect(x - 30 * s, groundY - 75 * s, 70 * s, 70 * s);
    // underglow
    const ug = g.createRadialGradient(x + 130 * s, groundY - 4, 0, x + 130 * s, groundY - 4, 120 * s);
    ug.addColorStop(0, `rgba(${palette.glow},${0.35 * dim})`);
    ug.addColorStop(1, `rgba(${palette.glow},0)`);
    g.fillStyle = ug;
    g.save(); g.translate(0, groundY - 4); g.scale(1, 0.18); g.translate(0, -(groundY - 4));
    g.fillRect(x - 10 * s, groundY - 124 * s, 280 * s, 240 * s);
    g.restore();
    g.restore();
  }

  const HERO = { top: '#ffb15c', mid: '#ff6a1a', bottom: '#a8300a', edge: 'rgba(255,220,170,0.8)', stripe: 'rgba(20,20,30,0.75)', caliper: '#ffd23a', glow: '255,120,40' };
  const RIVAL = { top: '#7ff3ff', mid: '#1aa6d9', bottom: '#0b3d6b', edge: 'rgba(190,245,255,0.8)', stripe: 'rgba(255,255,255,0.7)', caliper: '#ff3b5c', glow: '40,200,255' };

  function drawSpeedStreaks(dt) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < streaks.length; i++) {
      const s = streaks[i];
      s.x -= G.speed * s.v * dt;
      if (s.x + s.len < 0) { streaks[i] = newStreak(); continue; }
      const g = ctx.createLinearGradient(s.x, 0, s.x + s.len, 0);
      g.addColorStop(0, `rgba(${s.hue},${s.a})`);
      g.addColorStop(1, `rgba(${s.hue},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(s.x, s.y, s.len, 1.4);
    }
    ctx.restore();
  }

  function drawSparks(dt, emitX, emitY, scale) {
    if (!reduceMotion && Math.random() < 0.55) {
      for (let k = 0; k < 2; k++) {
        sparks.push({ x: emitX, y: emitY, vx: -(G.speed * (0.25 + Math.random() * 0.35)), vy: -(40 + Math.random() * 120) * scale, life: 0.35 + Math.random() * 0.4, age: 0 });
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.life) { sparks.splice(i, 1); continue; }
      p.vy += 520 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > emitY) { p.y = emitY; p.vy *= -0.3; }
      const a = 1 - p.age / p.life;
      ctx.fillStyle = `rgba(255,${150 + Math.floor(a * 90)},60,${a * 0.9})`;
      ctx.fillRect(p.x, p.y, 2.2, 1.4);
    }
    ctx.restore();
  }

  /* ---------- Frame ---------- */
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
    lastT = now;
    t += dt;
    world += G.speed * dt;
    render(dt);
    rafId = requestAnimationFrame(frame);
  }

  function render(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawSky();
    for (const L of layers) drawLayer(L);
    drawLamps();
    drawRoad();

    // race positions: cars trade the lead
    const intro = reduceMotion ? 1 : Math.min(1, t / 1.8);
    const ease = 1 - Math.pow(1 - intro, 3);
    const swing = Math.sin(t * 0.42);
    const sHero = G.carLen / 262;
    const sRival = sHero * 0.8;
    const heroX = -G.carLen + (W * 0.40 - G.carLen * 0.5 + swing * W * 0.14 + G.carLen) * ease;
    const rivalX = -G.carLen * 1.4 + (W * 0.56 - G.carLen * 0.4 - swing * W * 0.14 + G.carLen * 1.4) * ease;
    const wheelAngle = (world / (24 * sHero)) % (Math.PI * 2);
    const bobH = Math.sin(t * 38) * 0.7 + Math.sin(t * 13) * 0.5;
    const bobR = Math.sin(t * 35 + 1) * 0.6 + Math.sin(t * 11) * 0.4;

    drawCar(rivalX, G.laneFar, sRival, RIVAL, wheelAngle * 1.25, bobR, 0.8);
    drawSpeedStreaks(dt);
    drawCar(heroX, G.laneNear, sHero, HERO, wheelAngle, bobH, 1);
    drawSparks(dt, heroX + 60 * sHero, G.laneNear - 1, sHero);

    // vignette
    const vg = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, rect.width);
    H = Math.max(320, rect.height);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    computeGeometry();
    buildScene();
    if (!running) { t = 2.4; world = 1800; render(0); }
  }

  function start() {
    if (running || !canvas) return;
    if (reduceMotion) { t = 2.4; render(0); return; }
    running = true;
    lastT = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  function init(el) {
    canvas = el;
    ctx = canvas.getContext('2d');
    resize();
    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (canvas.dataset.active === '1') start(); });
  }

  return { init, start, stop, resize, setFloor };
})();
