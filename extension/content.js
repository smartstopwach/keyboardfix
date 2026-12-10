/* keyboardfix — content script
 *
 * 1) Alt akela dabane par "..." / menu-bar focus problem:
 *    - window par capture-phase keyup listener, jo Alt ke chord-less tap ko
 *      pakadta hai aur focus wapas us element par laata hai jahan tha.
 *    - Blue border wala flash batata hai ki fix laga.
 *
 * 2) Alt+J custom mapping:
 *    - Chrome me Alt+J kabhi search bar mein 'j' type kar deta hai / focus
 *      hila deta hai. Yahan hum khud pakadte hain aur aapke chune hue target
 *      (search bar, URL bar, ya page ka pehla input) par focus le jaate hain.
 */

(() => {
  if (window.__keyboardfixLoaded) return;
  window.__keyboardfixLoaded = true;

  const DEFAULTS = {
    enabled: true,
    refocus: true,
    restoreValue: true,
    flash: true,
    altJ: true,
    altJTarget: "auto" // "auto" | "search" | "page" | "firstInput"
  };

  const cfg = { ...DEFAULTS };
  let lastFocused = null;
  let lastValue = "";
  let lastSelection = null;
  let chord = null; // { alt:bool, other:bool }

  // ---------- helpers ----------
  const isTextField = (el) => {
    if (!el || el.nodeType !== 1) return false;
    const t = el.tagName;
    if (t === "TEXTAREA" || t === "SELECT") return true;
    if (t === "INPUT") {
      const type = (el.type || "text").toLowerCase();
      return !["checkbox", "radio", "button", "submit", "file", "range", "color", "image", "hidden"].includes(type);
    }
    return el.isContentEditable === true;
  };

  const flash = (el) => {
    if (!cfg.flash || !el || !el.style) return;
    const prev = el.style.outline;
    const prevOff = el.style.outlineOffset;
    el.style.outline = "2px solid #4f8cff";
    el.style.outlineOffset = "2px";
    setTimeout(() => {
      el.style.outline = prev;
      el.style.outlineOffset = prevOff;
    }, 450);
  };

  // Browser UI (address bar / default search box) ka focus page se dikhta hai:
  // document.hasFocus() false aur koi element active nahi.
  const focusInBrowserUI = () => !document.hasFocus() && !document.activeElement;

  // Site ka "search" input dhoondo — common selectors, phir heuristics.
  function findSearchInput() {
    const selectors = [
      'input[type="search"]',
      '[role="searchbox"]',
      '[role="search"] input',
      'input[name="q"]',
      'input[name="query"]',
      'input[name="search"]',
      'input[name="s"]',
      'input[id*="search" i]',
      'input[class*="search" i]',
      'textarea[placeholder*="search" i]',
      'input[placeholder*="search" i]',
      'input[placeholder*="khoj" i]'
    ];
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        if (isTextField(el) && isVisible(el) && !el.disabled && !el.readOnly) return el;
      }
    }
    return null;
  }

  function firstVisibleInput() {
    for (const el of document.querySelectorAll("input, textarea, [contenteditable=''], [contenteditable='true']")) {
      if (isTextField(el) && isVisible(el) && !el.disabled && !el.readOnly) return el;
    }
    return null;
  }

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const st = getComputedStyle(el);
    return st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0.05;
  }

  function focusAndGo(el) {
    if (!el) return false;
    el.focus({ preventScroll: false });
    if (el.setSelectionRange) {
      try {
        const len = (el.value || "").length;
        el.setSelectionRange(len, len);
      } catch { /* some inputs don't support it */ }
    }
    if (cfg.flash) flash(el);
    return true;
  }

  // ---------- Alt solo guard ----------
  window.addEventListener("keydown", (e) => {
    if (e.key === "Alt") {
      if (!chord) chord = { alt: true, other: false };
      else chord.alt = true;
      return;
    }
    // koi bhi non-modifier key -> ye chord hai, solo tap nahi
    if (chord && !["Shift", "Control", "Meta"].includes(e.key)) {
      chord.other = true;
    }
    // Alt+J (custom mapping) — capture phase, kisi site ke handler se pehle
    if (cfg.enabled && cfg.altJ && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey &&
        (e.code === "KeyJ" || e.key.toLowerCase() === "j")) {
      const target =
        cfg.altJTarget === "search" ? (findSearchInput() || firstVisibleInput()) :
        cfg.altJTarget === "page"   ? (lastFocused || firstVisibleInput()) :
        cfg.altJTarget === "firstInput" ? firstVisibleInput() :
        (findSearchInput() || lastFocused || firstVisibleInput());
      if (target) {
        e.preventDefault();
        e.stopPropagation();
        focusAndGo(target);
      }
    }
  }, true);

  window.addEventListener("keyup", (e) => {
    if (e.key !== "Alt") return;
    const wasSolo = chord ? !chord.other : !e.ctrlKey && !e.shiftKey && !e.metaKey;
    chord = null;
    if (!cfg.enabled || !cfg.refocus || !wasSolo) return;

    // Native browser UI focus (address bar) -> wapas page ke last input par
    if (focusInBrowserUI() && lastFocused && document.contains(lastFocused)) {
      focusAndGo(lastFocused);
      return;
    }

    // Site ne focus chheena -> wapas laao
    const active = document.activeElement;
    if (lastFocused && document.contains(lastFocused) && active !== lastFocused && isTextField(lastFocused)) {
      if (!active || active === document.body || active.tagName === "HTML") {
        focusAndGo(lastFocused);
      }
    }
  }, true);

  // Alt ke saath jo input se bahar chala gaya, wo yaad rakho
  document.addEventListener("focusin", (e) => {
    const el = e.target;
    if (!isTextField(el)) return;
    // value/selection snapshot — kuch sites Alt par value/selection gira deti hain
    lastFocused = el;
    if (cfg.restoreValue) {
      lastValue = el.value;
      try {
        lastSelection = el.selectionStart != null ? [el.selectionStart, el.selectionEnd] : null;
      } catch { lastSelection = null; }
    }
  }, true);

  document.addEventListener("focusout", () => {
    // focusout ke turant baad restore nahi karte — keyup handler dekhta hai
  }, true);

  // Alt par kuch sites value wipe karti hain — focus wapas aane par bacha lo
  function restoreIfWiped(el) {
    if (!cfg.restoreValue || !lastValue) return;
    if (!el || el.value !== "" ) return;
    if (lastValue === "") return;
    el.value = lastValue;
    if (lastSelection) {
      try { el.setSelectionRange(lastSelection[0], lastSelection[1]); } catch {}
    }
  }

  document.addEventListener("focusin", (e) => {
    const el = e.target;
    if (el === lastFocused) restoreIfWiped(el);
  }, true);

  // ---------- background command (Alt+J via chrome.commands) ----------
  try {
    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg || msg.type !== "kf-focus-search") return;
      const target = findSearchInput() || lastFocused || firstVisibleInput();
      focusAndGo(target);
    });
  } catch { /* extension reloaded */ }

  // ---------- config sync ----------
  const load = () => {
    try {
      chrome.storage.sync.get(DEFAULTS, (v) => Object.assign(cfg, v || {}));
    } catch { /* extension reloaded */ }
  };
  load();
  try {
    chrome.storage.onChanged.addListener((changes) => {
      for (const [k, v] of Object.entries(changes)) {
        if (k in cfg) cfg[k] = v.newValue;
      }
    });
  } catch {}
})();
