# DL DideMod Manager

[Español](README.md) · **English**

Desktop manager for **Dying Light** mods loaded with **DideMod**. Install DideMod, add `.pak` mods, enable or disable them and delete them in a couple of clicks, without editing `dide_mod.ini` by hand.

Available in **English** and **Spanish**.

<p align="center">
  <img src="dl-dide-manager/docs/screenshot-app-example-en-1.png" alt="DL DideMod Manager window showing the game folder, the Enabled first option and the mod list in load order, each mod with its drag handle, toggle and delete button" width="450">
</p>

> [!NOTE]
> Unofficial project, not affiliated with Techland. *Dying Light* is a trademark of Techland.

> [!WARNING]
> Using mods in online games can give you an unfair advantage over other players and may break the game's terms of use, putting your account at risk of suspension or a ban. Read the [disclaimer](#disclaimer) before using the app.

---

## Contents

- [What it does](#what-it-does)
- [Requirements](#requirements)
- [Installing on Windows](#installing-on-windows)
- [Usage](#usage)
- [Uninstalling on Windows](#uninstalling-on-windows)
- [Files it creates or modifies](#files-it-creates-or-modifies)
- [Troubleshooting](#troubleshooting)
- [Tech stack](#tech-stack)
- [Development](#development)
- [Disclaimer](#disclaimer)
- [Credits and license](#credits-and-license)

---

## What it does

DideMod loads Dying Light mods through a `dsound.dll` and a configuration file, `dide_mod.ini`, placed in the game folder. Mods (`.pak`) are registered in the `[CustomPak]` section of that file, with `=1` (enabled) or `=0` (disabled). This app does that work for you:

- **Detects the game folder.** It checks that the folder you pick really is Dying Light's (it must contain the `DW` folder and the game executable).
- **Installs DideMod.** If `dsound.dll` or `dide_mod.ini` is missing, it copies them into the game folder. It never overwrites existing files.
- **Lists the mods** registered in `dide_mod.ini`.
- **Enables and disables mods** with a toggle.
- **Changes the load order** by dragging mods. The list order is the order in which DideMod loads them.
- **Keeps enabled mods first.** With the *Enabled first* option, enabled mods always stay at the top of the list. DideMod can fail if enabled mods sit below disabled ones.
- **Adds mods.** Pick one or more `.pak` files; they are copied to `DW\mods`, registered and enabled.
- **Deletes mods.** It asks for confirmation, deletes the `.pak` and removes its line from the `.ini`.
- **Changes the game folder** at any time. If you move or reinstall the game, the app notices and asks for the new location.
- **Makes a backup.** Before modifying `dide_mod.ini` for the first time, it saves a copy as `dide_mod.ini.bak`.
- **Switches language** (ES / EN) from the window itself. Your choice is remembered.

## Requirements

- Windows 10 or 11, 64-bit.
- Dying Light installed.

## Installing on Windows

1. Download `DL-DideMod-Manager-Setup-<version>.exe` from the [**Releases**](../../releases/latest) page.
2. Run it. Because the installer isn't digitally signed, Windows SmartScreen may show *"Windows protected your PC"*. Click **More info → Run anyway**.
3. Follow the wizard, which appears in English or Spanish depending on your Windows language:
   - **Installation mode.** *Only for me* needs no administrator rights and installs to `%LocalAppData%\Programs\DL DideMod Manager`. *For all users* needs them and installs to `Program Files`.
   - **Installation folder**, in case you want to change it.
   - **Last page.** Two checkboxes: open the app when finished, and create a desktop shortcut. Untick the ones you don't want.

The Start menu shortcut is always created.

To **update**, install the new version over the old one. Your settings and mods are kept, and no questions are asked.

<details>
<summary>Silent install (advanced)</summary>

```powershell
# Installs without the wizard; /D (optional, always last) sets the folder
.\DL-DideMod-Manager-Setup-1.0.0.exe /S /D=C:\Games\DL DideMod Manager
```

Silent mode doesn't create the desktop shortcut.
</details>

## Usage

1. **Close the game** before making changes: Dying Light locks the `.pak` files while it's running.
2. The first time, click **Choose folder** and select Dying Light's installation folder. On Steam it's usually `...\steamapps\common\Dying Light`.
3. If DideMod isn't installed, the app tells you. Click **Install**.
4. On the mods screen:
   - **Add mod (.pak):** you can select several at once.
   - **Toggle:** enables or disables the mod. It's saved immediately.
   - **Handle (⋮⋮):** drag the mod to change the load order. With the keyboard, focus the handle and use the ↑ ↓ arrow keys.
   - **Enabled first:** keeps enabled mods at the top. Leaving it on is recommended.
   - **Trash can:** deletes the mod from the game folder, after confirmation.
   - **Change folder:** points to another game installation.
5. Start the game: DideMod will load the enabled mods.

The **ⓘ** icon in the corner shows the project information, and **ES / EN** switches the language.

## Uninstalling on Windows

Uninstall from **Settings → Apps → Installed apps → DL DideMod Manager → Uninstall**, or with *Uninstall DL DideMod Manager.exe* in the installation folder.

During uninstallation you're asked (in the language chosen in the app): **do you also want to remove DideMod and the game mods?**

| Deleted | **No** (default) | **Yes** |
| --- | :---: | :---: |
| The app, its shortcuts and its entry in *Installed apps* | ✅ | ✅ |
| App data: settings and cache, in `%AppData%\DL DideMod Manager` | ✅ | ✅ |
| `dsound.dll`, `dide_mod.ini` and `dide_mod.ini.bak` in the game folder | — | ✅ |
| The `.pak` mods registered in `dide_mod.ini` | — | ✅ |
| The `DW\mods` folder, only if it ends up empty | — | ✅ |

With **No**, your mods keep working even after removing the manager.

With **Yes**, only the `.pak` files registered in `dide_mod.ini` are deleted. Any other file you placed by hand in `DW\mods` is kept. If a file can't be deleted (for example, because the game is running), you'll see the list at the end so you can delete it manually.

The question isn't shown if the saved game folder no longer exists, or during a silent uninstall (`/S`), which only deletes the app data.

## Files it creates or modifies

| Location | File | What it is |
| --- | --- | --- |
| `%AppData%\DL DideMod Manager\` | `config.json` | Chosen game folder, language and *Enabled first* option |
| `%AppData%\DL DideMod Manager\` | `Cache`, `GPUCache`, … | Electron's internal cache |
| Game folder | `dsound.dll`, `dide_mod.ini` | DideMod, copied when you click **Install** |
| Game folder | `dide_mod.ini.bak` | Copy of the `.ini` taken before the first change |
| Game folder | `DW\mods\*.pak` | Mods added from the app |

The app doesn't modify any other game file. In `dide_mod.ini` it only touches the `[CustomPak]` lines that point to `DW\mods`; comments and other sections are left as they are. When reordering, only the mod lines are swapped with each other.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| *"That folder doesn't look like the Dying Light folder"* | Select the game's root folder, the one containing `DW` and `DyingLightGame.exe`, not a subfolder. |
| *"Couldn't delete the mod (is the game running?)"* | Close the game (and its launcher, if any) and try again. |
| *"The game can't be found in the saved folder"* | The game has been moved or uninstalled. Choose its new location. |
| A mod doesn't load in the game | Check that it's enabled in the app and that `dsound.dll` and `dide_mod.ini` exist in the game folder. Turn on *Enabled first*, or drag enabled mods above disabled ones. If you edited the `.ini` by hand, restore `dide_mod.ini.bak`. |
| SmartScreen blocks the installer | Normal for unsigned installers: **More info → Run anyway**. |

## Tech stack

| | |
| --- | --- |
| [Electron](https://www.electronjs.org/) 44 | Desktop application (main process in Node.js) |
| [React](https://react.dev/) 19 | User interface |
| [TypeScript](https://www.typescriptlang.org/) 6 | Language for the whole project |
| [Vite](https://vite.dev/) 8 | Bundling and hot reload during development |
| [Tailwind CSS](https://tailwindcss.com/) 4 | Styling |
| [Electron Forge](https://www.electronforge.io/) 8 | Development (`npm start`) and app packaging |
| [electron-builder](https://www.electron.build/) 26 + [NSIS](https://nsis.sourceforge.io/) | Windows installer and uninstaller |
| PowerShell | Optional cleanup of game files on uninstall |
| [oxlint](https://oxc.rs/) / oxfmt | Linter and formatter |

No translation library is used: each language's strings live in a typed dictionary ([`src/i18n.tsx`](dl-dide-manager/src/i18n.tsx)).

## Development

The app lives in the [`dl-dide-manager/`](dl-dide-manager/) folder. Run every command from there:

```powershell
cd dl-dide-manager
npm install
npm start          # opens the app in development mode (with DevTools)
```

Developed with Node.js 24 on Windows 11.

| Command | What it does |
| --- | --- |
| `npm start` | Runs the app in development, with hot reload of the UI |
| `npm run typecheck` | Checks TypeScript types |
| `npm run lint` / `npm run lint:fix` | Lints and formats the code |
| `npm run package` | Packages the app without an installer into `out/DL DideMod Manager-win32-x64/` |
| `npm run make:win` | Packages the app and builds the installer into `out/installer/` |

> [!TIP]
> In development the app uses the same data folder as the installed version (`%AppData%\DL DideMod Manager`). Uninstalling the installed version also deletes the settings you use in development.

### Structure

```
dl-dide-manager/
├── src/
│   ├── main.ts            # Main process: window and IPC channels
│   ├── preload.ts         # Secure bridge between the UI and the main process (window.api)
│   ├── App.tsx            # UI (screens, mod list, dialogs)
│   ├── i18n.tsx           # Spanish and English strings, language switcher
│   └── main/
│       ├── config.ts      # Reads/writes config.json
│       ├── game.ts        # Game folder validation and DideMod installation
│       └── modsIni.ts     # Reads and edits dide_mod.ini and DW\mods
├── resources/             # Copied next to the app when packaging
│   ├── dsound.dll         # DideMod
│   ├── dide_mod.ini       # Base DideMod configuration
│   ├── uninstall.ps1      # Question and game file cleanup on uninstall
│   └── logo-2.png / .ico  # App and installer icons
├── build/installer.nsh    # NSIS installer customization
├── electron-builder.yml   # Windows installer configuration
└── forge.config.mts       # Electron Forge configuration (packaging)
```

### How the installer is built

1. **Electron Forge** bundles the code with Vite and packages the app (`DL DideMod Manager.exe` and the `resources` folder).
2. **electron-builder** takes that already-packaged app (`--prepackaged`) and builds the NSIS installer.

[`build/installer.nsh`](dl-dide-manager/build/installer.nsh) adds the desktop shortcut checkbox and, on uninstall, runs [`uninstall.ps1`](dl-dide-manager/resources/uninstall.ps1) and waits for it to finish.

### Adding or changing strings

Strings live in [`src/i18n.tsx`](dl-dide-manager/src/i18n.tsx). Spanish is the reference language: if you add a key to `es` and it's missing from `en`, TypeScript reports an error. In the UI they're used as `t.keyName`.

## Disclaimer

DL DideMod Manager only installs DideMod and manages the mods you choose. It doesn't include any mods or cheats.

- **Play fair.** The app is meant for single-player, or for co-op sessions where every player agrees. Don't use mods to gain an advantage over other players without their consent or to ruin their game.
- **Risk of penalties.** Using mods, especially online, may go against the terms of use of the game or the platform (for example, Steam) and can lead to penalties such as account suspension or a ban. Knowing and following those terms is each user's responsibility.
- **No warranty.** The software is provided "as is", without warranty of any kind (see [LICENSE](LICENSE)). The author isn't responsible for how this tool is used, for the mods installed with it, or for the consequences: penalties, lost progress or damage to the game installation.

Back up your save games before installing mods.

## Credits and license

Created by **Wiru**.

DideMod (`dsound.dll` and `dide_mod.ini`) is the work of its respective authors. This project only installs it and manages its configuration.

License: **MIT**, see [LICENSE](LICENSE). The license covers this project's code, not the DideMod files.

Bugs or ideas? Open an [issue](../../issues).
