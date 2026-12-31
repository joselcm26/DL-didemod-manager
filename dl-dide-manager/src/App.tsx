import { useEffect, useState, type KeyboardEvent } from 'react';
import { LANGS, useI18n } from './i18n';

const REPO = 'joselcm26/DL-didemod-manager';
const REPO_URL = `https://github.com/${REPO}`;

type Mod = { name: string; enabled: boolean };
type Screen = 'loading' | 'select' | 'install' | 'mods';

// Activados arriba, conservando el orden relativo dentro de cada grupo
const enabledFirst = (list: Mod[]) => [
  ...list.filter((m) => m.enabled),
  ...list.filter((m) => !m.enabled),
];
const sameOrder = (a: Mod[], b: Mod[]) =>
  a.length === b.length && a.every((m, i) => m.name === b[i].name);
const names = (list: Mod[]) => list.map((m) => m.name);

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-blue-500' : 'bg-gray-600'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          checked ? 'left-5' : 'left-0.5'
        }`}
      />
    </button>
  );
}

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [screen, setScreen] = useState<Screen>('loading');
  const [mods, setMods] = useState<Mod[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [gameDir, setGameDir] = useState<string | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const [autoSort, setAutoSort] = useState(false);
  // Arrastrar y soltar: mod que se arrastra y posición donde caería (0..mods.length)
  const [dragName, setDragName] = useState<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // Lee los mods del .ini y, con "activados primero", corrige el orden si hace falta
  const loadMods = async (auto: boolean) => {
    const list = await window.api.listMods();
    const sorted = auto ? enabledFirst(list) : list;
    setMods(sorted);
    if (!sameOrder(sorted, list)) {
      try {
        await window.api.reorderMods(names(sorted));
      } catch {
        setError(t.reorderError);
      }
    }
  };

  // Decide qué pantalla mostrar según el estado actual
  const refresh = async () => {
    const { gameDir, autoSort } = await window.api.getConfig();
    setGameDir(gameDir);
    setAutoSort(autoSort);
    if (!gameDir) return setScreen('select');

    const status = await window.api.getStatus();
    if (!status) {
      // La carpeta guardada ya no es la del juego (movida o desinstalada)
      setError(t.folderMissing);
      return setScreen('select');
    }
    if (!status.hasIni || !status.hasDll) return setScreen('install');

    await loadMods(autoSort);
    setScreen('mods');
  };

  // Guarda un nuevo orden (aplicando "activados primero" si está activo)
  const saveOrder = async (next: Mod[]) => {
    const list = autoSort ? enabledFirst(next) : next;
    if (sameOrder(list, mods)) return setMods(list);
    setMods(list); // optimista
    try {
      await window.api.reorderMods(names(list));
    } catch {
      setError(t.reorderError);
      refresh();
    }
  };

  // Mueve el mod de la posición `from` al hueco `insertAt` (0..mods.length)
  const moveMod = (from: number, insertAt: number) => {
    const to = Math.max(
      0,
      Math.min(mods.length - 1, insertAt > from ? insertAt - 1 : insertAt),
    );
    if (to === from) return;
    const next = [...mods];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    saveOrder(next);
  };

  const handleAutoSort = async (on: boolean) => {
    setAutoSort(on);
    try {
      await window.api.setAutoSort(on);
    } catch {
      setError(t.saveError);
    }
    if (on) {
      const list = enabledFirst(mods);
      if (!sameOrder(list, mods)) {
        setMods(list);
        try {
          await window.api.reorderMods(names(list));
        } catch {
          setError(t.reorderError);
          refresh();
        }
      }
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSelect = async () => {
    const r = await window.api.selectFolder();
    if (r.ok) {
      setError(null);
      refresh();
    } else if (r.reason === 'invalid') setError(t.invalidFolder);
  };

  const handleInstall = async () => {
    try {
      await window.api.installBase();
      setError(null);
      refresh();
    } catch (e) {
      setError(t.installError + (e as Error).message);
    }
  };

  const handleToggle = async (name: string, enabled: boolean) => {
    const next = mods.map((m) => (m.name === name ? { ...m, enabled } : m));
    const list = autoSort ? enabledFirst(next) : next;
    setMods(list); // optimista
    try {
      await window.api.setModEnabled(name, enabled);
      if (!sameOrder(list, mods)) await window.api.reorderMods(names(list));
    } catch {
      setError(t.saveError);
      refresh();
    }
  };

  const handleAdd = async () => {
    try {
      const r = await window.api.addMod();
      if (r.ok) {
        setError(null);
        await loadMods(autoSort); // los nuevos llegan activados al final
      }
    } catch (e) {
      setError(t.addError + (e as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    const name = toDelete;
    setToDelete(null);
    try {
      await window.api.removeMod(name);
      setError(null);
    } catch (e) {
      setError(t.deleteError + (e as Error).message);
    }
    await loadMods(autoSort);
  };

  const endDrag = () => {
    setDragName(null);
    setDropIndex(null);
  };

  // Con ↑/↓ sobre el asa se mueve el mod una posición; el foco sigue en su asa
  const handleGripKey = (e: KeyboardEvent, index: number, name: string) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    moveMod(index, e.key === 'ArrowUp' ? index - 1 : index + 2);
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(`[data-grip="${CSS.escape(name)}"]`)
        ?.focus(),
    );
  };

  return (
    <main className="min-h-screen bg-zinc-900 text-zinc-100 p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold">Dying Light DideMod Manager</h1>
        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label={t.language}
            className="flex overflow-hidden rounded bg-zinc-800 text-sm"
          >
            {LANGS.map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3 py-1 font-medium uppercase transition-colors ${
                  lang === l
                    ? 'bg-amber-500 text-black'
                    : 'text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAbout(true)}
            aria-label={t.about}
            title={t.about}
            className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
          </button>
        </div>
      </div>
      <span className="mb-6 block text-sm text-zinc-400">{t.subtitle}</span>
      {error && (
        <p className="mb-4 rounded bg-red-500/20 px-3 py-2 text-red-300">
          {error}
        </p>
      )}

      {screen === 'loading' && <p className="text-zinc-400">{t.loading}</p>}

      {screen === 'select' && (
        <section>
          <p className="mb-4 text-zinc-300">{t.selectPrompt}</p>
          <button
            onClick={handleSelect}
            className="rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
          >
            {t.selectButton}
          </button>
        </section>
      )}

      {screen === 'install' && (
        <section>
          <p className="mb-4 text-zinc-300">{t.installPrompt}</p>
          <div className="flex gap-3">
            <button
              onClick={handleInstall}
              className="rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
            >
              {t.installButton}
            </button>
            <button
              onClick={() => setScreen('select')}
              className="rounded bg-zinc-700 px-4 py-2 hover:bg-zinc-600"
            >
              {t.changeFolder}
            </button>
          </div>
        </section>
      )}

      {screen === 'mods' && (
        <section>
          <div className="mb-6 flex items-center gap-3 rounded bg-zinc-800 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-zinc-400">{t.gameFolder}</p>
              <p className="truncate text-sm" title={gameDir ?? ''}>
                {gameDir}
              </p>
            </div>
            <button
              onClick={handleSelect}
              className="shrink-0 rounded bg-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-600"
            >
              {t.changeFolder}
            </button>
          </div>
          {mods.length === 0 && <p className="text-zinc-400">{t.noMods}</p>}
          <div className="mb-4 flex items-center justify-between gap-4">
            <button
              onClick={handleAdd}
              className="rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
            >
              {t.addMod}
            </button>
            <label
              title={t.autoSortHint}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300"
            >
              {t.autoSort}
              <Switch checked={autoSort} onChange={handleAutoSort} />
            </label>
          </div>
          {mods.length > 1 && (
            <p className="mb-3 text-xs text-zinc-500">{t.orderHint}</p>
          )}
          {/* El soltado se gestiona en la lista entera, para que también funcione
              si se suelta en el hueco entre dos mods */}
          <ul
            className="space-y-2"
            onDragOver={(e) => {
              if (!dragName) return; // solo arrastres de la propia lista
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
            }}
            onDragLeave={(e) => {
              // al salir de la lista (no al pasar de un mod a otro) se quita el indicador
              if (!e.currentTarget.contains(e.relatedTarget as Node))
                setDropIndex(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const from = mods.findIndex((x) => x.name === dragName);
              if (from !== -1 && dropIndex !== null) moveMod(from, dropIndex);
              endDrag();
            }}
          >
            {mods.map((m, i) => (
              <li
                key={m.name}
                draggable
                onDragStart={(e) => {
                  setDragName(m.name);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', m.name);
                }}
                onDragOver={(e) => {
                  if (!dragName) return;
                  // mitad superior: antes de este mod; mitad inferior: después
                  const r = e.currentTarget.getBoundingClientRect();
                  setDropIndex(e.clientY > r.top + r.height / 2 ? i + 1 : i);
                }}
                onDragEnd={endDrag}
                className={`relative flex items-center justify-between gap-3 rounded bg-zinc-800 py-3 pl-2 pr-4 transition-opacity ${
                  dragName === m.name ? 'opacity-40' : ''
                }`}
              >
                {/* línea que indica dónde caerá el mod */}
                {dragName && dropIndex === i && (
                  <span className="pointer-events-none absolute inset-x-0 -top-[5px] h-0.5 rounded bg-amber-400" />
                )}
                {dragName &&
                  dropIndex === mods.length &&
                  i === mods.length - 1 && (
                    <span className="pointer-events-none absolute inset-x-0 -bottom-[5px] h-0.5 rounded bg-amber-400" />
                  )}
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    data-grip={m.name}
                    onKeyDown={(e) => handleGripKey(e, i, m.name)}
                    aria-label={t.dragAria(m.name)}
                    title={t.dragTitle}
                    className="cursor-grab rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-700 hover:text-zinc-200 active:cursor-grabbing"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <circle cx="9" cy="6" r="1.6" />
                      <circle cx="15" cy="6" r="1.6" />
                      <circle cx="9" cy="12" r="1.6" />
                      <circle cx="15" cy="12" r="1.6" />
                      <circle cx="9" cy="18" r="1.6" />
                      <circle cx="15" cy="18" r="1.6" />
                    </svg>
                  </button>
                  <span className="truncate">{m.name}</span>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <button
                    onClick={() => setToDelete(m.name)}
                    aria-label={t.deleteAria(m.name)}
                    title={t.deleteTitle}
                    className="rounded p-1 text-zinc-400 transition-colors hover:bg-red-500/20 hover:text-red-400"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                    </svg>
                  </button>
                  <Switch
                    checked={m.enabled}
                    label={m.name}
                    onChange={(on) => handleToggle(m.name, on)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {toDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-lg bg-zinc-800 p-6 shadow-xl">
            <h2 className="mb-2 text-lg font-semibold">{t.deleteModalTitle}</h2>
            <p className="mb-6 text-zinc-300">{t.deleteModalBody(toDelete)}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setToDelete(null)}
                className="rounded bg-zinc-700 px-4 py-2 hover:bg-zinc-600"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleDelete}
                className="rounded bg-red-600 px-4 py-2 font-medium hover:bg-red-500"
              >
                {t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
      {showAbout && (
        <div
          onClick={() => setShowAbout(false)}
          className="fixed inset-0 flex items-center justify-center bg-black/60 p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg bg-zinc-800 p-6 shadow-xl"
          >
            <h2 id="about-title" className="mb-1 text-lg font-semibold">
              {t.aboutTitle}
            </h2>
            <p className="mb-4 text-sm text-zinc-400">
              Dying Light DideMod Manager
            </p>
            <p className="mb-2 text-zinc-300">
              {t.aboutCreatedBy(
                <strong className="text-zinc-100">Wiru</strong>,
              )}
            </p>
            <p className="mb-4 text-zinc-300">{t.aboutOpenSource}</p>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="mb-6 inline-flex items-center gap-2 break-all text-amber-400 underline-offset-2 hover:text-amber-300 hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.3-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.75.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
              </svg>
              {REPO}
            </a>
            <div className="flex justify-end">
              <button
                onClick={() => setShowAbout(false)}
                className="rounded bg-zinc-700 px-4 py-2 hover:bg-zinc-600"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
