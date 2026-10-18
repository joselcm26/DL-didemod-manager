import { promises as fs } from "fs";
import path from "path";

export interface GameStatus {
  dwDir: string;
  hasIni: boolean;
  hasDll: boolean;
  modsDir: string;
}

const exists = (p: string) =>
  fs.access(p).then(
    () => true,
    () => false,
  );

export async function checkGame(gameDir: string): Promise<GameStatus> {
  const dwDir = path.join(gameDir, "DW");
  const modsDir = path.join(dwDir, "mods");
  await fs.mkdir(modsDir, { recursive: true });
  return {
    dwDir,
    modsDir,
    hasIni: await exists(path.join(dwDir, "dide_mod.ini")),
    hasDll: await exists(path.join(dwDir, "dsound.dll")),
  };
}

// sourceDir = carpeta con los archivos que trae la app (la conectaremos luego)
export async function installBase(
  gameDir: string,
  sourceDir: string,
): Promise<void> {
  const dwDir = path.join(gameDir, "DW");
  for (const name of ["dide_mod.ini", "dsound.dll"]) {
    await fs.copyFile(path.join(sourceDir, name), path.join(dwDir, name));
  }
}

// Ajusta esta lista según lo que veas en tu carpeta
const GAME_EXES = ["DyingLightGame.exe", "DyingLightGame_x64_rwdi.exe"];

export async function isGameFolder(dir: string): Promise<boolean> {
  const dwExists = await exists(path.join(dir, "DW"));
  if (!dwExists) return false;
  for (const exe of GAME_EXES) {
    if (
      (await exists(path.join(dir, exe))) ||
      (await exists(path.join(dir, "DW", exe)))
    )
      return true;
  }
  return false;
}
