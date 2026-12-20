; Personalización del instalador NSIS de electron-builder (ver electron-builder.yml).

; Mismos identificadores de idioma (LCID) que usa electron-builder: es_ES = 3082, en_US = 1033
!macro customHeader
  LangString desktopShortcut 3082 "Crear un acceso directo en el escritorio"
  LangString desktopShortcut 1033 "Create a desktop shortcut"
!macroend

; Última página del asistente: el usuario decide si abrir la app y si crear el
; acceso directo del escritorio (createDesktopShortcut: false en la configuración).
!macro customFinishPage
  Function StartApp
    ${if} ${isUpdated}
      StrCpy $1 "--updated"
    ${else}
      StrCpy $1 ""
    ${endif}
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" "$1"
  FunctionEnd

  Function CreateDesktopLink
    CreateShortCut "$DESKTOP\${SHORTCUT_NAME}.lnk" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
    WinShell::SetLnkAUMI "$DESKTOP\${SHORTCUT_NAME}.lnk" "${APP_ID}"
  FunctionEnd

  !define MUI_FINISHPAGE_RUN
  !define MUI_FINISHPAGE_RUN_FUNCTION "StartApp"
  !define MUI_FINISHPAGE_SHOWREADME ""
  !define MUI_FINISHPAGE_SHOWREADME_TEXT "$(desktopShortcut)"
  !define MUI_FINISHPAGE_SHOWREADME_FUNCTION "CreateDesktopLink"
  !insertmacro MUI_PAGE_FINISH
!macroend

; Se ejecuta antes de borrar los archivos de la app, así que el script aún existe.
; Al actualizar no se hace nada; en modo silencioso no se pregunta (solo se borran
; los datos de la app, que lo hace deleteAppDataOnUninstall después de esto).
!macro customUnInstall
  ${ifNot} ${isUpdated}
    ; El acceso directo del escritorio lo crea customFinishPage, así que se quita aquí
    Delete "$DESKTOP\${SHORTCUT_NAME}.lnk"

    ${ifNot} ${Silent}
      ; Los datos de Electron siempre están en el perfil del usuario actual
      ${if} $installMode == "all"
        SetShellVarContext current
      ${endif}
      ; Electron guarda los datos en %APPDATA%\<productName>, que es PRODUCT_NAME
      StrCpy $R9 "$APPDATA\${PRODUCT_NAME}"
      ${if} $installMode == "all"
        SetShellVarContext all
      ${endif}

      DetailPrint "Limpieza de DideMod..."
      ; nsExec espera a que termine el script (que puede mostrar preguntas)
      nsExec::Exec '"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "$INSTDIR\resources\resources\uninstall.ps1" -UserData "$R9"'
      Pop $0
    ${endif}
  ${endif}
!macroend
