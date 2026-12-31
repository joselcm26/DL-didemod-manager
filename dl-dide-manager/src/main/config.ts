import { app } from 'electron';
import { promises as fs } from 'fs';
import path from 'path';

export type Language = 'es' | 'en';

interface Config {
  gameDir: string | null;
  language?: Language;
  autoSort?: boolean; // mantener los mods activados al principio de la lista
}

const file = () => path.join(app.getPath('userData'), 'config.json');

export async function loadConfig(): Promise<Config> {
  try {
    return JSON.parse(await fs.readFile(file(), 'utf-8'));
  } catch {
    return { gameDir: null };
  }
}

// Mezcla los cambios con la configuración existente para no perder otros campos
export async function saveConfig(patch: Partial<Config>): Promise<void> {
  const cfg = { ...(await loadConfig()), ...patch };
  await fs.mkdir(path.dirname(file()), { recursive: true });
  await fs.writeFile(file(), JSON.stringify(cfg, null, 2), 'utf-8');
}

// Idioma guardado o, si no hay, el del sistema (español si empieza por "es", si no inglés)
export async function getLanguage(): Promise<Language> {
  const { language } = await loadConfig();
  if (language === 'es' || language === 'en') return language;
  return app.getLocale().toLowerCase().startsWith('es') ? 'es' : 'en';
}
