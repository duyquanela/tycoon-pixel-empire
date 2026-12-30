/* js/core/storage.js — Safe localStorage persistence & offline income calculation */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const STORAGE_KEY = 'tycoon_pixel_empire_v2_save';
  const MAX_OFFLINE_SECONDS = 8 * 3600; // Cap offline earnings at 8 hours

  function load() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { state: Tycoon.State.createFreshState(), offlineEarned: 0, offlineSeconds: 0 };
      const parsed = JSON.parse(raw);
      const state = Tycoon.State.sanitizeState(parsed);

      const now = Date.now();
      const elapsedSec = Math.max(0, Math.min(MAX_OFFLINE_SECONDS, (now - state.lastSaveTime) / 1000));
      let offlineEarned = 0;

      if (elapsedSec >= 10 && Tycoon.Economy) {
        const autoRate = Tycoon.Economy.getAutoIncomePerSecond(state);
        const offlineBonus = Tycoon.Economy.getOfflineMultiplier(state);
        offlineEarned = autoRate * elapsedSec * 0.5 * offlineBonus;
        if (Number.isFinite(offlineEarned) && offlineEarned > 0) {
          state.cash += offlineEarned;
          state.lifetimeCash += offlineEarned;
        } else {
          offlineEarned = 0;
        }
      }

      state.lastSaveTime = now;
      return { state, offlineEarned, offlineSeconds: elapsedSec };
    } catch (e) {
      return { state: Tycoon.State.createFreshState(), offlineEarned: 0, offlineSeconds: 0 };
    }
  }

  function save(state) {
    try {
      state.lastSaveTime = Date.now();
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clear() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore storage restrictions
    }
  }

  Tycoon.Storage = {
    STORAGE_KEY,
    load,
    save,
    clear
  };
})(window);
