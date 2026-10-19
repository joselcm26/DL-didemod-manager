import { promises as fs } from "fs";
import { constants } from "fs";
import path from "path";

export interface GameStatus {
  iniPath: string;
  dllPath: string;
  modsDir: string;
  hasIni: boolean;
  hasDll: boolean;
}

const exists = (p: string) =>
  fs.access(p).then(
    () => true,
    () => false,
  );

const locations = (gameDir: string) => ({
  ini: path.join(gameDir, "dide_mod.ini"),
  dll: path.join(gameDir, "dsound.dll"),
  mods: path.join(gameDir, "DW", "mods"),
});

export async function checkGame(gameDir: string): Promise<GameStatus> {
  const loc = locations(gameDir);
  await fs.mkdir(loc.mods, { recursive: true });
  return {
    iniPath: loc.ini,
    dllPath: loc.dll,
    modsDir: loc.mods,
    hasIni: await exists(loc.ini),
    hasDll: await exists(loc.dll),
  };
}

export async function installBase(
  gameDir: string,
  sourceDir: string,
): Promise<void> {
  const loc = locations(gameDir);
  const files: [string, string][] = [
    [path.join(sourceDir, "dide_mod.ini"), loc.ini],
    [path.join(sourceDir, "dsound.dll"), loc.dll],
  ];
  for (const [src, dest] of files) {
    try {
      // COPYFILE_EXCL: falla si el destino ya existe, así que nunca se sobrescribe
      await fs.copyFile(src, dest, constants.COPYFILE_EXCL);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
  }
}

// Ajusta los nombres del ejecutable si en tu carpeta se llama distinto
const GAME_EXES = ["DyingLightGame.exe", "DyingLightGame_x64_rwdi.exe"];

export async function isGameFolder(dir: string): Promise<boolean> {
  if (!(await exists(path.join(dir, "DW")))) return false;
  for (const exe of GAME_EXES) {
    if (await exists(path.join(dir, exe))) return true;
  }
  return false;
}
