# keyboardfix — "sirf Alt" se browser ka 3-dot menu band karo

Browser (Chrome / Edge / Brave / Firefox) me **akela Alt** dabane par `...` (3-dot) / menu bar
focus le leta hai. Fir typing slow ho jaati hai, search bar se focus chala jaata hai, wapas click
karna padta hai. Ye Alt+J mapping ka fault nahi — Windows + Chromium ka built-in Alt behaviour hai.

Is repo me **do** solutions hain:

| # | Kya | Kab use karein |
|---|-----|----------------|
| 1 | `extension/` — Chrome/Edge extension (MV3) | Browser me hi problem hai. Sabse simple, install karke bas. |
| 2 | `keyboardfix.ahk` — AutoHotkey v2 script | Poore Windows me (VS Code, Notepad, Explorer) ek saath chahiye. |

---

## 1) Extension (recommended)

### Install
1. Chrome / Edge me `chrome://extensions` kholo → **Developer mode** ON.
2. **Load unpacked** → is repo ka `extension/` folder select karo.
3. Toolbar me icon dikhega. Kisi bhi site par sirf **Alt** dabao → focus wapas input par
   aa jayega (blue outline flash dikhega).
4. **Alt+J** ab page ke search bar / input par le jaayega (aapki mapping bani rahegi).

### Kya karta hai
- **Solo Alt guard** — Alt ka koi chord nahi tha (sirf tap) → focus us input par wapas, jahan tha.
- **Value restore** — kuch sites Alt par input ka text gira deti hain → wapas likh deta hai.
- **Alt+J mapping** — `auto` / `search` / `page` / `firstInput` target chun sakte ho.
- **Blue flash** — pata chale ki fix laga.
- Popup se har cheez ON/OFF. Settings `chrome.storage.sync` me, device ke across sync.

### Alt+J clash ho to
Chrome ki apni shortcut list khaali kar do ya badal do:
`chrome://extensions/shortcuts` → **keyboardfix** → *focus-search* → `Alt+J`.

### Note
- Ye extension **kuch bhi collect / upload nahi karta**. `storage` + `activeTab` bas.
- `about:` / `chrome://` pages par Chrome kisi bhi extension ko inject nahi karta — wahan sirf
  AHK script ya Windows setting se fix hoga.
- Firefox port chahiye to batao — `manifest.json` me `browser_specific_settings` add karna padega.

---

## 2) AutoHotkey script (poore Windows ke liye)

1. [AutoHotkey **v2**](https://www.autohotkey.com) install karo.
2. `keyboardfix.ahk` double-click → tray me icon.
3. Auto-start ke liye `Win+R` → `shell:startup` → script ka shortcut wahin daalo.

- sirf **Alt** → kuch nahi (menu band)
- **Alt + koi bhi key** → normal (Alt+Tab, Alt+F4, Alt+F-keys, Alt+J…)
- Ctrl / Shift / Win shortcuts → untouched

| Setting | Kya karta hai |
|---|---|
| `Mode := "esc"` | Safe (default). Alt jaane deta hai, phir Esc se menu band karta hai. |
| `Mode := "strict"` | Alt ka release browser tak hi nahi jaata. Menu fir bhi jhalak jaye to ye karo. |
| `OnlyInBrowsers := true` | Sirf browsers me lagu. `false` = poore Windows me. |
| `Browsers` map | Apna browser exe add karo (Task Manager → Details). |

---

## 3) Sabse aasan (script/extension ke bina)

`ms-settings:easeofaccess-keyboard` → **Underline access keys** OFF.

Isse akela Alt Chrome me menu hi nahi kholega. Kuch machines par ye akela hi kaafi hota hai —
pehle ye try kar lo, fir extension.

---

## Structure

```
extension/
  manifest.json    MV3 manifest (commands: Alt+J)
  background.js    service worker — Alt+J command -> active tab
  content.js       solo-Alt guard + focus restore + Alt+J mapping
  popup.html/js    settings UI
keyboardfix.ahk    AHK v2 system-wide version
README.md
```
