const percentSlider = document.getElementById('percent');
const percentLabel = document.getElementById('percent-value');
const tableFitCheckbox = document.getElementById('table-fit');

const showPercent = value => {
  percentSlider.value = value;
  percentLabel.textContent = value + '%';
};

chrome.storage.local.get([Settings.PERCENT_KEY, Settings.TABLE_FIT_KEY]).then(items => {
  showPercent(Settings.clampPercent(items[Settings.PERCENT_KEY]));
  tableFitCheckbox.checked = Settings.isTableFitOn(items[Settings.TABLE_FIT_KEY]);
});

// Save on every move, not only on release
// Open tabs resize during the drag
percentSlider.addEventListener('input', () => {
  const value = Settings.clampPercent(percentSlider.value);
  percentLabel.textContent = value + '%';
  chrome.storage.local.set({ [Settings.PERCENT_KEY]: value });
});

tableFitCheckbox.addEventListener('change', () => {
  chrome.storage.local.set({ [Settings.TABLE_FIT_KEY]: tableFitCheckbox.checked });
});
