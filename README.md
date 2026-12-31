# DL DideMod Manager

**Español** · [English](README.en.md)

Gestor de escritorio para los mods de **Dying Light** que se cargan con **DideMod**. Permite instalar DideMod, añadir mods `.pak`, activarlos o desactivarlos y eliminarlos con un par de clics, sin tener que editar `dide_mod.ini` a mano.

Disponible en **español** e **inglés**.

<p align="center">
  <img src="dl-dide-manager/docs/screenshot-app-example-1.png" alt="Ventana de DL DideMod Manager con la carpeta del juego, la opción Activados primero y la lista de mods en orden de carga, cada uno con su asa para arrastrar, su interruptor y botón de eliminar" width="450">
</p>

> [!NOTE]
> Proyecto no oficial y sin relación con Techland. *Dying Light* es una marca de Techland.

> [!WARNING]
> Usar mods en partidas online puede dar una ventaja injusta frente a otros jugadores e infringir las condiciones de uso del juego, con riesgo de que se suspenda o bloquee tu cuenta. Lee el [aviso de responsabilidad](#aviso-de-responsabilidad) antes de usar la app.

---

## Índice

- [Qué hace](#qué-hace)
- [Requisitos](#requisitos)
- [Instalación en Windows](#instalación-en-windows)
- [Uso](#uso)
- [Desinstalación en Windows](#desinstalación-en-windows)
- [Archivos que crea o modifica](#archivos-que-crea-o-modifica)
- [Solución de problemas](#solución-de-problemas)
- [Tecnologías](#tecnologías)
- [Desarrollo](#desarrollo)
- [Aviso de responsabilidad](#aviso-de-responsabilidad)
- [Créditos y licencia](#créditos-y-licencia)

---

## Qué hace

DideMod carga mods de Dying Light mediante un `dsound.dll` y un archivo de configuración, `dide_mod.ini`, que se colocan en la carpeta del juego. Los mods (`.pak`) se registran en la sección `[CustomPak]` de ese archivo, con `=1` (activo) o `=0` (inactivo). Esta app hace ese trabajo por ti:

- **Detecta la carpeta del juego.** Comprueba que la que elijas sea de verdad la de Dying Light (tiene que tener la carpeta `DW` y el ejecutable del juego).
- **Instala DideMod.** Si faltan `dsound.dll` o `dide_mod.ini`, los copia en la carpeta del juego. Nunca sobrescribe archivos que ya existan.
- **Lista los mods** registrados en `dide_mod.ini`.
- **Activa y desactiva mods** con un interruptor.
- **Cambia el orden de carga** arrastrando los mods. El orden de la lista es el orden en que DideMod los carga.
- **Coloca los activados primero.** Con la opción *Activados primero*, los mods activados se mantienen siempre al principio de la lista. DideMod puede fallar si hay mods activados por debajo de otros desactivados.
- **Añade mods.** Eliges uno o varios `.pak`, se copian a `DW\mods` y quedan registrados y activados.
- **Elimina mods.** Pide confirmación, borra el `.pak` y quita su línea del `.ini`.
- **Cambia la carpeta del juego** en cualquier momento. Si mueves o reinstalas el juego, la app lo detecta y te pide la nueva ubicación.
- **Hace una copia de seguridad.** Antes de modificar `dide_mod.ini` por primera vez, guarda una copia en `dide_mod.ini.bak`.
- **Cambia de idioma** (ES / EN) desde la propia ventana. La elección se recuerda.

## Requisitos

- Windows 10 u 11 de 64 bits.
- Dying Light instalado.

## Instalación en Windows

1. Descarga `DL-DideMod-Manager-Setup-<versión>.exe` desde la página de [**Releases**](../../releases/latest).
2. Ejecútalo. Como el instalador no está firmado digitalmente, Windows SmartScreen puede mostrar el aviso *"Windows protegió su PC"*. Pulsa **Más información → Ejecutar de todas formas**.
3. Sigue el asistente, que aparece en español o inglés según el idioma de Windows:
   - **Modo de instalación.** *Solo para mí* no pide permisos de administrador e instala en `%LocalAppData%\Programs\DL DideMod Manager`. *Para todos los usuarios* sí los pide e instala en `Archivos de programa`.
   - **Carpeta de instalación**, por si quieres cambiarla.
   - **Última página.** Dos casillas: abrir la app al terminar y crear un acceso directo en el escritorio. Desmarca las que no quieras.

El acceso directo del menú Inicio se crea siempre.

Para **actualizar**, instala la nueva versión encima de la anterior. Se conservan la configuración y los mods, y no se hace ninguna pregunta.

<details>
<summary>Instalación silenciosa (avanzado)</summary>

```powershell
# Instala sin asistente; /D (opcional, siempre al final) indica la carpeta
.\DL-DideMod-Manager-Setup-1.0.0.exe /S /D=C:\Juegos\DL DideMod Manager
```

En modo silencioso no se crea el acceso directo del escritorio.
</details>

## Uso

1. **Cierra el juego** antes de hacer cambios: Dying Light bloquea los `.pak` mientras está abierto.
2. La primera vez, pulsa **Elegir carpeta** y selecciona la carpeta de instalación de Dying Light. En Steam suele ser `...\steamapps\common\Dying Light`.
3. Si DideMod no está instalado, la app lo indica. Pulsa **Instalar**.
4. En la pantalla de mods:
   - **Añadir mod (.pak):** puedes seleccionar varios a la vez.
   - **Interruptor:** activa o desactiva el mod. Se guarda al momento.
   - **Asa (⋮⋮):** arrastra el mod para cambiar el orden de carga. Con el teclado, selecciona el asa y usa las flechas ↑ ↓.
   - **Activados primero:** mantiene los mods activados al principio. Se recomienda dejarlo activado.
   - **Papelera:** elimina el mod de la carpeta del juego, previa confirmación.
   - **Cambiar carpeta:** apunta a otra instalación del juego.
5. Abre el juego: DideMod cargará los mods activos.

El icono **ⓘ** de la esquina muestra la información del proyecto, y **ES / EN** cambia el idioma.

## Desinstalación en Windows

Desinstala desde **Configuración → Aplicaciones → Aplicaciones instaladas → DL DideMod Manager → Desinstalar**, o con *Uninstall DL DideMod Manager.exe* en la carpeta de instalación.

Durante la desinstalación aparece una pregunta (en el idioma elegido en la app): **¿borrar también DideMod y los mods del juego?**

| Se borra | **No** (opción por defecto) | **Sí** |
| --- | :---: | :---: |
| La app, sus accesos directos y su entrada en *Aplicaciones instaladas* | ✅ | ✅ |
| Datos de la app: configuración y caché, en `%AppData%\DL DideMod Manager` | ✅ | ✅ |
| `dsound.dll`, `dide_mod.ini` y `dide_mod.ini.bak` de la carpeta del juego | — | ✅ |
| Los mods `.pak` registrados en `dide_mod.ini` | — | ✅ |
| La carpeta `DW\mods`, solo si queda vacía | — | ✅ |

Con **No**, los mods siguen funcionando aunque quites el gestor.

Con **Sí**, solo se borran los `.pak` registrados en `dide_mod.ini`. Cualquier otro archivo que hayas puesto a mano en `DW\mods` se conserva. Si algún archivo no se puede borrar (por ejemplo, porque el juego está abierto), al final verás la lista para borrarlo a mano.

La pregunta no aparece si la carpeta del juego guardada ya no existe, ni en una desinstalación silenciosa (`/S`), que solo borra los datos de la app.

## Archivos que crea o modifica

| Ubicación | Archivo | Qué es |
| --- | --- | --- |
| `%AppData%\DL DideMod Manager\` | `config.json` | Carpeta del juego, idioma y opción *Activados primero* |
| `%AppData%\DL DideMod Manager\` | `Cache`, `GPUCache`, … | Caché interna de Electron |
| Carpeta del juego | `dsound.dll`, `dide_mod.ini` | DideMod, copiados al pulsar **Instalar** |
| Carpeta del juego | `dide_mod.ini.bak` | Copia del `.ini` antes de la primera modificación |
| Carpeta del juego | `DW\mods\*.pak` | Mods añadidos desde la app |

La app no modifica ningún otro archivo del juego. En `dide_mod.ini` solo toca las líneas de `[CustomPak]` que corresponden a `DW\mods`; los comentarios y el resto de secciones se mantienen. Al reordenar, solo se intercambian entre sí las líneas de los mods.

## Solución de problemas

| Problema | Solución |
| --- | --- |
| *"Esa carpeta no parece ser la de Dying Light"* | Selecciona la carpeta raíz del juego, la que contiene `DW` y `DyingLightGame.exe`, no una subcarpeta. |
| *"No se pudo eliminar el mod (¿está el juego abierto?)"* | Cierra el juego (y el launcher, si lo hay) e inténtalo de nuevo. |
| *"No se encuentra el juego en la carpeta guardada"* | El juego se ha movido o desinstalado. Elige su nueva ubicación. |
| Un mod no se carga en el juego | Comprueba que está activado en la app y que `dsound.dll` y `dide_mod.ini` existen en la carpeta del juego. Activa *Activados primero* o arrastra los mods activados por encima de los desactivados. Si has editado el `.ini` a mano, restaura `dide_mod.ini.bak`. |
| SmartScreen bloquea el instalador | Es normal en instaladores sin firma: **Más información → Ejecutar de todas formas**. |

## Tecnologías

| | |
| --- | --- |
| [Electron](https://www.electronjs.org/) 44 | Aplicación de escritorio (proceso principal en Node.js) |
| [React](https://react.dev/) 19 | Interfaz |
| [TypeScript](https://www.typescriptlang.org/) 6 | Lenguaje de todo el proyecto |
| [Vite](https://vite.dev/) 8 | Compilación y recarga en caliente en desarrollo |
| [Tailwind CSS](https://tailwindcss.com/) 4 | Estilos |
| [Electron Forge](https://www.electronforge.io/) 8 | Desarrollo (`npm start`) y empaquetado de la app |
| [electron-builder](https://www.electron.build/) 26 + [NSIS](https://nsis.sourceforge.io/) | Instalador y desinstalador de Windows |
| PowerShell | Limpieza opcional de archivos del juego al desinstalar |
| [oxlint](https://oxc.rs/) / oxfmt | Linter y formateador |

No usa librerías de traducción: los textos de cada idioma están en un diccionario tipado ([`src/i18n.tsx`](dl-dide-manager/src/i18n.tsx)).

## Desarrollo

La app está en la carpeta [`dl-dide-manager/`](dl-dide-manager/). Todos los comandos se ejecutan desde ahí:

```powershell
cd dl-dide-manager
npm install
npm start          # abre la app en modo desarrollo (con DevTools)
```

Se ha desarrollado con Node.js 24 en Windows 11.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Ejecuta la app en desarrollo, con recarga en caliente de la interfaz |
| `npm run typecheck` | Comprueba los tipos de TypeScript |
| `npm run lint` / `npm run lint:fix` | Revisa y formatea el código |
| `npm run package` | Empaqueta la app sin instalador en `out/DL DideMod Manager-win32-x64/` |
| `npm run make:win` | Empaqueta la app y genera el instalador en `out/installer/` |

> [!TIP]
> En desarrollo la app usa la misma carpeta de datos que la versión instalada (`%AppData%\DL DideMod Manager`). Si desinstalas la versión instalada, también se borrará la configuración que usas en desarrollo.

### Estructura

```
dl-dide-manager/
├── src/
│   ├── main.ts            # Proceso principal: ventana y canales IPC
│   ├── preload.ts         # Puente seguro entre la interfaz y el proceso principal (window.api)
│   ├── App.tsx            # Interfaz (pantallas, lista de mods, diálogos)
│   ├── i18n.tsx           # Textos en español e inglés y selector de idioma
│   └── main/
│       ├── config.ts      # Lectura/escritura de config.json
│       ├── game.ts        # Validación de la carpeta del juego e instalación de DideMod
│       └── modsIni.ts     # Lectura y edición de dide_mod.ini y de DW\mods
├── resources/             # Se copian junto a la app al empaquetar
│   ├── dsound.dll         # DideMod
│   ├── dide_mod.ini       # Configuración base de DideMod
│   ├── uninstall.ps1      # Pregunta y limpieza de archivos del juego al desinstalar
│   └── logo-2.png / .ico  # Iconos de la app y del instalador
├── build/installer.nsh    # Personalización del instalador NSIS
├── electron-builder.yml   # Configuración del instalador de Windows
└── forge.config.mts       # Configuración de Electron Forge (empaquetado)
```

### Cómo se genera el instalador

1. **Electron Forge** compila el código con Vite y empaqueta la app (`DL DideMod Manager.exe` y la carpeta `resources`).
2. **electron-builder** toma esa app ya empaquetada (`--prepackaged`) y genera el instalador NSIS.

[`build/installer.nsh`](dl-dide-manager/build/installer.nsh) añade la casilla del acceso directo del escritorio y, al desinstalar, ejecuta [`uninstall.ps1`](dl-dide-manager/resources/uninstall.ps1) y espera a que termine.

### Añadir o cambiar textos

Los textos están en [`src/i18n.tsx`](dl-dide-manager/src/i18n.tsx). El español es el idioma de referencia: si añades una clave en `es` y falta en `en`, TypeScript da error. En la interfaz se usan como `t.nombreDeLaClave`.

## Aviso de responsabilidad

DL DideMod Manager solo sirve para instalar DideMod y gestionar los mods que tú elijas. No incluye ningún mod ni ninguna trampa.

- **Juega limpio.** La app está pensada para el modo de un jugador, o para partidas cooperativas en las que todos los jugadores estén de acuerdo. No uses mods para conseguir ventaja sobre otros jugadores sin su consentimiento ni para estropearles la partida.
- **Riesgo de sanción.** Usar mods, sobre todo online, puede ir en contra de las condiciones de uso del juego o de la plataforma (por ejemplo, Steam) y puede acarrear sanciones como la suspensión o el bloqueo de la cuenta. Conocer y respetar esas condiciones es responsabilidad de cada usuario.
- **Sin garantías.** El software se ofrece "tal cual", sin garantías de ningún tipo (ver [LICENSE](LICENSE)). El autor no se hace responsable del uso que se haga de esta herramienta ni de los mods instalados con ella, ni de sus consecuencias: sanciones, pérdida de progreso o daños en la instalación del juego.

Antes de instalar mods, se recomienda hacer una copia de seguridad de las partidas guardadas.

## Créditos y licencia

Creado por **Wiru**.

DideMod (`dsound.dll` y `dide_mod.ini`) es obra de sus respectivos autores. Este proyecto solo lo instala y gestiona su configuración.

Licencia: **MIT**, ver [LICENSE](LICENSE). La licencia cubre el código de este proyecto, no los archivos de DideMod.

¿Errores o ideas? Abre un [issue](../../issues).
