# Limpieza al desinstalar DL DideMod Manager: pregunta si borrar también DideMod y los mods.
# Lo ejecuta el desinstalador NSIS (build/installer.nsh) y espera a que termine. Los datos
# de la app (%APPDATA%) los borra después el propio desinstalador.
param(
  [Parameter(Mandatory)][string]$UserData,  # carpeta con config.json (gameDir, language)
  [ValidateSet('ask', 'app', 'all')][string]$Mode = 'ask'  # 'app'/'all' sin preguntar (pruebas)
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms

# Configuración guardada por la app
$cfg = $null
try { $cfg = Get-Content -LiteralPath (Join-Path $UserData 'config.json') -Raw -Encoding UTF8 | ConvertFrom-Json } catch {}
$GameDir = if ($cfg -and $cfg.gameDir) { [string]$cfg.gameDir } else { $null }
$Lang = if ($cfg -and $cfg.language -in 'es', 'en') { $cfg.language }
        elseif ((Get-UICulture).Name -like 'es*') { 'es' } else { 'en' }

$text = @{
  es = @{
    title    = 'Desinstalar DL DideMod Manager'
    question = "¿Quieres borrar también DideMod y los mods del juego?`n`n" +
               "Carpeta: {0}`n`n" +
               "• Sí: se borran dsound.dll, dide_mod.ini, su copia .bak y los mods .pak instalados con la app.`n" +
               "• No: solo se borran los datos de la app. Los mods seguirán funcionando."
    failed   = "No se pudieron borrar algunos archivos (¿está el juego abierto?). Puedes borrarlos a mano:`n`n{0}"
  }
  en = @{
    title    = 'Uninstall DL DideMod Manager'
    question = "Do you also want to remove DideMod and the game mods?`n`n" +
               "Folder: {0}`n`n" +
               "• Yes: dsound.dll, dide_mod.ini, its .bak copy and the .pak mods installed with the app are deleted.`n" +
               "• No: only the app data is deleted. Your mods will keep working."
    failed   = "Some files couldn't be deleted (is the game running?). You can delete them manually:`n`n{0}"
  }
}[$Lang]

$failed = [System.Collections.Generic.List[string]]::new()

function Remove-Path([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) { return }
  # Reintenta un poco por si algún proceso aún tiene el archivo abierto
  for ($i = 0; $i -lt 6; $i++) {
    try { Remove-Item -LiteralPath $Path -Recurse -Force; return }
    catch { Start-Sleep -Milliseconds 500 }
  }
  $failed.Add($Path)
}

function Show-Box([string]$Message, [string]$Buttons, [string]$Icon, [string]$Default = 'Button1') {
  # Ventana propietaria invisible y siempre encima, para que el diálogo no quede detrás
  $owner = New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }
  try { [System.Windows.Forms.MessageBox]::Show($owner, $Message, $text.title, $Buttons, $Icon, $Default) }
  finally { $owner.Dispose() }
}

# Solo se pregunta si la carpeta del juego sigue existiendo. Por defecto: "No".
$hasGame = $GameDir -and (Test-Path -LiteralPath $GameDir)
$removeGameFiles = switch ($Mode) {
  'all' { $hasGame }
  'app' { $false }
  default {
    $hasGame -and ((Show-Box ($text.question -f $GameDir) 'YesNo' 'Question' 'Button2') -eq 'Yes')
  }
}
if (-not $removeGameFiles) { exit 0 }

# Primero los mods registrados en el .ini (antes de borrarlo), luego DideMod
$ini = Join-Path $GameDir 'dide_mod.ini'
$modsDir = Join-Path $GameDir 'DW\mods'
if (Test-Path -LiteralPath $ini) {
  # Mismo formato que lee la app: "<modsDir>\nombre.pak=1"
  $prefix = $modsDir + '\'
  foreach ($line in Get-Content -LiteralPath $ini) {
    if (-not $line.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) { continue }
    $rest = $line.Substring($prefix.Length)
    $eq = $rest.LastIndexOf('=')
    if ($eq -lt 1) { continue }
    $name = Split-Path -Leaf $rest.Substring(0, $eq)  # evita rutas tipo ..\..\algo
    Remove-Path (Join-Path $modsDir $name)
  }
}
foreach ($f in 'dsound.dll', 'dide_mod.ini', 'dide_mod.ini.bak') { Remove-Path (Join-Path $GameDir $f) }

# La carpeta mods solo se quita si ha quedado vacía (puede tener cosas puestas a mano)
if ((Test-Path -LiteralPath $modsDir) -and -not (Get-ChildItem -LiteralPath $modsDir -Force)) {
  Remove-Path $modsDir
}

if ($failed.Count -gt 0 -and $Mode -eq 'ask') {
  Show-Box ($text.failed -f ($failed -join "`n")) 'OK' 'Warning' | Out-Null
}
