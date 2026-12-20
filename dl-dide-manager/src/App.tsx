import { useEffect, useState } from "react";
import { LANGS, useI18n } from "./i18n";

type Mod = { name: string; enabled: boolean };
type Screen = "loading" | "select" | "install" | "mods";

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [screen, setScreen] = useState<Screen>("loading");
  const [mods, setMods] = useState<Mod[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [gameDir, setGameDir] = useState<string | null>(null);

  // Decide qué pantalla mostrar según el estado actual
  const refresh = async () => {
    const { gameDir } = await window.api.getConfig();
    setGameDir(gameDir);
    if (!gameDir) return setScreen("select");

    const status = await window.api.getStatus();
    if (!status) {
      // La carpeta guardada ya no es la del juego (movida o desinstalada)
      setError(t.folderMissing);
      return setScreen("select");
    }
    if (!status.hasIni || !status.hasDll) return setScreen("install");

    setMods(await window.api.listMods());
    setScreen("mods");
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleSelect = async () => {
    const r = await window.api.selectFolder();
    if (r.ok) {
      setError(null);
      refresh();
    } else if (r.reason === "invalid") setError(t.invalidFolder);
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
    setMods((prev) =>
      prev.map((m) => (m.name === name ? { ...m, enabled } : m)),
    ); // optimista
    try {
      await window.api.setModEnabled(name, enabled);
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
        setMods(await window.api.listMods());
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
    setMods(await window.api.listMods());
  };

  return (
    <main className="min-h-screen bg-zinc-900 text-zinc-100 p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold">Dying Light DideMod Manager</h1>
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
                  ? "bg-amber-500 text-black"
                  : "text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <span className="mb-6 block text-sm text-zinc-400">{t.subtitle}</span>
      {error && (
        <p className="mb-4 rounded bg-red-500/20 px-3 py-2 text-red-300">
          {error}
        </p>
      )}

      {screen === "loading" && <p className="text-zinc-400">{t.loading}</p>}

      {screen === "select" && (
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

      {screen === "install" && (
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
              onClick={() => setScreen("select")}
              className="rounded bg-zinc-700 px-4 py-2 hover:bg-zinc-600"
            >
              {t.changeFolder}
            </button>
          </div>
        </section>
      )}

      {screen === "mods" && (
        <section>
          <div className="mb-6 flex items-center gap-3 rounded bg-zinc-800 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-zinc-400">{t.gameFolder}</p>
              <p className="truncate text-sm" title={gameDir ?? ""}>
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
          <button
            onClick={handleAdd}
            className="mb-4 rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
          >
            {t.addMod}
          </button>
          <ul className="space-y-2">
            {mods.map((m) => (
              <li
                key={m.name}
                className="flex items-center justify-between rounded bg-zinc-800 px-4 py-3"
              >
                <span>{m.name}</span>
                <div className="flex items-center gap-4">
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
                  <button
                    role="switch"
                    aria-checked={m.enabled}
                    onClick={() => handleToggle(m.name, !m.enabled)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      m.enabled ? "bg-blue-500" : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                        m.enabled ? "left-5" : "left-0.5"
                      }`}
                    />
                  </button>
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
    </main>
  );
}
