import { useEffect, useState } from "react";

type Mod = { name: string; enabled: boolean };
type Screen = "loading" | "select" | "install" | "mods";

export default function App() {
  const [screen, setScreen] = useState<Screen>("loading");
  const [mods, setMods] = useState<Mod[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Decide qué pantalla mostrar según el estado actual
  const refresh = async () => {
    const { gameDir } = await window.api.getConfig();
    if (!gameDir) return setScreen("select");

    const status = await window.api.getStatus();
    if (!status || !status.hasIni || !status.hasDll)
      return setScreen("install");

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
    } else if (r.reason === "invalid")
      setError("Esa carpeta no parece ser la de Dying Light.");
  };

  const handleInstall = async () => {
    try {
      await window.api.installBase();
      setError(null);
      refresh();
    } catch (e) {
      setError("No se pudieron instalar los archivos: " + (e as Error).message);
    }
  };

  const handleToggle = async (name: string, enabled: boolean) => {
    setMods((prev) =>
      prev.map((m) => (m.name === name ? { ...m, enabled } : m)),
    ); // optimista
    try {
      await window.api.setModEnabled(name, enabled);
    } catch {
      setError("No se pudo guardar el cambio.");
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
      setError("No se pudo añadir el mod: " + (e as Error).message);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-900 text-zinc-100 p-8">
      <h1 className="text-2xl font-semibold mb-6">
        Dying Light DideMod Manager
      </h1>
      <span className="mb-6 block text-sm text-zinc-400">
        Edita o añade mods con el juego cerrado.
      </span>
      {error && (
        <p className="mb-4 rounded bg-red-500/20 px-3 py-2 text-red-300">
          {error}
        </p>
      )}

      {screen === "loading" && <p className="text-zinc-400">Cargando…</p>}

      {screen === "select" && (
        <section>
          <p className="mb-4 text-zinc-300">
            Selecciona la carpeta de instalación del juego.
          </p>
          <button
            onClick={handleSelect}
            className="rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
          >
            Elegir carpeta
          </button>
        </section>
      )}

      {screen === "install" && (
        <section>
          <p className="mb-4 text-zinc-300">
            Faltan archivos necesarios (dide_mod.ini y/o dsound.dll). ¿Quieres
            instalarlos en la carpeta del juego?
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleInstall}
              className="rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
            >
              Instalar
            </button>
            <button
              onClick={() => setScreen("select")}
              className="rounded bg-zinc-700 px-4 py-2 hover:bg-zinc-600"
            >
              Cambiar carpeta
            </button>
          </div>
        </section>
      )}

      {screen === "mods" && (
        <section>
          {mods.length === 0 && (
            <p className="text-zinc-400">Todavía no hay mods instalados.</p>
          )}
          <button
            onClick={handleAdd}
            className="mb-4 rounded bg-amber-500 px-4 py-2 font-medium text-black hover:bg-amber-400"
          >
            Añadir mod (.pak)
          </button>
          <ul className="space-y-2">
            {mods.map((m) => (
              <li
                key={m.name}
                className="flex items-center justify-between rounded bg-zinc-800 px-4 py-3"
              >
                <span>{m.name}</span>
                <button
                  role="switch"
                  aria-checked={m.enabled}
                  onClick={() => handleToggle(m.name, !m.enabled)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    m.enabled ? "bg-amber-500" : "bg-zinc-600"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                      m.enabled ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
