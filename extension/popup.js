const DEFAULTS = {
  enabled: true,
  refocus: true,
  restoreValue: true,
  flash: true,
  altJ: true,
  altJTarget: "auto"
};

const FIELDS = ["enabled", "refocus", "restoreValue", "flash", "altJ", "altJTarget"];

async function init() {
  const cfg = await chrome.storage.sync.get(DEFAULTS);
  for (const k of FIELDS) {
    const el = document.getElementById(k);
    if (!el) continue;
    if (el.type === "checkbox") el.checked = Boolean(cfg[k]);
    else el.value = cfg[k];
  }

  for (const k of FIELDS) {
    const el = document.getElementById(k);
    if (!el) continue;
    el.addEventListener("change", () => {
      const val = el.type === "checkbox" ? el.checked : el.value;
      chrome.storage.sync.set({ [k]: val });
    });
  }
}

init();
