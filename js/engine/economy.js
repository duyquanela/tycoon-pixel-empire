/* js/engine/economy.js — Pure economic formulas, infinite milestones & Globe Prestige */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const PRESTIGE_MULT_BASE = 4; // Each Globe Prestige grants x4 permanent profit (x4 -> x16 -> x64...)

  // Unlimited milestones: 25, 50, 100, 200, 300, 400...
  function getMilestoneCount(level) {
    if (level < 25) return 0;
    if (level < 50) return 1;
    if (level < 100) return 2;
    return 2 + Math.floor(level / 100);
  }

  function getNextMilestone(level) {
    if (level < 25) return 25;
    if (level < 50) return 50;
    if (level < 100) return 100;
    return (Math.floor(level / 100) + 1) * 100;
  }

  function getTotalLevel(state) {
    let sum = 0;
    const list = Tycoon.Data.BUILDINGS;
    for (let i = 0; i < list.length; i++) {
      sum += state.buildings[list[i].id].level;
    }
    return sum;
  }

  function getNextPrestigeTarget(state) {
    return (state.prestigeTier + 1) * 100; // 100 -> 200 -> 300 -> 400...
  }

  function canPrestige(state) {
    return getTotalLevel(state) >= getNextPrestigeTarget(state);
  }

  function getPrestigeMultiplier(tier) {
    return Math.pow(PRESTIGE_MULT_BASE, tier);
  }

  function getActiveSkillMultiplier(state, now) {
    const t = now || Date.now();
    let mult = 1;
    const mgrs = Tycoon.Data.MANAGERS;
    for (let i = 0; i < mgrs.length; i++) {
      const m = mgrs[i];
      if (m.perk.type === 'active_skill' && state.managers[m.buildingId] > 0) {
        const sk = state.activeSkills[m.id];
        if (sk && sk.activeUntil > t) {
          mult *= m.perk.mult;
        }
      }
    }
    return mult;
  }

  function getSynergyMultiplierForSector(state, sectorId) {
    let mult = 1;
    const syns = Tycoon.Data.SYNERGIES;
    for (let i = 0; i < syns.length; i++) {
      const syn = syns[i];
      if (syn.sectors.indexOf(sectorId) === -1) continue;
      let active = true;
      for (let j = 0; j < syn.required.length; j++) {
        if (state.buildings[syn.required[j]].level < 1) {
          active = false;
          break;
        }
      }
      if (active) mult *= syn.mult;
    }
    return mult;
  }

  function getModifiers(state) {
    let allIncomeBonus = 0;
    let allSpeedBonus = 0;
    let allDiscount = 0;
    let managerDiscount = 0;
    let upgradeDiscount = 0;
    let starPowerBonus = 0;
    let milestoneBonus = 0;
    let offlineBonus = 0;

    const sectorIncome = {};
    const sectorSpeed = {};
    const sectorDiscount = {};

    const mgrs = Tycoon.Data.MANAGERS;
    for (let i = 0; i < mgrs.length; i++) {
      const m = mgrs[i];
      const stars = state.managers[m.buildingId] || 0;
      if (stars <= 0) continue;

      const p = m.perk;
      switch (p.type) {
        case 'all_income':
          allIncomeBonus += p.value;
          break;
        case 'all_speed':
          allSpeedBonus += p.value;
          break;
        case 'all_discount':
          allDiscount += p.value;
          break;
        case 'manager_discount':
          managerDiscount += p.value;
          break;
        case 'upgrade_discount':
          upgradeDiscount += p.value;
          break;
        case 'star_power':
          starPowerBonus += p.value;
          break;
        case 'milestone_bonus':
          milestoneBonus += p.value;
          break;
        case 'offline_bonus':
          offlineBonus += p.value;
          break;
        case 'offline_and_all':
          offlineBonus += p.offline;
          allIncomeBonus += p.all;
          break;
        case 'sector_income': {
          const secs = Array.isArray(p.sector) ? p.sector : [p.sector];
          secs.forEach(s => { sectorIncome[s] = (sectorIncome[s] || 0) + p.value; });
          break;
        }
        case 'sector_speed': {
          const secs = Array.isArray(p.sector) ? p.sector : [p.sector];
          secs.forEach(s => { sectorSpeed[s] = (sectorSpeed[s] || 0) + p.value; });
          break;
        }
        case 'sector_discount': {
          const secs = Array.isArray(p.sector) ? p.sector : [p.sector];
          secs.forEach(s => { sectorDiscount[s] = (sectorDiscount[s] || 0) + p.value; });
          break;
        }
      }
    }

    let globalUpgradeMult = 1;
    const globs = Tycoon.Data.GLOBAL_UPGRADES;
    for (let i = 0; i < globs.length; i++) {
      if (state.globalUpgrades[globs[i].id]) {
        globalUpgradeMult *= globs[i].mult;
      }
    }

    return {
      allIncomeBonus,
      allSpeedBonus,
      allDiscount: Math.min(0.45, allDiscount),
      managerDiscount: Math.min(0.45, managerDiscount),
      upgradeDiscount: Math.min(0.45, upgradeDiscount),
      starPowerBonus,
      milestoneBonus,
      offlineBonus,
      sectorIncome,
      sectorSpeed,
      sectorDiscount,
      globalUpgradeMult
    };
  }

  function getOfflineMultiplier(state) {
    const mods = getModifiers(state);
    return 1 + mods.offlineBonus;
  }

  function getBuildingCost(state, buildingId, mods) {
    const m = mods || getModifiers(state);
    const b = Tycoon.Data.BUILDINGS_BY_ID[buildingId];
    const level = state.buildings[buildingId].level;

    let discount = m.allDiscount + (m.sectorDiscount[b.sectorId] || 0);
    const mgr = Tycoon.Data.MANAGERS_BY_BUILDING[buildingId];
    if (mgr && state.managers[buildingId] > 0 && mgr.perk.type === 'building_discount') {
      discount += mgr.perk.value;
    }
    discount = Math.min(0.55, discount);

    const raw = b.baseCost * Math.pow(b.growthRate, level);
    return Math.max(1, raw * (1 - discount));
  }

  function getBuildingCycleTime(state, buildingId, mods) {
    const m = mods || getModifiers(state);
    const b = Tycoon.Data.BUILDINGS_BY_ID[buildingId];
    const level = state.buildings[buildingId].level;

    let speedMult = 1 + m.allSpeedBonus + (m.sectorSpeed[b.sectorId] || 0);
    const mgr = Tycoon.Data.MANAGERS_BY_BUILDING[buildingId];
    if (mgr && state.managers[buildingId] > 0 && mgr.perk.type === 'building_speed') {
      speedMult += mgr.perk.value;
    }

    // Small speed boost at milestones 25 and 50
    if (level >= 25) speedMult *= 1.35;
    if (level >= 50) speedMult *= 1.35;

    return Math.max(0.12, b.baseTime / speedMult);
  }

  function getBuildingPayout(state, buildingId, mods, now) {
    const m = mods || getModifiers(state);
    const b = Tycoon.Data.BUILDINGS_BY_ID[buildingId];
    const level = state.buildings[buildingId].level;
    if (level <= 0) return 0;

    // 1. Base * Level
    let payout = b.baseIncome * level;

    // 2. Infinite milestones (x2 per milestone, amplified by Marco's perk)
    const msCount = getMilestoneCount(level);
    if (msCount > 0) {
      const perMilestone = 2 * (1 + m.milestoneBonus);
      payout *= Math.pow(perMilestone, msCount);
    }

    // 3. Building upgrades (3 tiers: x3, x4, x6)
    const upTier = state.buildingUpgrades[buildingId] || 0;
    for (let t = 0; t < upTier; t++) {
      payout *= b.upgrades[t].mult;
    }

    // 4. Manager star multiplier (+35% per star above 1★, boosted by GS. Arthur)
    const stars = state.managers[buildingId] || 0;
    if (stars > 1) {
      const perStar = 0.35 * (1 + m.starPowerBonus);
      payout *= (1 + (stars - 1) * perStar);
    }

    // 5. Sector & Empire multipliers
    const sectorMult = (1 + (m.sectorIncome[b.sectorId] || 0)) * getSynergyMultiplierForSector(state, b.sectorId);
    const empireMult = (1 + m.allIncomeBonus) * m.globalUpgradeMult;
    const prestigeMult = getPrestigeMultiplier(state.prestigeTier);
    const skillMult = getActiveSkillMultiplier(state, now);

    return payout * sectorMult * empireMult * prestigeMult * skillMult;
  }

  function getAutoIncomePerSecond(state, now) {
    const mods = getModifiers(state);
    let total = 0;
    const list = Tycoon.Data.BUILDINGS;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const st = state.buildings[b.id];
      if (st.level <= 0) continue;
      // Count managed buildings + currently active cycling buildings for accurate live $/s
      const isAuto = state.managers[b.id] > 0;
      if (isAuto || st.running) {
        const payout = getBuildingPayout(state, b.id, mods, now);
        const time = getBuildingCycleTime(state, b.id, mods);
        total += payout / time;
      }
    }
    return total;
  }

  function getManagerNextCost(state, buildingId, mods) {
    const m = mods || getModifiers(state);
    const mgr = Tycoon.Data.MANAGERS_BY_BUILDING[buildingId];
    const stars = state.managers[buildingId] || 0;
    if (stars >= mgr.maxStars) return Infinity;
    const raw = stars === 0
      ? mgr.hireCost
      : mgr.hireCost * Math.pow(3.6, stars);
    return Math.max(1, raw * (1 - m.managerDiscount));
  }

  function getBuildingUpgradeCost(state, buildingId, mods) {
    const m = mods || getModifiers(state);
    const b = Tycoon.Data.BUILDINGS_BY_ID[buildingId];
    const tier = state.buildingUpgrades[buildingId] || 0;
    if (tier >= b.upgrades.length) return Infinity;
    return Math.max(1, b.upgrades[tier].cost * (1 - m.upgradeDiscount));
  }

  function getGlobalUpgradeCost(state, upgradeObj, mods) {
    const m = mods || getModifiers(state);
    return Math.max(1, upgradeObj.cost * (1 - m.upgradeDiscount));
  }

  function buyBuildingLevel(state, buildingId) {
    const cost = getBuildingCost(state, buildingId);
    if (state.cash < cost) return false;
    state.cash -= cost;
    const bs = state.buildings[buildingId];
    bs.level += 1;
    if (!bs.running) bs.running = true;
    return true;
  }

  function buyManagerStar(state, buildingId) {
    const mgr = Tycoon.Data.MANAGERS_BY_BUILDING[buildingId];
    const stars = state.managers[buildingId] || 0;
    if (stars >= mgr.maxStars) return false;
    const cost = getManagerNextCost(state, buildingId);
    if (state.cash < cost) return false;
    state.cash -= cost;
    state.managers[buildingId] = stars + 1;
    if (state.buildings[buildingId].level > 0) {
      state.buildings[buildingId].running = true;
    }
    return true;
  }

  function buyBuildingUpgrade(state, buildingId) {
    const b = Tycoon.Data.BUILDINGS_BY_ID[buildingId];
    const tier = state.buildingUpgrades[buildingId] || 0;
    if (tier >= b.upgrades.length) return false;
    const cost = getBuildingUpgradeCost(state, buildingId);
    if (state.cash < cost) return false;
    state.cash -= cost;
    state.buildingUpgrades[buildingId] = tier + 1;
    return true;
  }

  function buyGlobalUpgrade(state, upgradeId) {
    if (state.globalUpgrades[upgradeId]) return false;
    const up = Tycoon.Data.GLOBAL_UPGRADES.find(g => g.id === upgradeId);
    if (!up) return false;
    const cost = getGlobalUpgradeCost(state, up);
    if (state.cash < cost) return false;
    state.cash -= cost;
    state.globalUpgrades[upgradeId] = true;
    return true;
  }

  function triggerManagerSkill(state, buildingId) {
    const mgr = Tycoon.Data.MANAGERS_BY_BUILDING[buildingId];
    if (!mgr || mgr.perk.type !== 'active_skill') return false;
    if ((state.managers[buildingId] || 0) <= 0) return false;
    const now = Date.now();
    const sk = state.activeSkills[mgr.id];
    if (sk && sk.cooldownUntil > now) return false;
    state.activeSkills[mgr.id] = {
      activeUntil: now + mgr.perk.duration * 1000,
      cooldownUntil: now + mgr.perk.cooldown * 1000
    };
    return true;
  }

  function performPrestige(state) {
    if (!canPrestige(state)) return false;
    const nextTier = state.prestigeTier + 1;
    const fresh = Tycoon.State.createFreshState();
    fresh.prestigeTier = nextTier;
    fresh.lifetimeCash = state.lifetimeCash;
    fresh.activeSector = 'bds';

    // Copy fresh properties into existing state object cleanly
    Object.keys(fresh).forEach(k => { state[k] = fresh[k]; });
    return true;
  }

  function getAffordableSectorMap(state) {
    const mods = getModifiers(state);
    const map = {};
    Tycoon.Data.SECTORS.forEach(s => { map[s.id] = false; });
    const list = Tycoon.Data.BUILDINGS;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (map[b.sectorId]) continue;
      const cost = getBuildingCost(state, b.id, mods);
      if (state.cash >= cost) {
        map[b.sectorId] = true;
      }
    }
    return map;
  }

  function hasAffordableManager(state) {
    const mods = getModifiers(state);
    const list = Tycoon.Data.MANAGERS;
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (state.buildings[m.buildingId].level <= 0) continue;
      if (state.managers[m.buildingId] >= m.maxStars) continue;
      if (state.cash >= getManagerNextCost(state, m.buildingId, mods)) return true;
    }
    return false;
  }

  function hasAffordableUpgrade(state) {
    const mods = getModifiers(state);
    const bList = Tycoon.Data.BUILDINGS;
    for (let i = 0; i < bList.length; i++) {
      const b = bList[i];
      if (state.buildings[b.id].level <= 0) continue;
      if (state.buildingUpgrades[b.id] >= b.upgrades.length) continue;
      if (state.cash >= getBuildingUpgradeCost(state, b.id, mods)) return true;
    }
    const gList = Tycoon.Data.GLOBAL_UPGRADES;
    for (let i = 0; i < gList.length; i++) {
      if (state.globalUpgrades[gList[i].id]) continue;
      if (state.cash >= getGlobalUpgradeCost(state, gList[i], mods)) return true;
    }
    return false;
  }

  Tycoon.Economy = {
    PRESTIGE_MULT_BASE,
    getMilestoneCount,
    getNextMilestone,
    getTotalLevel,
    getNextPrestigeTarget,
    canPrestige,
    getPrestigeMultiplier,
    getActiveSkillMultiplier,
    getSynergyMultiplierForSector,
    getModifiers,
    getOfflineMultiplier,
    getBuildingCost,
    getBuildingCycleTime,
    getBuildingPayout,
    getAutoIncomePerSecond,
    getManagerNextCost,
    getBuildingUpgradeCost,
    getGlobalUpgradeCost,
    buyBuildingLevel,
    buyManagerStar,
    buyBuildingUpgrade,
    buyGlobalUpgrade,
    triggerManagerSkill,
    performPrestige,
    getAffordableSectorMap,
    hasAffordableManager,
    hasAffordableUpgrade
  };
})(window);
