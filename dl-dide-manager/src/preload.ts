// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  selectFolder: (): Promise<string | null> =>
    ipcRenderer.invoke('game:select-folder'),
  getStatus: () => ipcRenderer.invoke('game:status'),
  getGameStatus: (): Promise<any | null> => ipcRenderer.invoke('game:status'),
  installBase: (): Promise<void> => ipcRenderer.invoke('game:install-base'),
  getConfig: (): Promise<any> => ipcRenderer.invoke('config:get'),
  setLanguage: (language: 'es' | 'en'): Promise<void> =>
    ipcRenderer.invoke('config:set-language', language),
  setAutoSort: (autoSort: boolean): Promise<void> =>
    ipcRenderer.invoke('config:set-auto-sort', autoSort),
  reorderMods: (order: string[]): Promise<void> =>
    ipcRenderer.invoke('mods:reorder', order),
  listMods: (): Promise<any[]> => ipcRenderer.invoke('mods:list'),
  setModEnabled: (name: string, enabled: boolean): Promise<void> =>
    ipcRenderer.invoke('mods:set-enabled', name, enabled),
  addMod: (name: string, zipPath: string): Promise<void> =>
    ipcRenderer.invoke('mods:add', name, zipPath),
  removeMod: (name: string) => ipcRenderer.invoke('mods:remove', name),
});
