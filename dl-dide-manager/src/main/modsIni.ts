import { promises as fs } from 'fs';
import path from 'path';

export interface ModEntry {
  name: string;
  enabled: boolean;
}

const prefixOf = (modsDir: string) => modsDir + path.sep;

// "<modsDir>\antenna.pak=1"  ->  { name: 'antenna.pak', enabled: true }
function parseLine(line: string, prefix: string): ModEntry | null {
  if (!line.toLowerCase().startsWith(prefix.toLowerCase())) return null; // ignora ";..." y otras líneas
  const rest = line.slice(prefix.length);
  const eq = rest.lastIndexOf('=');
  if (eq === -1) return null;
  return {
    name: rest.slice(0, eq),
    enabled: rest.slice(eq + 1).trim() === '1',
  };
}

// Localiza la sección [CustomPak]: desde su cabecera hasta la siguiente sección (o fin de archivo)
function findSection(lines: string[]): { start: number; end: number } | null {
  const start = lines.findIndex(
    (l) => l.trim().toLowerCase() === '[custompak]',
  );
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*\[.*\]\s*$/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return { start, end };
}

async function readIni(iniPath: string) {
  const text = await fs.readFile(iniPath, 'utf-8');
  return {
    lines: text.split(/\r?\n/),
    eol: text.includes('\r\n') ? '\r\n' : '\n',
  };
}

async function backupOnce(iniPath: string) {
  const bak = iniPath + '.bak';
  await fs.access(bak).catch(() => fs.copyFile(iniPath, bak));
}

export async function readMods(
  iniPath: string,
  modsDir: string,
): Promise<ModEntry[]> {
  const { lines } = await readIni(iniPath);
  const prefix = prefixOf(modsDir);
  return lines
    .map((l) => parseLine(l, prefix))
    .filter((m): m is ModEntry => m !== null);
}

export async function setModEnabled(
  iniPath: string,
  modsDir: string,
  name: string,
  enabled: boolean,
): Promise<void> {
  await backupOnce(iniPath);
  const { lines, eol } = await readIni(iniPath);
  const prefix = prefixOf(modsDir);
  const out = lines.map((line) => {
    const mod = parseLine(line, prefix);
    return mod && mod.name === name
      ? `${prefix}${name}=${enabled ? 1 : 0}`
      : line;
  });
  await fs.writeFile(iniPath, out.join(eol), 'utf-8');
}

// Copia el .pak a la carpeta mods y añade su línea al final de [CustomPak]
export async function addMod(
  iniPath: string,
  modsDir: string,
  sourcePak: string,
): Promise<void> {
  const name = path.basename(sourcePak);
  await fs.copyFile(sourcePak, path.join(modsDir, name));
  await backupOnce(iniPath);

  const { lines, eol } = await readIni(iniPath);
  const prefix = prefixOf(modsDir);
  if (lines.some((l) => parseLine(l, prefix)?.name === name)) return; // ya estaba registrado

  let sec = findSection(lines);
  if (!sec) {
    lines.push('', '[CustomPak]');
    sec = { start: lines.length - 1, end: lines.length };
  }

  let at = sec.end;
  while (at > sec.start + 1 && lines[at - 1].trim() === '') at--;
  lines.splice(at, 0, `${prefix}${name}=1`);
  await fs.writeFile(iniPath, lines.join(eol), 'utf-8');
}

// Reordena las líneas de los mods según `order` (el orden del .ini es el orden de carga).
// Solo se intercambian las líneas de mods entre sí: comentarios y demás líneas no se mueven.
// Los nombres que no existan se ignoran y los mods que falten en `order` quedan al final.
export async function reorderMods(
  iniPath: string,
  modsDir: string,
  order: string[],
): Promise<void> {
  await backupOnce(iniPath);
  const { lines, eol } = await readIni(iniPath);
  const prefix = prefixOf(modsDir);

  const slots: number[] = []; // posiciones de las líneas de mods, en orden del archivo
  const lineOf = new Map<string, string>(); // nombre -> línea original (conserva =0/=1)
  lines.forEach((line, i) => {
    const mod = parseLine(line, prefix);
    if (mod && !lineOf.has(mod.name)) {
      slots.push(i);
      lineOf.set(mod.name, line);
    }
  });

  const ordered = [...new Set(order)].filter((n) => lineOf.has(n));
  for (const name of lineOf.keys())
    if (!ordered.includes(name)) ordered.push(name);

  slots.forEach((lineIndex, k) => {
    lines[lineIndex] = lineOf.get(ordered[k])!;
  });
  await fs.writeFile(iniPath, lines.join(eol), 'utf-8');
}

// Borra el .pak de la carpeta mods y quita su línea del .ini
export async function removeMod(
  iniPath: string,
  modsDir: string,
  name: string,
): Promise<void> {
  // Evita rutas tipo "..\..\algo": el nombre debe ser solo un nombre de archivo
  if (path.basename(name) !== name) throw new Error('Nombre de mod no válido');

  // Primero el archivo: si el juego lo tiene bloqueado, falla aquí y el .ini queda intacto
  await fs.rm(path.join(modsDir, name), { force: true });

  await backupOnce(iniPath);
  const { lines, eol } = await readIni(iniPath);
  const prefix = prefixOf(modsDir);
  const out = lines.filter((line) => parseLine(line, prefix)?.name !== name);
  await fs.writeFile(iniPath, out.join(eol), 'utf-8');
}
