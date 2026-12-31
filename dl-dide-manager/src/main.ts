import { dialog, ipcMain, app, BrowserWindow, shell } from 'electron';
import path from 'path';
import {
  loadConfig,
  saveConfig,
  getLanguage,
  type Language,
} from './main/config';
import { checkGame, installBase } from './main/game';
import {
  readMods,
  setModEnabled,
  addMod,
  removeMod,
  reorderMods,
} from './main/modsIni';
import { isGameFolder } from './main/game';

// Carpeta "resources" del proyecto (dev) o la copiada junto al ejecutable (empaquetado)
const resourcesDir = () =>
  app.isPackaged
    ? path.join(process.resourcesPath, 'resources')
    : path.join(app.getAppPath(), 'resources');

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 600,
    height: 700,
    // En Windows el .ico (recortado y con tamaños pequeños) se ve mejor en la barra de tareas
    icon: path.join(
      resourcesDir(),
      process.platform === 'win32' ? 'logo-2.ico' : 'logo-2.png',
    ),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  // Quita la barra de menú por defecto (File, Edit, View...) en Windows y Linux
  mainWindow.removeMenu();

  // Los enlaces externos (target="_blank") se abren en el navegador del sistema,
  // no en una ventana nueva de Electron. Solo se permiten http/https.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // DevTools solo en desarrollo, no en la versión instalada
  if (!app.isPackaged) mainWindow.webContents.openDevTools();
};

// Las operaciones que leen y reescriben dide_mod.ini van en cola, una detrás de otra:
// si dos se solaparan (p. ej. activar un mod y reordenar), una perdería los cambios de la otra.
let iniQueue: Promise<unknown> = Promise.resolve();
function withIni<T>(task: () => Promise<T>): Promise<T> {
  const run = iniQueue.then(task, task);
  iniQueue = run.catch(() => undefined);
  return run;
}

// ---- Handlers IPC (fuera de createWindow) ----

ipcMain.handle('config:get', async () => {
  const cfg = await loadConfig();
  return {
    ...cfg,
    language: await getLanguage(),
    autoSort: cfg.autoSort === true,
  };
});

ipcMain.handle('config:set-language', async (_e, language: Language) => {
  if (language !== 'es' && language !== 'en') return;
  await saveConfig({ language });
});

ipcMain.handle('config:set-auto-sort', async (_e, autoSort: unknown) => {
  await saveConfig({ autoSort: autoSort === true });
});

ipcMain.handle('game:select-folder', async () => {
  const { gameDir } = await loadConfig();
  const r = await dialog.showOpenDialog({
    properties: ['openDirectory'],
    defaultPath: gameDir ?? undefined, // al reubicar, abre en la carpeta actual
  });
  if (r.canceled) return { ok: false, reason: 'cancelled' };
  const dir = r.filePaths[0];
  if (!(await isGameFolder(dir))) return { ok: false, reason: 'invalid' };
  await saveConfig({ gameDir: dir });
  return { ok: true, dir };
});

// null si no hay carpeta o si ya no es la del juego (movida/desinstalada).
// Se comprueba antes de checkGame, que crearía DW\mods en una ruta que ya no vale.
ipcMain.handle('game:status', async () => {
  const { gameDir } = await loadConfig();
  if (!gameDir || !(await isGameFolder(gameDir))) return null;
  return checkGame(gameDir);
});

ipcMain.handle('game:install-base', async () => {
  const { gameDir } = await loadConfig();
  if (!gameDir) throw new Error('No hay carpeta del juego');
  await installBase(gameDir, resourcesDir());
});

ipcMain.handle('mods:list', async () => {
  const { gameDir } = await loadConfig();
  if (!gameDir) return [];
  const s = await checkGame(gameDir);
  return readMods(s.iniPath, s.modsDir);
});

ipcMain.handle('mods:set-enabled', (_e, name: string, enabled: boolean) =>
  withIni(async () => {
    const { gameDir } = await loadConfig();
    if (!gameDir) return;
    const s = await checkGame(gameDir);
    await setModEnabled(s.iniPath, s.modsDir, name, enabled);
  }),
);

// nuevo orden de carga: lista con los nombres de los mods
ipcMain.handle('mods:reorder', (_e, order: unknown) =>
  withIni(async () => {
    if (!Array.isArray(order) || !order.every((n) => typeof n === 'string'))
      throw new Error('Orden no válido');
    const { gameDir } = await loadConfig();
    if (!gameDir) return;
    const s = await checkGame(gameDir);
    await reorderMods(s.iniPath, s.modsDir, order);
  }),
);

// el usuario elige uno o varios .pak, se copian a DW\mods y se registran en el .ini
ipcMain.handle('mods:add', async () => {
  const { gameDir } = await loadConfig();
  if (!gameDir) return { ok: false, reason: 'no-game' };
  const filterName =
    (await getLanguage()) === 'es' ? 'Mods de Dying Light' : 'Dying Light mods';
  const r = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: filterName, extensions: ['pak'] }],
  });
  if (r.canceled) return { ok: false, reason: 'cancelled' };
  return withIni(async () => {
    const s = await checkGame(gameDir);
    for (const file of r.filePaths) await addMod(s.iniPath, s.modsDir, file);
    return { ok: true, count: r.filePaths.length };
  });
});

// el usuario elige un .pak, se borra de DW\mods y se quita del .ini
ipcMain.handle('mods:remove', (_e, name: string) =>
  withIni(async () => {
    const { gameDir } = await loadConfig();
    if (!gameDir) return;
    const s = await checkGame(gameDir);
    await removeMod(s.iniPath, s.modsDir, name);
  }),
);

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
