import { dialog, ipcMain, app, BrowserWindow } from "electron";
import path from "path";
import started from "electron-squirrel-startup";
import { loadConfig, saveConfig } from "./main/config";
import { checkGame, installBase } from "./main/game";
import { readMods, setModEnabled } from "./main/modsIni";
import { isGameFolder } from "./main/game";

// Cierra la app durante la instalación en Windows (viene de la plantilla)
if (started) {
  app.quit();
}

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  mainWindow.webContents.openDevTools();
};

// ---- Handlers IPC (fuera de createWindow) ----

ipcMain.handle("config:get", () => loadConfig());

ipcMain.handle("game:select-folder", async () => {
  const r = await dialog.showOpenDialog({ properties: ["openDirectory"] });
  if (r.canceled) return { ok: false, reason: "cancelled" };
  const dir = r.filePaths[0];
  if (!(await isGameFolder(dir))) return { ok: false, reason: "invalid" };
  await saveConfig({ gameDir: dir });
  return { ok: true, dir };
});

ipcMain.handle("game:status", async () => {
  const { gameDir } = await loadConfig();
  return gameDir ? checkGame(gameDir) : null;
});

ipcMain.handle("game:install-base", async () => {
  const { gameDir } = await loadConfig();
  if (!gameDir) throw new Error("No hay carpeta del juego");
  await installBase(gameDir, path.join(__dirname, "resources")); // provisional
});

ipcMain.handle("mods:list", async () => {
  const { gameDir } = await loadConfig();
  if (!gameDir) return [];
  const s = await checkGame(gameDir);
  return readMods(path.join(s.dwDir, "dide_mod.ini"), s.modsDir);
});

ipcMain.handle(
  "mods:set-enabled",
  async (_e, name: string, enabled: boolean) => {
    const { gameDir } = await loadConfig();
    if (!gameDir) return;
    const s = await checkGame(gameDir);
    await setModEnabled(
      path.join(s.dwDir, "dide_mod.ini"),
      s.modsDir,
      name,
      enabled,
    );
  },
);

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
