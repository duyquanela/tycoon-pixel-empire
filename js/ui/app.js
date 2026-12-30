/* js/ui/app.js — Version 2 Main UI Controller (Pure Black Minimalist 32-Bit Tycoon) */
(function (global) {
  'use strict';

  const EMPIRE_TITLES = [
    'Khởi Nghiệp Đế Chế',
    'Doanh Nhân Tiên Phong',
    'Tài Phiệt Đa Ngành',
    'Ông Trùm Toàn Cầu',
    'Chủ Tịch Liên Minh',
    'Hoàng Đế Kinh Tế',
    'Bá Chủ Kỷ Nguyên',
    'Huyền Thoại Liên Hành Tinh'
  ];

  function getEmpireTitle(tier) {
    return EMPIRE_TITLES[Math.min(tier, EMPIRE_TITLES.length - 1)];
  }

  window.addEventListener('DOMContentLoaded', function () {
    const Tycoon = global.Tycoon;
    const F = Tycoon.Format;
    const E = Tycoon.Economy;
    const D = Tycoon.Data;

    const loaded = Tycoon.Storage.load();
    const state = loaded.state;

    // Expose safe reference for QA debugging
    Tycoon._state = state;

    // DOM elements
    const elRate = document.getElementById('rateValue');
    const elSkillBadge = document.getElementById('skillBadge');
    const elGlobeCanvas = document.getElementById('globeCanvas');
    const elGlobeHotspot = document.getElementById('globeHotspot');
    const elSectorGrid = document.getElementById('sectorGrid');
    const elTilesRow = document.getElementById('tilesRow');
    const elBtnManagers = document.getElementById('btnManagers');
    const elBtnUpgrades = document.getElementById('btnUpgrades');

    const elModalBackdrop = document.getElementById('modalBackdrop');
    const elModalTitle = document.getElementById('modalTitle');
    const elModalBalance = document.getElementById('modalBalance');
    const elModalClose = document.getElementById('modalClose');
    const elModalTabs = document.getElementById('modalTabs');
    const elModalBody = document.getElementById('modalBody');
    const elToast = document.getElementById('toast');

    const globe = Tycoon.GlobeRenderer.createGlobeRenderer(elGlobeCanvas, {
      pureMode: false,
      pixelScale: 2,
      baseSpeed: 0.34
    });

    let activeModal = null; // null | 'managers' | 'upgrades' | 'prestige'
    let managerFilterSector = 'all';
    let upgradeTab = 'buildings'; // 'buildings' | 'global' | 'synergy'
    let toastTimer = null;

    function showToast(msg) {
      elToast.textContent = msg;
      elToast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => elToast.classList.remove('show'), 2600);
    }

    if (loaded.offlineEarned > 0) {
      showToast('Thu nhập vắng mặt: +' + F.formatMoney(loaded.offlineEarned));
    }

    // === 1. BUILD 2x4 SECTOR GRID ===
    const sectorButtons = {};
    D.SECTORS.forEach(sec => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sector-btn';
      btn.dataset.sector = sec.id;
      btn.innerHTML = '<span>' + sec.name + '</span><span class="sector-dot"></span>';
      btn.addEventListener('click', () => {
        state.activeSector = sec.id;
        renderSectorButtons();
        buildTilesForActiveSector();
        updateMainHUD();
      });
      elSectorGrid.appendChild(btn);
      sectorButtons[sec.id] = btn;
    });

    function renderSectorButtons() {
      D.SECTORS.forEach(sec => {
        sectorButtons[sec.id].classList.toggle('active', state.activeSector === sec.id);
      });
    }

    // === 2. BUILD 1x4 BUILDING IMAGE TILES (NO PRICE TEXT, TAP + HOLD RAPID LEVELING) ===
    let tileEls = {};

    function handleTileTap(buildingId) {
      const bs = state.buildings[buildingId];
      const cost = E.getBuildingCost(state, buildingId);

      // Level 0: unlock Lv.1 if affordable
      if (bs.level === 0) {
        if (state.cash >= cost && E.buyBuildingLevel(state, buildingId)) {
          globe.spawnCoinSpark();
          refreshTileIcon(buildingId);
          updateMainHUD();
        }
        return;
      }

      // Level >= 1: if affordable, upgrade +1 Level (and also start cycle if idle!)
      if (state.cash >= cost) {
        if (E.buyBuildingLevel(state, buildingId)) {
          globe.spawnCoinSpark();
          updateMainHUD();
        }
        return;
      }

      // Not affordable yet: if idle without manager, start cycle; if running, give tiny tap speedup
      if (!bs.running) {
        bs.running = true;
      } else if ((state.managers[buildingId] || 0) === 0) {
        bs.progress = Math.min(0.99, bs.progress + 0.08);
      }
    }

    function refreshTileIcon(buildingId) {
      const el = tileEls[buildingId];
      if (!el) return;
      const tier = state.buildingUpgrades[buildingId] || 0;
      el.icon.src = Tycoon.PixelIcons.renderBuildingIcon(buildingId, tier);
    }

    function buildTilesForActiveSector() {
      elTilesRow.innerHTML = '';
      tileEls = {};
      const list = D.BUILDINGS_BY_SECTOR[state.activeSector] || [];

      list.forEach(b => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'building-tile';
        tile.dataset.id = b.id;

        const top = document.createElement('div');
        top.className = 'tile-top';
        const lv = document.createElement('span');
        lv.className = 'tile-lv';
        const star = document.createElement('span');
        star.className = 'tile-star';
        top.appendChild(lv);
        top.appendChild(star);

        const icon = document.createElement('img');
        icon.className = 'tile-icon';
        icon.alt = b.fullName;
        icon.draggable = false;
        icon.src = Tycoon.PixelIcons.renderBuildingIcon(b.id, state.buildingUpgrades[b.id] || 0);

        const name = document.createElement('div');
        name.className = 'tile-name';
        name.textContent = b.shortName;

        const barTrack = document.createElement('div');
        barTrack.className = 'tile-bar-track';
        const barFill = document.createElement('div');
        barFill.className = 'tile-bar-fill';
        barTrack.appendChild(barFill);

        tile.appendChild(top);
        tile.appendChild(icon);
        tile.appendChild(name);
        tile.appendChild(barTrack);

        // Smooth Tap + Press-and-Hold continuous leveling
        let holdTimer = null;
        let holdInterval = null;
        let didHoldBuy = false;

        function clearHold() {
          clearTimeout(holdTimer);
          clearInterval(holdInterval);
          holdTimer = null;
          holdInterval = null;
        }

        tile.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          didHoldBuy = false;
          clearHold();
          holdTimer = setTimeout(() => {
            holdInterval = setInterval(() => {
              if (E.buyBuildingLevel(state, b.id)) {
                didHoldBuy = true;
                globe.spawnCoinSpark();
                updateMainHUD();
              } else {
                clearHold();
              }
            }, 85);
          }, 320);
        });

        tile.addEventListener('pointerup', () => {
          clearHold();
          if (!didHoldBuy) handleTileTap(b.id);
        });

        tile.addEventListener('pointerleave', clearHold);
        tile.addEventListener('pointercancel', clearHold);

        elTilesRow.appendChild(tile);
        tileEls[b.id] = { tile, lv, star, icon, barFill };
      });
    }

    // === 3. LIVE HUD UPDATE ===
    function updateMainHUD(now) {
      const t = now || Date.now();
      const mods = E.getModifiers(state);

      // Top rate only (+$.../s)
      const rate = E.getAutoIncomePerSecond(state, t);
      elRate.textContent = F.formatRate(rate);

      // Active timed manager skill indicator (only when a skill is actively running)
      const activeTexts = [];
      D.MANAGERS.forEach(m => {
        if (m.perk.type === 'active_skill' && state.managers[m.buildingId] > 0) {
          const sk = state.activeSkills[m.id];
          if (sk && sk.activeUntil > t) {
            const rem = Math.ceil((sk.activeUntil - t) / 1000);
            activeTexts.push(m.perk.label + ' (' + rem + 's)');
          }
        }
      });
      elSkillBadge.textContent = activeTexts.join(' • ');

      // Globe Prestige glow readiness (100 -> 200 -> 300...)
      const readyPrestige = E.canPrestige(state);
      globe.setPrestigeReady(readyPrestige);
      elGlobeHotspot.classList.toggle('prestige-ready', readyPrestige);

      // Sector affordability dots
      const affSectors = E.getAffordableSectorMap(state);
      D.SECTORS.forEach(sec => {
        sectorButtons[sec.id].classList.toggle('has-affordable', Boolean(affSectors[sec.id]));
      });

      // Active 4 Building Tiles
      const list = D.BUILDINGS_BY_SECTOR[state.activeSector] || [];
      list.forEach(b => {
        const ui = tileEls[b.id];
        if (!ui) return;
        const bs = state.buildings[b.id];
        const stars = state.managers[b.id] || 0;
        const cost = E.getBuildingCost(state, b.id, mods);
        const canBuy = state.cash >= cost;
        const cycleTime = E.getBuildingCycleTime(state, b.id, mods);

        ui.lv.textContent = bs.level > 0 ? ('Lv.' + bs.level) : 'Mở';
        ui.star.textContent = stars > 0 ? ('★' + stars) : '';

        const isOverdrive = stars > 0 && bs.level > 0 && cycleTime < 0.25;
        ui.barFill.classList.toggle('overdrive', isOverdrive);
        if (!isOverdrive) {
          ui.barFill.style.width = (bs.level > 0 ? (bs.progress * 100).toFixed(1) : '0') + '%';
        }

        ui.tile.classList.toggle('locked', bs.level === 0 && !canBuy);
        ui.tile.classList.toggle('affordable', canBuy);
        ui.tile.classList.toggle('dimmed', bs.level > 0 && !canBuy && (bs.running || stars > 0));
        ui.tile.classList.toggle('needs-tap', bs.level > 0 && !canBuy && !bs.running && stars === 0);
      });

      // Bottom buttons notification dots
      elBtnManagers.classList.toggle('has-notify', E.hasAffordableManager(state));
      elBtnUpgrades.classList.toggle('has-notify', E.hasAffordableUpgrade(state));

      // Keep modal balance fresh if open
      if (activeModal) {
        elModalBalance.textContent = F.formatMoney(state.cash);
      }
    }

    // === 4. MODALS (QUẢN LÝ, NÂNG CẤP, QUẢ ĐỊA CẦU CHUYỂN CẤP) ===
    function openModal(type) {
      activeModal = type;
      elModalBackdrop.classList.add('open');
      renderActiveModal();
    }

    function closeModal() {
      activeModal = null;
      elModalBackdrop.classList.remove('open');
    }

    elModalClose.addEventListener('click', closeModal);
    elModalBackdrop.addEventListener('click', (ev) => {
      if (ev.target === elModalBackdrop) closeModal();
    });

    elBtnManagers.addEventListener('click', () => openModal('managers'));
    elBtnUpgrades.addEventListener('click', () => openModal('upgrades'));
    elGlobeHotspot.addEventListener('click', () => openModal('prestige'));

    function renderActiveModal() {
      elModalBalance.textContent = F.formatMoney(state.cash);
      if (activeModal === 'managers') renderManagersModal();
      else if (activeModal === 'upgrades') renderUpgradesModal();
      else if (activeModal === 'prestige') renderPrestigeModal();
    }

    function renderManagersModal() {
      elModalTitle.textContent = 'Quản Lý Pixel (1★ → 10★)';
      elModalTabs.style.display = 'flex';
      elModalTabs.innerHTML = '';

      const tabs = [{ id: 'all', name: 'Tất cả' }].concat(D.SECTORS.map(s => ({ id: s.id, name: s.name })));
      tabs.forEach(tb => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-tab' + (managerFilterSector === tb.id ? ' active' : '');
        btn.textContent = tb.name;
        btn.addEventListener('click', () => {
          managerFilterSector = tb.id;
          renderManagersModal();
        });
        elModalTabs.appendChild(btn);
      });

      const mods = E.getModifiers(state);
      const now = Date.now();
      elModalBody.innerHTML = '';

      const list = managerFilterSector === 'all'
        ? D.MANAGERS
        : D.MANAGERS.filter(m => m.sectorId === managerFilterSector);

      list.forEach(m => {
        const stars = state.managers[m.buildingId] || 0;
        const isMax = stars >= m.maxStars;
        const cost = E.getManagerNextCost(state, m.buildingId, mods);
        const canBuy = !isMax && state.cash >= cost;

        const card = document.createElement('div');
        card.className = 'list-card' + (isMax ? ' owned-max' : '');

        const img = document.createElement('img');
        img.className = 'list-avatar';
        img.src = Tycoon.PixelIcons.renderManagerAvatar(m);
        img.alt = m.name;

        const info = document.createElement('div');
        info.className = 'list-info';

        const bonusPct = stars > 1 ? Math.round((stars - 1) * 35 * (1 + mods.starPowerBonus)) : 0;
        const starTag = stars > 0 ? ('★' + stars + '/10' + (bonusPct > 0 ? ' (+' + bonusPct + '%)' : '')) : 'Chưa thuê';

        info.innerHTML =
          '<div class="list-name"><span>' + m.name + '</span><span class="list-tag">' + starTag + '</span></div>' +
          '<div class="list-desc">' + m.buildingName + ' — ' + m.desc + '</div>' +
          '<div class="list-cost">' + (isMax ? 'Tối đa 10★' : F.formatMoney(cost)) + '</div>';

        const actions = document.createElement('div');
        actions.className = 'list-actions';

        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = 'action-btn' + (canBuy ? ' can-buy' : '');
        buyBtn.textContent = isMax ? 'MAX' : (stars === 0 ? 'Thuê' : ('Lên ' + (stars + 1) + '★'));
        if (canBuy) {
          buyBtn.addEventListener('click', () => {
            if (E.buyManagerStar(state, m.buildingId)) {
              Tycoon.Storage.save(state);
              updateMainHUD();
              renderManagersModal();
            }
          });
        }
        actions.appendChild(buyBtn);

        // Active Skill trigger button for Sara / Floyd / Marcus / Titan
        if (m.perk.type === 'active_skill' && stars > 0) {
          const sk = state.activeSkills[m.id];
          const isRunning = sk && sk.activeUntil > now;
          const isCool = sk && sk.cooldownUntil > now;

          const skBtn = document.createElement('button');
          skBtn.type = 'button';
          if (isRunning) {
            skBtn.className = 'action-btn skill-cooldown';
            skBtn.textContent = 'Đang bật ' + Math.ceil((sk.activeUntil - now) / 1000) + 's';
          } else if (isCool) {
            skBtn.className = 'action-btn skill-cooldown';
            skBtn.textContent = 'Hồi ' + Math.ceil((sk.cooldownUntil - now) / 1000) + 's';
          } else {
            skBtn.className = 'action-btn skill-btn';
            skBtn.textContent = '⚡ ' + m.perk.label;
            skBtn.addEventListener('click', () => {
              if (E.triggerManagerSkill(state, m.buildingId)) {
                showToast('Kích hoạt: ' + m.perk.label + '!');
                updateMainHUD();
                renderManagersModal();
              }
            });
          }
          actions.appendChild(skBtn);
        }

        card.appendChild(img);
        card.appendChild(info);
        card.appendChild(actions);
        elModalBody.appendChild(card);
      });
    }

    function renderUpgradesModal() {
      elModalTitle.textContent = 'Nâng Cấp Đế Chế';
      elModalTabs.style.display = 'flex';
      elModalTabs.innerHTML = '';

      const tabs = [
        { id: 'buildings', name: 'Từng Công Trình' },
        { id: 'global', name: 'Toàn Đế Chế' },
        { id: 'synergy', name: 'Cộng Hưởng' }
      ];
      tabs.forEach(tb => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-tab' + (upgradeTab === tb.id ? ' active' : '');
        btn.textContent = tb.name;
        btn.addEventListener('click', () => {
          upgradeTab = tb.id;
          renderUpgradesModal();
        });
        elModalTabs.appendChild(btn);
      });

      const mods = E.getModifiers(state);
      elModalBody.innerHTML = '';

      if (upgradeTab === 'buildings') {
        D.BUILDINGS.forEach(b => {
          const tier = state.buildingUpgrades[b.id] || 0;
          const isMax = tier >= b.upgrades.length;
          const nextUp = isMax ? null : b.upgrades[tier];
          const cost = E.getBuildingUpgradeCost(state, b.id, mods);
          const canBuy = !isMax && state.cash >= cost;

          const card = document.createElement('div');
          card.className = 'list-card' + (isMax ? ' owned-max' : '');

          const img = document.createElement('img');
          img.className = 'list-avatar';
          img.src = Tycoon.PixelIcons.renderBuildingIcon(b.id, tier);
          img.alt = b.fullName;

          const info = document.createElement('div');
          info.className = 'list-info';
          info.innerHTML =
            '<div class="list-name"><span>' + b.fullName + '</span><span class="list-tag">' + tier + '/3</span></div>' +
            '<div class="list-desc">' + (isMax ? 'Đã đạt đỉnh cấp công trình' : (nextUp.title + ' — Lợi nhuận x' + nextUp.mult)) + '</div>' +
            '<div class="list-cost">' + (isMax ? 'HOÀN TẤT' : F.formatMoney(cost)) + '</div>';

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'action-btn' + (canBuy ? ' can-buy' : '');
          btn.textContent = isMax ? 'MAX' : 'Mở khóa';
          if (canBuy) {
            btn.addEventListener('click', () => {
              if (E.buyBuildingUpgrade(state, b.id)) {
                refreshTileIcon(b.id);
                Tycoon.Storage.save(state);
                updateMainHUD();
                renderUpgradesModal();
              }
            });
          }

          card.appendChild(img);
          card.appendChild(info);
          card.appendChild(btn);
          elModalBody.appendChild(card);
        });
      } else if (upgradeTab === 'global') {
        D.GLOBAL_UPGRADES.forEach(g => {
          const owned = Boolean(state.globalUpgrades[g.id]);
          const cost = E.getGlobalUpgradeCost(state, g, mods);
          const canBuy = !owned && state.cash >= cost;

          const card = document.createElement('div');
          card.className = 'list-card' + (owned ? ' owned-max' : '');

          const info = document.createElement('div');
          info.className = 'list-info';
          info.innerHTML =
            '<div class="list-name"><span>★ ' + g.title + '</span><span class="list-tag">x' + g.mult + '</span></div>' +
            '<div class="list-desc">' + g.desc + '</div>' +
            '<div class="list-cost">' + (owned ? 'ĐÃ KÍCH HOẠT' : F.formatMoney(cost)) + '</div>';

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'action-btn' + (canBuy ? ' can-buy' : '');
          btn.textContent = owned ? 'Đã mở' : 'Mở khóa';
          if (canBuy) {
            btn.addEventListener('click', () => {
              if (E.buyGlobalUpgrade(state, g.id)) {
                Tycoon.Storage.save(state);
                updateMainHUD();
                renderUpgradesModal();
              }
            });
          }

          card.appendChild(info);
          card.appendChild(btn);
          elModalBody.appendChild(card);
        });
      } else {
        D.SYNERGIES.forEach(syn => {
          const active = syn.required.every(id => state.buildings[id].level >= 1);
          const reqNames = syn.required.map(id => {
            const b = D.BUILDINGS_BY_ID[id];
            const ok = state.buildings[id].level >= 1;
            return (ok ? '✓ ' : '○ ') + b.shortName;
          }).join('  •  ');

          const card = document.createElement('div');
          card.className = 'synergy-card' + (active ? ' active' : '');
          card.innerHTML =
            '<div class="list-name"><span>' + syn.title + '</span><span class="list-tag">' + (active ? 'ĐANG BẬT' : 'CHƯA ĐỦ') + '</span></div>' +
            '<div class="list-desc" style="color:#f5c542;margin-top:4px;">' + syn.bonusDesc + '</div>' +
            '<div class="list-desc" style="margin-top:4px;">Yêu cầu: ' + reqNames + '</div>';
          elModalBody.appendChild(card);
        });
      }
    }

    function renderPrestigeModal() {
      elModalTitle.textContent = 'Quả Địa Cầu — Chuyển Cấp';
      elModalTabs.style.display = 'none';
      elModalBody.innerHTML = '';

      const totalLv = E.getTotalLevel(state);
      const targetLv = E.getNextPrestigeTarget(state);
      const pct = Math.min(100, (totalLv / targetLv) * 100);
      const ready = E.canPrestige(state);
      const curMult = E.getPrestigeMultiplier(state.prestigeTier);
      const nextMult = E.getPrestigeMultiplier(state.prestigeTier + 1);

      const box = document.createElement('div');
      box.className = 'prestige-box';
      box.innerHTML =
        '<div class="prestige-rank">Bậc ' + state.prestigeTier + ' — ' + getEmpireTitle(state.prestigeTier) + '</div>' +
        '<div class="prestige-sub">Đạt tổng <b>' + targetLv + ' Level</b> trên toàn bộ 32 công trình để Chuyển Cấp (lượt sau yêu cầu mốc ' + (targetLv + 100) + ')</div>' +
        '<div class="prestige-progress-track"><div class="prestige-progress-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
        '<div style="font-size:12px;font-weight:700;color:#f5c542;">Tổng Level hiện tại: ' + totalLv + ' / ' + targetLv + '</div>' +
        '<div class="prestige-stats">' +
          '<div class="stat-chip"><div class="stat-label">Hệ số hiện tại</div><div class="stat-val">x' + F.formatNumber(curMult) + '</div></div>' +
          '<div class="stat-chip"><div class="stat-label">Sau Chuyển Cấp</div><div class="stat-val" style="color:#34d399;">x' + F.formatNumber(nextMult) + '</div></div>' +
        '</div>';

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'prestige-go-btn' + (ready ? ' ready' : '');
      goBtn.textContent = ready
        ? ('CHUYỂN CẤP LÊN BẬC ' + (state.prestigeTier + 1) + ' (RESET & x' + F.formatNumber(nextMult) + ')')
        : ('Cần thêm ' + Math.max(0, targetLv - totalLv) + ' Level để Chuyển Cấp');

      if (ready) {
        goBtn.addEventListener('click', () => {
          if (E.performPrestige(state)) {
            Tycoon.Storage.save(state);
            renderSectorButtons();
            buildTilesForActiveSector();
            updateMainHUD();
            closeModal();
            showToast('Thăng cấp Bậc ' + state.prestigeTier + '! Lợi nhuận vĩnh viễn x' + F.formatNumber(E.getPrestigeMultiplier(state.prestigeTier)));
          }
        });
      }

      box.appendChild(goBtn);
      elModalBody.appendChild(box);
    }

    // Initial render
    renderSectorButtons();
    buildTilesForActiveSector();
    updateMainHUD();

    // Start 60 FPS loop driving both economy & rotating golden globe
    let modalRefreshAccum = 0;
    const loop = Tycoon.Loop.createLoop(state, {
      onEarn() {
        globe.spawnCoinSpark();
      },
      onTick(dt, now) {
        globe.render(dt);
        updateMainHUD(now);

        if (activeModal) {
          modalRefreshAccum += dt;
          if (modalRefreshAccum >= 0.45) {
            modalRefreshAccum = 0;
            renderActiveModal();
          }
        }
      }
    });

    loop.start();

    global.addEventListener('beforeunload', () => {
      Tycoon.Storage.save(state);
    });
  });
})(window);
