// Writes the saved settings onto <html> for the extension's CSS to read
// Writes the browser window's width inside iframes
(() => {
  const { PERCENT_KEY, TABLE_FIT_KEY } = Settings;
  const MESSAGE_KEY = '__claudeLayout';
  const TABLE_FIT_ATTRIBUTE = 'data-cl-table-fit';
  const html = document.documentElement;
  const isTopFrame = window === window.top;
  const state = { percent: null, tableFit: null, windowWidth: null };

  // Write only when the value differs
  const setCssVariable = (name, value) => {
    if (html.style.getPropertyValue(name) !== value) {
      html.style.setProperty(name, value);
    }
  };
  const setHtmlAttribute = (name, value) => {
    if (value === null) {
      if (html.hasAttribute(name)) html.removeAttribute(name);
    }
    else if (html.getAttribute(name) !== value) {
      html.setAttribute(name, value);
    }
  };
  const applyState = () => {
    if (state.percent !== null) {
      setCssVariable('--cl-percent', String(state.percent));
    }
    if (state.tableFit !== null) {
      setHtmlAttribute(TABLE_FIT_ATTRIBUTE, state.tableFit ? null : 'off');
    }
    if (state.windowWidth !== null && !isTopFrame) {
      setCssVariable('--cl-window-width', state.windowWidth + 'px');
    }
  };

  // The page can rewrite the style of <html> or remove our attribute
  // Put it back whenever that happens
  new MutationObserver(applyState).observe(html, {
    attributes: true,
    attributeFilter: ['style', TABLE_FIT_ATTRIBUTE],
  });

  // Changes from the popup apply directly
  // The CSS defaults apply until storage answers
  chrome.storage.local.get([PERCENT_KEY, TABLE_FIT_KEY]).then(items => {
    state.percent = Settings.clampPercent(items[PERCENT_KEY]);
    state.tableFit = Settings.isTableFitOn(items[TABLE_FIT_KEY]);
    applyState();
  }, () => {});
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (PERCENT_KEY in changes) {
      state.percent = Settings.clampPercent(changes[PERCENT_KEY].newValue);
    }
    if (TABLE_FIT_KEY in changes) {
      state.tableFit = Settings.isTableFitOn(changes[TABLE_FIT_KEY].newValue);
    }
    applyState();
  });

  // CSS inside an iframe sees only the iframe's width and window.outerWidth is wrong under page zoom or with a browser sidebar
  // The top frame measures window.innerWidth, the width CSS vw is based on, and every frame passes it on to its own iframes
  const sendMessage = (target, message) => {
    try {
      target.postMessage({ [MESSAGE_KEY]: message }, '*');
    }
    catch (e) {}
  };
  const setWindowWidth = width => {
    state.windowWidth = width;
    applyState();
    for (const iframe of document.querySelectorAll('iframe')) {
      if (iframe.contentWindow) sendMessage(iframe.contentWindow, { windowWidth: width });
    }
  };

  // Take the width only from the parent frame. Answer any frame that asks.
  window.addEventListener('message', event => {
    const message = event.data && event.data[MESSAGE_KEY];
    if (!message) return;

    const isFromParent = !isTopFrame && event.source === window.parent;
    if (isFromParent && typeof message.windowWidth === 'number') {
      setWindowWidth(message.windowWidth);
    }
    else if (message.wantsWindowWidth && state.windowWidth !== null && event.source) {
      sendMessage(event.source, { windowWidth: state.windowWidth });
    }
  });
  if (isTopFrame) {
    const measureWindow = () => setWindowWidth(window.innerWidth);
    measureWindow();
    window.addEventListener('resize', measureWindow);
  }
  else {
    // Ask on load, in case the parent sent the width before this iframe was ready
    sendMessage(window.parent, { wantsWindowWidth: true });
  }
})();
