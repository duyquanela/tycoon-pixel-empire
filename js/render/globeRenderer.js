/* js/render/globeRenderer.js — Live 60 FPS 2D 32-Bit Pixel Art Rotating Golden Globe */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  // Compact 48x24 stylized Earth land mask (1 = continent, 0 = ocean)
  const EARTH_MASK = [
    '000000000000000000000000000000000000000000000000',
    '000000111110000000011110000001111111110000000000',
    '000111111111100000111111000111111111111110000000',
    '001111111111000000011110011111111111111111100000',
    '000111111110000000000000111111111111111111000000',
    '000011111100000000000001111111111111111100000000',
    '000001111000000000000011111111111111111000000000',
    '000000111000000000000111111100111111110000000000',
    '000000011100000000001111111100011111100000000000',
    '000000001111000000011111111100001111001000000000',
    '000000000111110000011111111000000110011100000000',
    '000000000111111000001111110000000000001110000000',
    '000000000011111100000111110000000000000110000000',
    '000000000011111000000111100000000000011111000000',
    '000000000001111000000111000000000000111111100000',
    '000000000001110000000011000000000000111111000000',
    '000000000000110000000000000000000000011110000000',
    '000000000000100000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000',
    '000000001111111111111111111111111111110000000000',
    '000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000',
    '000000000000000000000000000000000000000000000000'
  ];

  function createGlobeRenderer(canvas, options) {
    const opts = Object.assign({
      pureMode: false,      // true for Version 1 (no coin sparks/prestige)
      pixelScale: 2,        // Crisp 32-bit pixel block size
      baseSpeed: 0.36
    }, options || {});

    const ctx = canvas.getContext('2d', { alpha: false });
    let width = 360;
    let height = 360;
    let angle = 0.4;
    let ringPhase = 0;
    let pulsePhase = 0;
    let prestigeReady = false;
    let globeCenter = { x: 180, y: 150, r: 95 };

    // Pre-generate 3D land points on the unit sphere for crisp 32-bit pixel rendering
    const landPoints = [];
    const rows = EARTH_MASK.length;
    const cols = EARTH_MASK[0].length;
    for (let r = 0; r < rows; r++) {
      const lat = ((r + 0.5) / rows - 0.5) * Math.PI * 0.92;
      const cosLat = Math.cos(lat);
      const sinLat = Math.sin(lat);
      for (let c = 0; c < cols; c++) {
        if (EARTH_MASK[r][c] === '1') {
          const lon = (c / cols) * Math.PI * 2;
          // Sub-sample 2x2 micro points for rich 32-bit continent density
          for (let sy = 0; sy < 2; sy++) {
            for (let sx = 0; sx < 2; sx++) {
              const jLat = lat + (sy - 0.5) * 0.05;
              const jLon = lon + (sx - 0.5) * 0.06;
              const bright = ((r * 13 + c * 7 + sx * 3 + sy * 5) % 9 === 0);
              landPoints.push({
                lat: jLat,
                lon: jLon,
                cosLat: Math.cos(jLat),
                sinLat: Math.sin(jLat),
                bright
              });
            }
          }
        }
      }
    }

    // Floating golden dust motes
    const dust = [];
    for (let i = 0; i < 34; i++) {
      dust.push({
        a: Math.random() * Math.PI * 2,
        dist: 1.04 + Math.random() * 0.52,
        speed: (Math.random() * 0.16 + 0.04) * (Math.random() < 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2,
        size: Math.random() < 0.35 ? 2 : 1
      });
    }

    // Coin sparks for Version 2 when income ticks (pure visual pixel coins, NO text!)
    const coins = [];

    function spawnCoinSpark() {
      if (opts.pureMode || coins.length > 10) return;
      const side = Math.random() < 0.5 ? -1 : 1;
      const ang = (side < 0 ? Math.PI : 0) + (Math.random() - 0.5) * 1.0;
      const dist = globeCenter.r * (0.78 + Math.random() * 0.35);
      coins.push({
        x: globeCenter.x + Math.cos(ang) * dist,
        y: globeCenter.y + Math.sin(ang) * dist * 0.7,
        vy: -(16 + Math.random() * 14),
        vx: side * (5 + Math.random() * 8),
        life: 0,
        maxLife: 1.3 + Math.random() * 0.6,
        spin: Math.random() * Math.PI * 2
      });
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ps = opts.pixelScale;
      width = Math.max(120, Math.round(rect.width / ps));
      height = Math.max(120, Math.round(rect.height / ps));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.imageSmoothingEnabled = false;

      // Position globe cleanly behind the upper half / shoulders & head of the Boss
      const cx = Math.floor(width * 0.5);
      const cy = opts.pureMode
        ? Math.floor(height * 0.43)
        : Math.floor(height * 0.44);
      const r = opts.pureMode
        ? Math.floor(Math.min(width * 0.34, height * 0.215))
        : Math.floor(Math.min(width * 0.33, height * 0.34));
      globeCenter = { x: cx, y: cy, r: Math.max(36, r) };
    }

    function drawPixel(x, y, size, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), size, size);
    }

    function drawOrbitalRing(cx, cy, r, tiltX, tiltZ, phase, frontHalf, glowBoost) {
      const steps = 96;
      const rx = r * 1.34;
      const ry = r * 0.38;
      const cosZ = Math.cos(tiltZ);
      const sinZ = Math.sin(tiltZ);

      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2 + phase;
        const depth = Math.sin(t);
        if (frontHalf && depth < 0) continue;
        if (!frontHalf && depth >= 0) continue;

        const lx = Math.cos(t) * rx;
        const ly = Math.sin(t) * ry;

        const px = cx + lx * cosZ - ly * sinZ;
        const py = cy + lx * sinZ + ly * cosZ + tiltX;

        const shimmer = 0.45 + 0.55 * Math.sin(t * 3 - phase * 2);
        const alpha = (frontHalf ? 0.52 : 0.20) * shimmer * glowBoost;
        ctx.fillStyle = `rgba(255, 212, 102, ${Math.min(0.95, alpha).toFixed(2)})`;
        ctx.fillRect(Math.round(px), Math.round(py), 1, 1);

        // Secondary inner ribbon for lush 32-bit trail
        if (i % 2 === 0) {
          const lx2 = Math.cos(t) * (rx * 0.94);
          const ly2 = Math.sin(t) * (ry * 0.92);
          const px2 = cx + lx2 * cosZ - ly2 * sinZ;
          const py2 = cy + lx2 * sinZ + ly2 * cosZ + tiltX;
          ctx.fillStyle = `rgba(245, 178, 52, ${(alpha * 0.55).toFixed(2)})`;
          ctx.fillRect(Math.round(px2), Math.round(py2), 1, 1);
        }
      }
    }

    function drawPixelCoin(coin) {
      const progress = coin.life / coin.maxLife;
      const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.55) / 0.45);
      const wScale = Math.max(0.25, Math.abs(Math.cos(coin.spin)));
      const rw = Math.max(1, Math.round(4 * wScale));
      const rh = 4;
      const x = Math.round(coin.x - rw);
      const y = Math.round(coin.y - rh);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#b47814';
      ctx.fillRect(x, y, rw * 2, rh * 2);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(x + 1, y + 1, Math.max(1, rw * 2 - 2), rh * 2 - 2);
      if (rw >= 2) {
        ctx.fillStyle = '#fff6cc';
        ctx.fillRect(x + 1, y + 1, 1, 2);
      }
      ctx.globalAlpha = 1;
    }

    function render(dt) {
      const speedMult = prestigeReady ? 2.15 : 1.0;
      angle = (angle + dt * opts.baseSpeed * speedMult) % (Math.PI * 2);
      ringPhase = (ringPhase + dt * 0.65 * speedMult) % (Math.PI * 2);
      pulsePhase += dt * (prestigeReady ? 4.2 : 1.6);

      const { x: cx, y: cy, r } = globeCenter;
      const pulse = 0.5 + 0.5 * Math.sin(pulsePhase);
      const glowBoost = prestigeReady ? (1.28 + 0.34 * pulse) : (0.95 + 0.08 * pulse);

      // 1. Pure monochrome obsidian black #000000
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // 2. Soft golden ambient aura behind globe (intensifies cleanly when Lv.100/200... Prestige is ready)
      const auraR = r * (prestigeReady ? 1.85 : 1.55);
      const grad = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, auraR);
      if (prestigeReady) {
        grad.addColorStop(0, `rgba(255, 210, 80, ${(0.36 + 0.14 * pulse).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(218, 145, 24, ${(0.18 + 0.08 * pulse).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        grad.addColorStop(0, 'rgba(235, 175, 58, 0.24)');
        grad.addColorStop(0.55, 'rgba(160, 102, 18, 0.09)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 3. Back halves of dual tilted golden orbital rings
      drawOrbitalRing(cx, cy, r, 0, -0.32, ringPhase, false, glowBoost);
      drawOrbitalRing(cx, cy, r * 0.92, 2, 0.28, -ringPhase * 0.75, false, glowBoost * 0.8);

      // 4. Inner translucent dark-gold globe core
      const coreGrad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.1, cx, cy, r);
      coreGrad.addColorStop(0, prestigeReady ? 'rgba(255, 215, 105, 0.32)' : 'rgba(215, 155, 50, 0.20)');
      coreGrad.addColorStop(0.75, 'rgba(85, 52, 12, 0.22)');
      coreGrad.addColorStop(1, prestigeReady ? 'rgba(255, 224, 118, 0.55)' : 'rgba(245, 194, 78, 0.36)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // 5. Wireframe Parallels (latitude rings)
      const parallels = 7;
      for (let p = 1; p < parallels; p++) {
        const lat = (p / parallels - 0.5) * Math.PI;
        const py = cy + Math.sin(lat) * r;
        const pr = Math.cos(lat) * r;
        const steps = 64;
        for (let s = 0; s < steps; s++) {
          const lon = (s / steps) * Math.PI * 2 + angle;
          const z = Math.cos(lon);
          const px = cx + Math.sin(lon) * pr;
          const alpha = z >= 0 ? (0.34 + 0.22 * z) * glowBoost : 0.10;
          ctx.fillStyle = `rgba(248, 200, 88, ${Math.min(0.85, alpha).toFixed(2)})`;
          ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
        }
      }

      // 6. Wireframe Meridians (longitude arcs rotating around Y axis)
      const meridians = 12;
      for (let m = 0; m < meridians; m++) {
        const lon = (m / meridians) * Math.PI * 2 + angle;
        const sinL = Math.sin(lon);
        const cosL = Math.cos(lon);
        const steps = 44;
        for (let s = 1; s < steps; s++) {
          const lat = (s / steps - 0.5) * Math.PI;
          const cosLat = Math.cos(lat);
          const px = cx + sinL * cosLat * r;
          const py = cy + Math.sin(lat) * r;
          const z = cosL * cosLat;
          const alpha = z >= 0 ? (0.36 + 0.28 * z) * glowBoost : 0.09;
          ctx.fillStyle = `rgba(252, 206, 94, ${Math.min(0.9, alpha).toFixed(2)})`;
          ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
        }
      }

      // 7. 32-Bit Pixel Art Earth Continents (rotating smoothly across front hemisphere)
      for (let i = 0; i < landPoints.length; i++) {
        const pt = landPoints[i];
        const rotLon = pt.lon + angle;
        const z = Math.cos(rotLon) * pt.cosLat;
        if (z < -0.15) continue;

        const px = cx + Math.sin(rotLon) * pt.cosLat * r;
        const py = cy + pt.sinLat * r;

        if (z < 0) {
          ctx.fillStyle = 'rgba(180, 120, 30, 0.16)';
          ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
        } else {
          const light = Math.min(1, 0.38 + z * 0.65);
          if (pt.bright) {
            ctx.fillStyle = `rgba(255, 246, 195, ${(light * glowBoost).toFixed(2)})`;
            ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
          } else {
            ctx.fillStyle = `rgba(252, 200, 82, ${(light * 0.85 * glowBoost).toFixed(2)})`;
            ctx.fillRect(Math.round(px), Math.round(py), 2, 1);
          }
        }
      }

      // 8. Crisp pixel-art golden outer rim on the sphere
      const rimSteps = 140;
      for (let i = 0; i < rimSteps; i++) {
        const t = (i / rimSteps) * Math.PI * 2;
        const px = cx + Math.cos(t) * r;
        const py = cy + Math.sin(t) * r;
        const topHighlight = 0.55 + 0.45 * Math.max(0, -Math.sin(t));
        const alpha = Math.min(1, (prestigeReady ? 0.92 : 0.68) * topHighlight);
        ctx.fillStyle = prestigeReady
          ? `rgba(255, 240, 160, ${alpha.toFixed(2)})`
          : `rgba(250, 202, 92, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(px), Math.round(py), prestigeReady ? 2 : 1, 1);
      }

      // 9. Front halves of dual tilted golden orbital rings
      drawOrbitalRing(cx, cy, r, 0, -0.32, ringPhase, true, glowBoost);
      drawOrbitalRing(cx, cy, r * 0.92, 2, 0.28, -ringPhase * 0.75, true, glowBoost * 0.8);

      // 10. Floating golden star-dust motes
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.a += dt * d.speed * speedMult;
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(pulsePhase * 1.4 + d.phase));
        const px = cx + Math.cos(d.a) * r * d.dist;
        const py = cy + Math.sin(d.a) * r * d.dist * 0.82;
        ctx.fillStyle = `rgba(255, 224, 128, ${(tw * 0.85).toFixed(2)})`;
        ctx.fillRect(Math.round(px), Math.round(py), d.size, d.size);
      }

      // 11. Floating pixel gold coins (Version 2 only — zero numbers!)
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          coins.splice(i, 1);
          continue;
        }
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.spin += dt * 7;
        drawPixelCoin(c);
      }
    }

    function isPointInGlobe(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const lx = (clientX - rect.left) / opts.pixelScale;
      const ly = (clientY - rect.top) / opts.pixelScale;
      const dx = lx - globeCenter.x;
      const dy = ly - globeCenter.y;
      return (dx * dx + dy * dy) <= (globeCenter.r * 1.25) * (globeCenter.r * 1.25);
    }

    resize();
    global.addEventListener('resize', resize);

    return {
      render,
      resize,
      spawnCoinSpark,
      isPointInGlobe,
      setPrestigeReady(flag) {
        prestigeReady = Boolean(flag);
      },
      getCenter() {
        return globeCenter;
      }
    };
  }

  Tycoon.GlobeRenderer = { createGlobeRenderer };
})(window);
