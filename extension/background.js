/* keyboardfix — background service worker
 * Alt+J ko browser-level command ke roop me register karta hai, taaki aapka
 * hotkey Chrome shortcuts se clash na kare. Focus content script handle karta
 * hai; yahan hum sirf active tab ko signal bhejte hain.
 */

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== "focus-search") return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return;
    await chrome.tabs.sendMessage(tab.id, { type: "kf-focus-search" }).catch(() => {});
  } catch {}
});

// Install par defaults set karo (pehli baar)
chrome.runtime.onInstalled.addListener(async () => {
  const DEFAULTS = {
    enabled: true,
    refocus: true,
    restoreValue: true,
    flash: true,
    altJ: true,
    altJTarget: "auto"
  };
  const cur = await chrome.storage.sync.get(DEFAULTS);
  await chrome.storage.sync.set({ ...DEFAULTS, ...cur });
});
