export {};

declare global {
  interface Window {
    api: {
      getConfig: () => Promise<{ gameDir: string | null }>;
      selectFolder: () => Promise<
        | { ok: true; dir: string }
        | { ok: false; reason: "cancelled" | "invalid" }
      >;
      getStatus: () => Promise<{ hasIni: boolean; hasDll: boolean } | null>;
      installBase: () => Promise<void>;
      listMods: () => Promise<{ name: string; enabled: boolean }[]>;
      setModEnabled: (name: string, enabled: boolean) => Promise<void>;
      addMod: () => Promise<{ ok: boolean; count?: number; reason?: string }>;
      removeMod: (name: string) => Promise<void>;
    };
  }
}
