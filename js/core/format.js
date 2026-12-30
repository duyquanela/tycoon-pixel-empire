/* js/core/format.js — Infinite number & timer formatting */
(function (global) {
  'use strict';
  const Tycoon = (global.Tycoon = global.Tycoon || {});

  const SUFFIXES = [
    '', 'K', 'M', 'B', 'T',
    'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
    'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'
  ];

  function formatNumber(value) {
    if (!Number.isFinite(value)) return '∞';
    if (value < 0) return '-' + formatNumber(-value);
    if (value < 1000) {
      if (value === 0) return '0';
      if (value < 10) return value.toFixed(2).replace(/\.00$/, '');
      if (value < 100) return value.toFixed(1).replace(/\.0$/, '');
      return Math.floor(value).toString();
    }

    const tier = Math.floor(Math.log10(value) / 3);
    if (tier < SUFFIXES.length) {
      const scaled = value / Math.pow(10, tier * 3);
      const decimals = scaled >= 100 ? 1 : scaled >= 10 ? 2 : 2;
      const str = scaled.toFixed(decimals).replace(/\.?0+$/, '');
      return str + SUFFIXES[tier];
    }

    // Unlimited scientific notation beyond Vg (1e66+)
    const exp = Math.floor(Math.log10(value));
    const mantissa = value / Math.pow(10, exp);
    return mantissa.toFixed(2) + 'e' + exp;
  }

  function formatMoney(value) {
    return '$' + formatNumber(value);
  }

  function formatRate(value) {
    if (!Number.isFinite(value) || value <= 0) return '+$0/s';
    return '+$' + formatNumber(value) + '/s';
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
    if (seconds < 60) {
      return seconds.toFixed(1) + 's';
    }
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    if (mins < 60) {
      return mins + 'p ' + String(secs).padStart(2, '0') + 's';
    }
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return hrs + 'g ' + String(remMins).padStart(2, '0') + 'p';
  }

  Tycoon.Format = {
    formatNumber,
    formatMoney,
    formatRate,
    formatTime
  };
})(window);
