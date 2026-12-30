/* js/engine/loop.js — Smooth 60 FPS fixed/delta idle simulation loop */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  function createLoop(state, callbacks) {
    let rafId = null;
    let lastTs = performance.now();
    let saveAccum = 0;
    let sparkCooldown = 0;

    function tick(ts) {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(0.25, Math.max(0, rawDt));
      const now = Date.now();

      const mods = Tycoon.Economy.getModifiers(state);
      const list = Tycoon.Data.BUILDINGS;
      let earnedThisFrame = 0;

      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const bs = state.buildings[b.id];
        if (bs.level <= 0) continue;

        const hasManager = state.managers[b.id] > 0;
        if (hasManager && !bs.running) {
          bs.running = true;
        }
        if (!bs.running) continue;

        const cycleTime = Tycoon.Economy.getBuildingCycleTime(state, b.id, mods);

        // Overdrive smooth stream when cycle < 0.25s and auto-managed
        if (hasManager && cycleTime < 0.25) {
          const payout = Tycoon.Economy.getBuildingPayout(state, b.id, mods, now);
          const gain = (payout / cycleTime) * dt;
          earnedThisFrame += gain;
          bs.progress = (bs.progress + dt * 2.5) % 1;
        } else {
          bs.progress += dt / cycleTime;
          if (bs.progress >= 1) {
            const cycles = hasManager ? Math.floor(bs.progress) : 1;
            const payout = Tycoon.Economy.getBuildingPayout(state, b.id, mods, now);
            earnedThisFrame += payout * cycles;

            if (hasManager) {
              bs.progress = bs.progress % 1;
            } else {
              bs.progress = 0;
              bs.running = false;
            }
          }
        }
      }

      if (earnedThisFrame > 0 && Number.isFinite(earnedThisFrame)) {
        state.cash += earnedThisFrame;
        state.lifetimeCash += earnedThisFrame;
        sparkCooldown -= dt;
        if (sparkCooldown <= 0 && callbacks && callbacks.onEarn) {
          callbacks.onEarn(earnedThisFrame);
          sparkCooldown = 0.45;
        }
      }

      saveAccum += dt;
      if (saveAccum >= 3) {
        saveAccum = 0;
        Tycoon.Storage.save(state);
      }

      if (callbacks && callbacks.onTick) {
        callbacks.onTick(dt, now);
      }

      rafId = global.requestAnimationFrame(tick);
    }

    return {
      start() {
        if (rafId !== null) return;
        lastTs = performance.now();
        rafId = global.requestAnimationFrame(tick);
      },
      stop() {
        if (rafId !== null) {
          global.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  Tycoon.Loop = { createLoop };
})(window);
