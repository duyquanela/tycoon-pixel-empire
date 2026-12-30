/* js/render/pixelIcons.js — Crisp Procedural 32-Bit Pixel Art Icons for 32 Buildings & 32 Managers */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const buildingCache = {};
  const managerCache = {};

  function makeCanvas(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function drawWindows(ctx, x0, y0, cols, rows, dx, dy, w, h, color, litColor) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = litColor && ((r + c) % 2 === 0);
        rect(ctx, x0 + c * dx, y0 + r * dy, w, h, lit ? litColor : color);
      }
    }
  }

  function renderBuildingIcon(buildingId, upgradeTier) {
    const tier = upgradeTier || 0;
    const key = buildingId + '_t' + tier;
    if (buildingCache[key]) return buildingCache[key];

    const { c, ctx } = makeCanvas(32);
    // Subtle obsidian-gold pedestal shadow
    rect(ctx, 4, 27, 24, 3, 'rgba(245, 197, 66, 0.14)');
    rect(ctx, 6, 28, 20, 2, 'rgba(245, 197, 66, 0.22)');

    const gold = tier >= 3 ? '#ffe066' : tier >= 2 ? '#f5c542' : '#d4a234';
    const glowWin = tier >= 2 ? '#fff3a1' : '#fde047';

    switch (buildingId) {
      // === 1. BĐS ===
      case 'nha-pho':
        rect(ctx, 6, 12, 20, 16, '#8b3a2b');
        rect(ctx, 7, 13, 18, 14, '#b54c38');
        rect(ctx, 5, 8, 22, 5, '#4a1d15');
        rect(ctx, 7, 6, 18, 3, '#c93b2b');
        rect(ctx, 13, 21, 6, 7, '#3b2418');
        rect(ctx, 14, 22, 4, 6, '#d4af37');
        drawWindows(ctx, 8, 14, 3, 2, 6, 4, 3, 3, '#1f2937', glowWin);
        break;
      case 'biet-thu':
        rect(ctx, 4, 15, 24, 13, '#d6d3d1');
        rect(ctx, 5, 16, 22, 11, '#f5f5f4');
        rect(ctx, 3, 11, 26, 4, '#0f766e');
        rect(ctx, 7, 8, 18, 4, '#14b8a6');
        rect(ctx, 13, 20, 6, 8, '#78350f');
        drawWindows(ctx, 6, 17, 2, 1, 15, 0, 5, 4, '#0284c7', '#7dd3fc');
        rect(ctx, 4, 26, 8, 3, '#06b6d4'); // pool
        rect(ctx, 5, 27, 6, 1, '#a5f3fc');
        break;
      case 'chung-cu':
        rect(ctx, 7, 5, 18, 23, '#334155');
        rect(ctx, 8, 6, 16, 21, '#475569');
        rect(ctx, 7, 5, 18, 2, gold);
        drawWindows(ctx, 10, 8, 3, 5, 4, 3, 2, 2, '#0f172a', glowWin);
        rect(ctx, 5, 14, 2, 3, '#22c55e');
        rect(ctx, 25, 14, 2, 3, '#22c55e');
        rect(ctx, 13, 24, 6, 4, '#d4af37');
        break;
      case 'cao-oc':
        rect(ctx, 15, 2, 2, 4, '#f5c542');
        rect(ctx, 11, 6, 10, 22, '#1e3a5f');
        rect(ctx, 12, 7, 8, 20, '#2563eb');
        rect(ctx, 7, 13, 4, 15, '#1e293b');
        rect(ctx, 21, 13, 4, 15, '#1e293b');
        drawWindows(ctx, 13, 8, 2, 6, 4, 3, 2, 2, '#0c4a6e', '#93c5fd');
        rect(ctx, 10, 6, 12, 2, gold);
        break;

      // === 2. THƯƠNG MẠI ===
      case 'ca-phe':
        rect(ctx, 5, 13, 22, 15, '#5c3a21');
        rect(ctx, 6, 14, 20, 13, '#784826');
        // Striped awning
        for (let i = 0; i < 6; i++) rect(ctx, 4 + i * 4, 10, 4, 4, i % 2 === 0 ? '#dc2626' : '#fef3c7');
        // Coffee cup sign on roof
        rect(ctx, 12, 4, 8, 5, '#fef3c7');
        rect(ctx, 20, 5, 2, 3, '#fef3c7');
        rect(ctx, 14, 2, 1, 2, '#e5e7eb');
        rect(ctx, 17, 1, 1, 3, '#e5e7eb');
        rect(ctx, 8, 17, 7, 6, '#38bdf8');
        rect(ctx, 18, 19, 6, 9, '#3b2418');
        break;
      case 'sieu-thi':
        rect(ctx, 4, 11, 24, 17, '#1e3a8a');
        rect(ctx, 5, 12, 22, 15, '#f8fafc');
        rect(ctx, 4, 9, 24, 4, '#2563eb');
        rect(ctx, 8, 7, 16, 3, '#f59e0b');
        rect(ctx, 7, 16, 8, 7, '#38bdf8');
        rect(ctx, 17, 16, 8, 11, '#0284c7');
        rect(ctx, 18, 17, 6, 9, '#bae6fd');
        break;
      case 'tt-thuong-mai':
        rect(ctx, 3, 10, 26, 18, '#312e81');
        rect(ctx, 4, 11, 24, 16, '#4338ca');
        rect(ctx, 9, 6, 14, 6, '#38bdf8');
        rect(ctx, 11, 7, 10, 4, '#e0f2fe');
        rect(ctx, 3, 10, 26, 2, gold);
        drawWindows(ctx, 6, 14, 5, 2, 4, 4, 3, 2, '#1e1b4b', '#fde047');
        rect(ctx, 12, 22, 8, 6, '#f5c542');
        break;
      case 'nghi-duong':
        rect(ctx, 3, 22, 26, 6, '#0284c7');
        rect(ctx, 5, 23, 22, 3, '#38bdf8');
        rect(ctx, 8, 11, 16, 12, '#fef3c7');
        rect(ctx, 6, 9, 20, 3, '#ea580c');
        rect(ctx, 10, 6, 12, 3, '#f97316');
        drawWindows(ctx, 10, 14, 3, 2, 4, 4, 2, 2, '#0369a1', '#fef08a');
        // Palm tree
        rect(ctx, 4, 15, 2, 8, '#78350f');
        rect(ctx, 2, 13, 6, 2, '#22c55e');
        rect(ctx, 26, 15, 2, 8, '#78350f');
        rect(ctx, 24, 13, 6, 2, '#22c55e');
        break;

      // === 3. GIÁO DỤC ===
      case 'song-ngu':
        rect(ctx, 4, 13, 24, 15, '#9a3412');
        rect(ctx, 5, 14, 22, 13, '#ea580c');
        rect(ctx, 11, 7, 10, 7, '#fef3c7');
        rect(ctx, 15, 4, 2, 3, gold); // bell spire
        rect(ctx, 14, 9, 4, 4, '#1e293b'); // clock
        rect(ctx, 15, 10, 2, 2, '#facc15');
        drawWindows(ctx, 6, 16, 4, 2, 5, 4, 3, 2, '#1e293b', '#fef08a');
        break;
      case 'ky-nang':
        rect(ctx, 5, 10, 22, 18, '#0f766e');
        rect(ctx, 6, 11, 20, 16, '#14b8a6');
        rect(ctx, 9, 13, 14, 9, '#0f172a'); // big digital screen
        rect(ctx, 11, 15, 4, 2, '#38bdf8');
        rect(ctx, 11, 18, 8, 2, '#4ade80');
        rect(ctx, 13, 23, 6, 5, gold);
        break;
      case 'dai-hoc':
        // Classical Greek-pillar university
        rect(ctx, 4, 25, 24, 3, '#cbd5e1');
        rect(ctx, 5, 13, 22, 12, '#e2e8f0');
        rect(ctx, 4, 10, 24, 3, '#94a3b8');
        rect(ctx, 8, 7, 16, 3, '#64748b');
        rect(ctx, 13, 5, 6, 2, gold);
        for (let i = 0; i < 4; i++) rect(ctx, 7 + i * 5, 14, 3, 11, '#f8fafc');
        rect(ctx, 13, 18, 6, 7, '#1e3a8a');
        break;
      case 'hoc-vien':
        rect(ctx, 6, 8, 20, 20, '#1e1b4b');
        rect(ctx, 7, 9, 18, 18, '#312e81');
        rect(ctx, 11, 4, 10, 5, gold); // golden dome
        rect(ctx, 13, 2, 6, 2, '#fef08a');
        drawWindows(ctx, 9, 11, 3, 3, 5, 4, 3, 2, '#0f172a', '#fde047');
        rect(ctx, 13, 23, 6, 5, gold);
        break;

      // === 4. Y HỌC ===
      case 'phong-kham':
        rect(ctx, 5, 12, 22, 16, '#cbd5e1');
        rect(ctx, 6, 13, 20, 14, '#f8fafc');
        rect(ctx, 5, 10, 22, 3, '#0ea5e9');
        // Red/Emerald medical cross
        rect(ctx, 14, 4, 4, 8, '#ef4444');
        rect(ctx, 12, 6, 8, 4, '#ef4444');
        drawWindows(ctx, 8, 16, 3, 1, 6, 0, 4, 4, '#38bdf8', '#bae6fd');
        rect(ctx, 13, 22, 6, 6, '#0284c7');
        break;
      case 'benh-vien':
        rect(ctx, 4, 8, 24, 20, '#e2e8f0');
        rect(ctx, 5, 9, 22, 18, '#ffffff');
        rect(ctx, 11, 4, 10, 6, '#f1f5f9');
        rect(ctx, 15, 5, 2, 4, '#ef4444');
        rect(ctx, 14, 6, 4, 2, '#ef4444');
        drawWindows(ctx, 7, 11, 4, 3, 5, 4, 3, 2, '#0284c7', '#7dd3fc');
        rect(ctx, 13, 23, 6, 5, '#0ea5e9');
        break;
      case 'duoc-pham':
        rect(ctx, 5, 12, 22, 16, '#065f46');
        rect(ctx, 6, 13, 20, 14, '#10b981');
        // Capsule icon on top
        rect(ctx, 10, 5, 6, 6, '#f8fafc');
        rect(ctx, 16, 5, 6, 6, '#ef4444');
        drawWindows(ctx, 8, 16, 3, 2, 6, 4, 4, 2, '#022c22', '#a7f3d0');
        break;
      case 'vien-gen':
        rect(ctx, 6, 6, 20, 22, '#0f172a');
        rect(ctx, 7, 7, 18, 20, '#115e59');
        rect(ctx, 6, 6, 20, 2, '#2dd4bf');
        // DNA double helix in glowing cyan/emerald
        for (let i = 0; i < 8; i++) {
          const offset = Math.round(Math.sin(i * 0.9) * 4);
          rect(ctx, 15 + offset, 10 + i * 2, 2, 2, '#5eead4');
          rect(ctx, 15 - offset, 10 + i * 2, 2, 2, '#facc15');
        }
        break;

      // === 5. CÔNG NGHIỆP ===
      case 'dien-mat-troi':
        // Tilted blue solar array + sun
        rect(ctx, 22, 4, 5, 5, '#fde047');
        rect(ctx, 23, 5, 3, 3, '#fffbeb');
        rect(ctx, 5, 14, 22, 10, '#1e3a8a');
        rect(ctx, 6, 15, 20, 8, '#2563eb');
        for (let i = 1; i < 4; i++) rect(ctx, 6 + i * 5, 15, 1, 8, '#93c5fd');
        rect(ctx, 6, 19, 20, 1, '#93c5fd');
        rect(ctx, 14, 24, 4, 4, '#64748b');
        break;
      case 'o-to-dien':
        rect(ctx, 4, 10, 24, 18, '#334155');
        rect(ctx, 5, 11, 22, 16, '#475569');
        // Sawtooth factory roof
        rect(ctx, 5, 7, 7, 4, '#f97316');
        rect(ctx, 13, 7, 7, 4, '#f97316');
        rect(ctx, 21, 7, 6, 4, '#f97316');
        // Electric lightning emblem
        rect(ctx, 15, 14, 4, 3, '#fde047');
        rect(ctx, 13, 17, 5, 3, '#facc15');
        rect(ctx, 15, 20, 3, 4, '#fde047');
        break;
      case 'cang-bien':
        rect(ctx, 2, 23, 28, 5, '#0369a1');
        // Red gantry crane
        rect(ctx, 7, 7, 3, 16, '#dc2626');
        rect(ctx, 5, 7, 20, 3, '#ef4444');
        rect(ctx, 20, 10, 1, 5, '#cbd5e1');
        // Colorful shipping containers
        rect(ctx, 11, 18, 7, 5, '#f59e0b');
        rect(ctx, 19, 18, 7, 5, '#22c55e');
        rect(ctx, 15, 14, 7, 4, '#3b82f6');
        break;
      case 'san-bay':
        // Control tower + runway + jet
        rect(ctx, 4, 24, 24, 4, '#334155');
        rect(ctx, 6, 25, 4, 1, '#facc15');
        rect(ctx, 14, 25, 4, 1, '#facc15');
        rect(ctx, 22, 25, 4, 1, '#facc15');
        rect(ctx, 7, 11, 5, 13, '#cbd5e1');
        rect(ctx, 5, 7, 9, 5, '#0284c7');
        rect(ctx, 6, 8, 7, 3, '#bae6fd');
        // Pixel jet taking off
        rect(ctx, 16, 13, 11, 3, '#f8fafc');
        rect(ctx, 20, 10, 3, 9, '#94a3b8');
        rect(ctx, 16, 11, 2, 3, '#ef4444');
        break;

      // === 6. TÀI CHÍNH ===
      case 'ngan-hang':
        rect(ctx, 4, 24, 24, 4, gold);
        rect(ctx, 5, 12, 22, 12, '#1e293b');
        rect(ctx, 4, 9, 24, 3, gold);
        rect(ctx, 8, 6, 16, 3, '#fde047');
        for (let i = 0; i < 4; i++) rect(ctx, 7 + i * 5, 12, 3, 12, '#cbd5e1');
        rect(ctx, 14, 15, 4, 6, '#facc15'); // gold $ emblem
        break;
      case 'bao-hiem':
        // Golden shield citadel
        rect(ctx, 7, 7, 18, 13, '#14532d');
        rect(ctx, 9, 20, 14, 4, '#14532d');
        rect(ctx, 12, 24, 8, 3, '#14532d');
        rect(ctx, 9, 9, 14, 10, '#22c55e');
        rect(ctx, 11, 19, 10, 4, '#22c55e');
        rect(ctx, 13, 12, 6, 6, gold);
        break;
      case 'chung-khoan':
        rect(ctx, 4, 7, 24, 20, '#0f172a');
        rect(ctx, 4, 7, 24, 2, gold);
        // Rising candlestick chart
        rect(ctx, 7, 20, 3, 4, '#ef4444');
        rect(ctx, 12, 17, 3, 7, '#22c55e');
        rect(ctx, 17, 14, 3, 10, '#22c55e');
        rect(ctx, 22, 10, 3, 14, '#4ade80');
        rect(ctx, 21, 9, 5, 2, '#fde047');
        break;
      case 'quy-vang':
        // Vault door + gold bullion stack
        rect(ctx, 5, 8, 22, 19, '#44403c');
        rect(ctx, 7, 10, 18, 15, '#1c1917');
        rect(ctx, 9, 19, 6, 4, '#f59e0b');
        rect(ctx, 17, 19, 6, 4, '#f59e0b');
        rect(ctx, 13, 15, 6, 4, '#facc15');
        rect(ctx, 14, 16, 4, 2, '#fef08a');
        rect(ctx, 5, 8, 22, 2, gold);
        break;

      // === 7. KHOA HỌC ===
      case 'lab-rd':
        // Glowing sci-fi flask & lab
        rect(ctx, 12, 5, 8, 3, '#94a3b8');
        rect(ctx, 13, 8, 6, 6, '#e2e8f0');
        rect(ctx, 7, 14, 18, 12, '#1e3a8a');
        rect(ctx, 9, 16, 14, 8, '#38bdf8');
        rect(ctx, 11, 18, 4, 4, '#a5f3fc');
        rect(ctx, 18, 17, 3, 3, '#fef08a');
        break;
      case 'chip-ban-dan':
        // Silicon microchip with gold pins
        for (let i = 0; i < 4; i++) {
          rect(ctx, 9 + i * 4, 4, 2, 3, gold);
          rect(ctx, 9 + i * 4, 25, 2, 3, gold);
          rect(ctx, 4, 9 + i * 4, 3, 2, gold);
          rect(ctx, 25, 9 + i * 4, 3, 2, gold);
        }
        rect(ctx, 7, 7, 18, 18, '#1e1b4b');
        rect(ctx, 9, 9, 14, 14, '#312e81');
        rect(ctx, 12, 12, 8, 8, '#38bdf8');
        rect(ctx, 14, 14, 4, 4, '#facc15');
        break;
      case 'du-lieu-ai':
        // Dark server towers with golden-cyan AI neural core
        rect(ctx, 5, 6, 8, 21, '#0f172a');
        rect(ctx, 19, 6, 8, 21, '#0f172a');
        rect(ctx, 12, 4, 8, 23, '#1e293b');
        for (let y = 8; y < 24; y += 3) {
          rect(ctx, 7, y, 4, 1, '#38bdf8');
          rect(ctx, 21, y, 4, 1, '#38bdf8');
          rect(ctx, 14, y, 4, 1, '#facc15');
        }
        rect(ctx, 14, 12, 4, 4, '#fde047');
        break;
      case 'nhiet-hach':
        // Glowing plasma fusion reactor ring
        rect(ctx, 6, 8, 20, 18, '#1e1b4b');
        rect(ctx, 8, 10, 16, 14, '#312e81');
        rect(ctx, 10, 12, 12, 10, '#0284c7');
        rect(ctx, 12, 14, 8, 6, '#38bdf8');
        rect(ctx, 14, 15, 4, 4, '#fef08a');
        rect(ctx, 5, 24, 22, 3, gold);
        break;

      // === 8. QUÂN SỰ ===
      case 'xuong-drone':
        // Armored hangar + quadcopter drone
        rect(ctx, 4, 15, 24, 13, '#334155');
        rect(ctx, 7, 18, 18, 10, '#0f172a');
        // Drone hovering above hangar
        rect(ctx, 7, 7, 5, 2, '#94a3b8');
        rect(ctx, 20, 7, 5, 2, '#94a3b8');
        rect(ctx, 10, 9, 12, 4, '#475569');
        rect(ctx, 14, 10, 4, 2, '#ef4444'); // red optic sensor
        rect(ctx, 11, 21, 10, 4, '#64748b');
        break;
      case 'radar-ve-tinh':
        // Parabolic satellite radar dish
        rect(ctx, 13, 19, 6, 9, '#475569');
        rect(ctx, 8, 25, 16, 3, '#334155');
        rect(ctx, 7, 10, 14, 10, '#cbd5e1');
        rect(ctx, 9, 12, 10, 6, '#1e293b');
        rect(ctx, 18, 7, 3, 5, '#ef4444');
        // Signal waves
        rect(ctx, 22, 5, 2, 2, '#4ade80');
        rect(ctx, 25, 4, 2, 4, '#22c55e');
        break;
      case 'tau-san-bay':
        // Aircraft carrier silhouette
        rect(ctx, 2, 23, 28, 5, '#0c4a6e');
        rect(ctx, 4, 17, 24, 6, '#334155');
        rect(ctx, 3, 15, 26, 3, '#64748b');
        rect(ctx, 5, 16, 20, 1, '#facc15'); // deck stripe
        rect(ctx, 19, 9, 5, 6, '#475569'); // island bridge
        rect(ctx, 21, 6, 1, 3, '#ef4444'); // radar mast
        rect(ctx, 8, 13, 5, 2, '#e2e8f0'); // fighter jet
        break;
      case 'tram-khong-gian':
        // Orbital golden space station
        rect(ctx, 3, 11, 7, 10, '#1d4ed8'); // left solar wing
        rect(ctx, 22, 11, 7, 10, '#1d4ed8'); // right solar wing
        rect(ctx, 4, 15, 5, 2, '#60a5fa');
        rect(ctx, 23, 15, 5, 2, '#60a5fa');
        rect(ctx, 10, 14, 12, 4, '#cbd5e1');
        rect(ctx, 13, 8, 6, 16, '#e2e8f0');
        rect(ctx, 14, 11, 4, 6, '#facc15'); // golden command core
        rect(ctx, 15, 4, 2, 4, '#fde047');
        break;
    }

    // Upgrade tier visual badge shimmer (Tier 1..3 golden corner pips)
    if (tier >= 1) rect(ctx, 2, 2, 2, 2, '#f5c542');
    if (tier >= 2) rect(ctx, 5, 2, 2, 2, '#fde047');
    if (tier >= 3) rect(ctx, 8, 2, 2, 2, '#fffbeb');

    const url = c.toDataURL();
    buildingCache[key] = url;
    return url;
  }

  function renderManagerAvatar(managerObj) {
    if (managerCache[managerObj.id]) return managerCache[managerObj.id];
    const { c, ctx } = makeCanvas(24);
    const av = managerObj.avatar;

    // Dark obsidian portrait backdrop
    rect(ctx, 0, 0, 24, 24, '#101015');
    rect(ctx, 1, 1, 22, 22, '#17171f');

    // Shoulders & Suit
    rect(ctx, 4, 16, 16, 8, av.suit);
    rect(ctx, 10, 16, 4, 8, '#f8fafc'); // shirt V
    rect(ctx, 11, 17, 2, 7, av.tie);   // tie

    // Neck & Head
    rect(ctx, 10, 14, 4, 3, av.skin);
    rect(ctx, 7, 6, 10, 9, av.skin);

    // Hair
    rect(ctx, 6, 4, 12, 4, av.hair);
    rect(ctx, 6, 7, 2, 3, av.hair);
    rect(ctx, 16, 7, 2, 3, av.hair);

    // Eyes & Smile
    rect(ctx, 9, 10, 2, 2, '#111111');
    rect(ctx, 13, 10, 2, 2, '#111111');
    rect(ctx, 10, 13, 4, 1, '#7c2d12');

    // Accessories
    if (av.acc === 'glasses') {
      rect(ctx, 8, 9, 4, 3, 'rgba(147, 197, 253, 0.35)');
      rect(ctx, 12, 10, 1, 1, '#111111');
      rect(ctx, 13, 9, 4, 3, 'rgba(147, 197, 253, 0.35)');
    } else if (av.acc === 'shades') {
      rect(ctx, 8, 9, 4, 3, '#09090b');
      rect(ctx, 12, 10, 1, 1, '#f5c542');
      rect(ctx, 13, 9, 4, 3, '#09090b');
    } else if (av.acc === 'visor') {
      rect(ctx, 7, 9, 10, 3, '#38bdf8');
      rect(ctx, 8, 10, 8, 1, '#e0f2fe');
    } else if (av.acc === 'crown') {
      rect(ctx, 8, 2, 8, 2, '#f5c542');
      rect(ctx, 8, 1, 2, 1, '#fde047');
      rect(ctx, 11, 1, 2, 1, '#fde047');
      rect(ctx, 14, 1, 2, 1, '#fde047');
    } else if (av.acc === 'captain') {
      rect(ctx, 6, 3, 12, 3, '#0f172a');
      rect(ctx, 10, 4, 4, 1, '#f5c542');
    } else if (av.acc === 'cap' || av.acc === 'hat') {
      rect(ctx, 6, 3, 12, 3, av.tie);
      rect(ctx, 5, 5, 14, 1, '#111111');
    } else if (av.acc === 'headset') {
      rect(ctx, 5, 8, 2, 4, '#f5c542');
      rect(ctx, 5, 12, 4, 1, '#e5e7eb');
    } else if (av.acc === 'bandana') {
      rect(ctx, 6, 6, 12, 2, '#22c55e');
    } else if (av.acc === 'cross') {
      rect(ctx, 11, 3, 2, 3, '#ef4444');
      rect(ctx, 10, 4, 4, 1, '#ef4444');
    }

    const url = c.toDataURL();
    managerCache[managerObj.id] = url;
    return url;
  }

  Tycoon.PixelIcons = {
    renderBuildingIcon,
    renderManagerAvatar
  };
})(window);
