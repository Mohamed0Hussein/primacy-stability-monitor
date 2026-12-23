; Tauri NSIS installer hooks.
;
; Removes the old Electron build (v1.x, installed by electron-builder) so a PC
; moving to the Tauri build isn't left with two copies and two shortcuts.
; electron-builder registers its uninstaller under a GUID derived from the
; appId "com.primacy.stabilitymonitor"; it keeps user data, so nothing the
; user saved is deleted.

!define OLD_ELECTRON_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\{f6e9ca73-078e-5b49-950d-e919225f58b1}"

!macro RemoveOldElectron ROOT
  ReadRegStr $R0 ${ROOT} "${OLD_ELECTRON_KEY}" "UninstallString"
  ReadRegStr $R1 ${ROOT} "${OLD_ELECTRON_KEY}" "InstallLocation"
  ${If} $R0 != ""
  ${AndIf} $R1 != ""
    DetailPrint "Removing the previous (Electron) version from $R1"
    ; _?= makes the uninstaller run in place so ExecWait really waits for it.
    ExecWait '$R0 /S _?=$R1'
    Delete "$R1\Uninstall Primacy Stability Monitor.exe"
    RMDir "$R1"
  ${EndIf}
!macroend

!macro NSIS_HOOK_PREINSTALL
  !insertmacro RemoveOldElectron HKCU
  !insertmacro RemoveOldElectron HKLM
!macroend
