import { app } from "electron";
import { promises as fs } from "fs";
import path from "path";

interface Config {
  gameDir: string | null;
}

const file = () => path.join(app.getPath("userData"), "config.json");

export async function loadConfig(): Promise<Config> {
  try {
    return JSON.parse(await fs.readFile(file(), "utf-8"));
  } catch {
    return { gameDir: null };
  }
}

export async function saveConfig(cfg: Config): Promise<void> {
  await fs.mkdir(path.dirname(file()), { recursive: true });
  await fs.writeFile(file(), JSON.stringify(cfg, null, 2), "utf-8");
}
