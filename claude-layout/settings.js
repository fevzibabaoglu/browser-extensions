(function (root) {
  const Settings = {
    PERCENT_KEY: 'percent',
    MIN_PERCENT: 20,
    MAX_PERCENT: 100,
    DEFAULT_PERCENT: 60,

    // Returns an integer percent between MIN_PERCENT and MAX_PERCENT, or
    // DEFAULT_PERCENT when the value is missing or not a number
    clampPercent(value) {
      const parsed = value === '' || value === null ? NaN : Number(value);
      if (!Number.isFinite(parsed)) return Settings.DEFAULT_PERCENT;
      return Math.min(Settings.MAX_PERCENT, Math.max(Settings.MIN_PERCENT, Math.round(parsed)));
    },

    TABLE_FIT_KEY: 'tableFit',

    // Table fit is on by default, only a stored false turns it off
    isTableFitOn(value) {
      return value !== false;
    },
  };

  root.Settings = Settings;
})(globalThis);
