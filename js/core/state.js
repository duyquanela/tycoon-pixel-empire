/* js/core/state.js — Canonical GameState creation & helpers */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const SAVE_VERSION = 2;

  function createFreshState() {
    const buildings = {};
    const managers = {};
    const buildingUpgrades = {};

    Tycoon.Data.BUILDINGS.forEach((b, idx) => {
      buildings[b.id] = {
        level: idx === 0 ? 1 : 0, // Start with Nhà Phố Lv.1 unlocked
        progress: 0,              // 0..1 cycle progress
        running: idx === 0        // Start first cycle ready/running
      };
      managers[b.id] = 0;         // 0 = not hired, 1..10 = star level
      buildingUpgrades[b.id] = 0; // 0..3 upgrade tier
    });

    return {
      version: SAVE_VERSION,
      cash: 0,
      lifetimeCash: 0,
      prestigeTier: 0,            // 0 -> target Lv.100, 1 -> Lv.200, 2 -> Lv.300...
      activeSector: 'bds',
      buildings,
      managers,
      buildingUpgrades,
      globalUpgrades: {},         // { [upgradeId]: true }
      activeSkills: {},           // { [managerId]: { activeUntil, cooldownUntil } }
      lastSaveTime: Date.now()
    };
  }

  function sanitizeState(loaded) {
    const fresh = createFreshState();
    if (!loaded || typeof loaded !== 'object') return fresh;

    fresh.cash = Number.isFinite(loaded.cash) && loaded.cash >= 0 ? loaded.cash : 0;
    fresh.lifetimeCash = Number.isFinite(loaded.lifetimeCash) && loaded.lifetimeCash >= 0 ? loaded.lifetimeCash : fresh.cash;
    fresh.prestigeTier = Number.isInteger(loaded.prestigeTier) && loaded.prestigeTier >= 0 ? loaded.prestigeTier : 0;

    const validSector = Tycoon.Data.SECTORS.some(s => s.id === loaded.activeSector);
    fresh.activeSector = validSector ? loaded.activeSector : 'bds';

    Tycoon.Data.BUILDINGS.forEach((b, idx) => {
      const lb = loaded.buildings && loaded.buildings[b.id];
      if (lb && typeof lb === 'object') {
        const lvl = Number.isFinite(lb.level) && lb.level >= 0 ? Math.floor(lb.level) : (idx === 0 ? 1 : 0);
        fresh.buildings[b.id] = {
          level: idx === 0 ? Math.max(1, lvl) : lvl,
          progress: Number.isFinite(lb.progress) ? Math.max(0, Math.min(1, lb.progress)) : 0,
          running: Boolean(lb.running)
        };
      }

      const lm = loaded.managers && loaded.managers[b.id];
      if (Number.isInteger(lm) && lm >= 0 && lm <= 10) {
        fresh.managers[b.id] = lm;
      }

      const lu = loaded.buildingUpgrades && loaded.buildingUpgrades[b.id];
      if (Number.isInteger(lu) && lu >= 0 && lu <= 3) {
        fresh.buildingUpgrades[b.id] = lu;
      }
    });

    if (loaded.globalUpgrades && typeof loaded.globalUpgrades === 'object') {
      Tycoon.Data.GLOBAL_UPGRADES.forEach(g => {
        if (loaded.globalUpgrades[g.id]) fresh.globalUpgrades[g.id] = true;
      });
    }

    if (loaded.activeSkills && typeof loaded.activeSkills === 'object') {
      fresh.activeSkills = loaded.activeSkills;
    }

    fresh.lastSaveTime = Number.isFinite(loaded.lastSaveTime) ? loaded.lastSaveTime : Date.now();
    return fresh;
  }

  Tycoon.State = {
    SAVE_VERSION,
    createFreshState,
    sanitizeState
  };
})(window);
