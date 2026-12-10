#Requires AutoHotkey v2.0
#SingleInstance Force
#UseHook True
SendMode "Input"

; ============================================================================
;  keyboardfix — "sirf Alt" dabane se browser ka menu focus na ho
;
;  Problem : Chrome / Edge / Firefox me akela Alt dabane par "..."/menu focus
;            le leta hai -> input se focus chala jata hai, typing slow ho jati
;            hai, wapas search bar pe click karna padta hai.
;  Fix     : Alt ko block nahi karte (warna Alt+Tab, Alt+F4, Alt+J, Alt+F-keys
;            sab mar jayenge). Sirf us case ko pakadte hain jab Alt akela
;            dabaya aur chhoda gaya ho — us waqt menu turant band ho jata hai.
;
;  Alt + koi bhi key  ->  bilkul normal chalta rahega.
;  Sirf Alt           ->  kuch nahi hoga (menu band).
; ============================================================================

; ------------------------------- CONFIG -------------------------------------
;  Mode:
;    "esc"    = safe mode (default). Alt jaane deta hai, phir Esc bhej ke
;               menu focus band kar deta hai. Sabse reliable.
;    "strict" = Alt ka release hi browser tak nahi jaata (isliye "..." focus
;               hi nahi hota). Agar "esc" se problem ho to ye try karo.
Mode := "esc"

;  Sirf browsers me lagu karein? (false = poore Windows me, e.g. Notepad me
;  bhi akela Alt menu kholta hai)
OnlyInBrowsers := true

;  Jahan akela Alt menu kholta hai — apne browser ka exe naam add kar sakte ho
;  (Task Manager > Details me naam dikhta hai)
Browsers := Map(
    "chrome.exe",   true,
    "msedge.exe",   true,
    "brave.exe",    true,
    "firefox.exe",  true,
    "vivaldi.exe",  true,
    "opera.exe",    true,
    "opera_gx.exe", true,
    "arc.exe",      true,
    "zen.exe",      true,
    "librewolf.exe", true)

Enabled := true
; ----------------------------------------------------------------------------

A_IconTip := "keyboardfix — solo Alt blocked"

; ------------------------------ Hotkeys -------------------------------------
#HotIf (Mode = "esc")
~LAlt up::EscFallback("LAlt")
~RAlt up::EscFallback("RAlt")
#HotIf (Mode = "strict")
LAlt up::StrictUp("LAlt")
RAlt up::StrictUp("RAlt")
#HotIf

; ------------------------------ Logic ---------------------------------------

; Kya abhi wala active window target list me hai (ya global mode on hai)?
ShouldAct() {
    global Enabled, OnlyInBrowsers, Browsers
    if !Enabled
        return false
    if !OnlyInBrowsers
        return true
    try exe := WinGetProcessName("A")
    catch
        return false
    return Browsers.Has(exe)
}

; esc mode: native Alt up guzar jata hai (Alt+combo safe), phir solo tap par
; Esc bhejte hain jo Chrome/Edge/Firefox ka menu focus band kar deta hai aur
; focus page/input par wapas aa jata hai.
EscFallback(which) {
    if !ShouldAct()
        return
    if (A_PriorKey != which)      ; beech me koi aur key -> combo tha, chhod do
        return
    Send "{Esc}"
}

; strict mode: Alt ka up event block ho jata hai, sirf native up suppress
; karke rakhte hain. Combo tha to up dobara bhej dete hain.
StrictUp(which) {
    if !ShouldAct() {
        Send "{Blind}{" which " up}"
        return
    }
    if (A_PriorKey = which)       ; solo Alt -> up event swallow
        return
    Send "{Blind}{" which " up}"
}

; ------------------------------ Tray menu -----------------------------------
BuildTray() {
    m := A_TrayMenu
    m.Delete()
    m.Add("Solo Alt block: ON/OFF", (*) => Toggle())
    m.Add()
    m.Add("Mode: esc", (*) => SetMode("esc"))
    m.Add("Mode: strict", (*) => SetMode("strict"))
    m.Add()
    m.Add("Sirf browsers / poora Windows", (*) => ToggleScope())
    m.Add()
    m.Add("Reload", (*) => Reload())
    m.Add("Exit", (*) => ExitApp())
    m.Default := "Solo Alt block: ON/OFF"
    UpdateTray()
}

UpdateTray() {
    global Enabled, OnlyInBrowsers
    A_TrayMenu.Rename("Solo Alt block: ON/OFF",
        Enabled ? "Solo Alt block: ON" : "Solo Alt block: OFF")
    A_TrayMenu.Rename("Sirf browsers / poora Windows",
        OnlyInBrowsers ? "Scope: browsers only" : "Scope: poora Windows")
}

Toggle() {
    global Enabled
    Enabled := !Enabled
    UpdateTray()
    TrayTip("keyboardfix", Enabled ? "Block ON" : "Block OFF")
}

ToggleScope() {
    global OnlyInBrowsers
    OnlyInBrowsers := !OnlyInBrowsers
    UpdateTray()
    TrayTip("keyboardfix", OnlyInBrowsers ? "Scope: browsers only" : "Scope: poora Windows")
}

SetMode(m) {
    global Mode
    Mode := m
    TrayTip("keyboardfix", "Mode: " m " (reload)")
    Reload()
}

BuildTray()
TrayTip("keyboardfix", "Chal raha hai — akela Alt ab menu focus nahi karega")
