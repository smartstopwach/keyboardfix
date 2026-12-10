# keyboardfix — "sirf Alt" se browser ka 3-dot menu band karo

## Problem
Browser (Chrome / Edge / Firefox) me **akela Alt** dabane par `...` (3-dot) menu / menu bar focus le leta hai.
Fir typing slow ho jaati hai, search bar se focus chala jaata hai, wapas click karna padta hai.

Ye aapki Alt+J mapping ka fault nahi hai — Windows/Chrome ka built-in Alt behaviour hai, aur isme koi
native "off" switch nahi hai. Isliye ek chhota AutoHotkey wrapper chahiye jo:

- **sirf Alt** → kuch na kare (menu band)
- **Alt + koi bhi key** → normal chale (Alt+Tab, Alt+F4, Alt+F-keys, Alt+J, Alt+D…)
- **Ctrl / Shift / Win shortcuts** → bilkul untouched

## Install (Windows 11)
1. AutoHotkey **v2** install karo: <https://www.autohotkey.com> (default v2).
2. `keyboardfix.ahk` double-click karo → tray me icon aa jayega, bas.
3. Chrome me test karo: sirf Alt dabao → menu focus nahi hoga, typing chalti rahegi.
4. Alt+Tab, Alt+F4, Alt+J check karo → sab kaam karenge.

Startup pe auto chalane ke liye: `Win+R` → `shell:startup` → `keyboardfix.ahk` ka shortcut wahin paste karo.

## Settings (file ke top pe)
| Setting | Kya karta hai |
|---|---|
| `Mode := "esc"` | Safe mode (default). Alt jaane deta hai, phir Esc bhej ke menu band karta hai. |
| `Mode := "strict"` | Alt ka release browser tak hi nahi jaata. Agar `esc` se menu fir bhi khule to ye use karo. |
| `OnlyInBrowsers := true` | Sirf listed browsers me lagu. `false` = poore Windows me (Notepad ka menu bhi). |
| `Browsers` map | Apna browser add karo (Task Manager → Details me exe naam, e.g. `brave.exe`). |
| `Enabled := false` | Script chalu par block off. |

Tray icon pe right-click → ON/OFF, mode switch, scope switch, Exit.

## Agar fir bhi dikkat ho
- **Menu khulta hai 1 second ke liye** → `Mode := "strict"` karo.
- **Alt+Tab / Alt+F4 slow ya block** → `OnlyInBrowsers` sach me `true` hai na, check karo; aur `SendMode "Input"` ko `"Event"` karke dekho.
- **Browser list me naam nahi mil raha** → Task Manager → apne browser pe right-click → Properties → `.exe` naam `Browsers` map me add karo.
- **Better alternative (100% clean)** → Windows Settings → Accessibility → Keyboard → "Underline access keys" **off** karo. Isse akela Alt menu hi nahi kholega, aur koi script bhi nahi chahiye. Ye try pehle: <ms-settings:easeofaccess-keyboard>

## Vs code / editors me bhi?
`OnlyInBrowsers := false` karo — Notepad, VS Code, Explorer sab me akela Alt menu band ho jayega.

## Note
Antivirus / company policy kuch AutoHotkey scripts block karti hai. Us case me sirf
"Underline access keys off" wala Windows setting wala rasta use karo — wo bilkul safe hai.
