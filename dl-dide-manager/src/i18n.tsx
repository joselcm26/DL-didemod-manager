import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

// Español: idioma de referencia. Su forma define el tipo que deben cumplir los demás.
const es = {
  subtitle: 'Edita o añade mods con el juego cerrado.',
  loading: 'Cargando…',
  language: 'Idioma',

  selectPrompt: 'Selecciona la carpeta de instalación del juego.',
  selectButton: 'Elegir carpeta',
  invalidFolder: 'Esa carpeta no parece ser la de Dying Light.',
  folderMissing:
    'No se encuentra el juego en la carpeta guardada. ¿Se ha movido? Selecciona su nueva ubicación.',
  gameFolder: 'Carpeta del juego',

  installPrompt:
    'Faltan archivos necesarios (dide_mod.ini y/o dsound.dll). ¿Quieres instalarlos en la carpeta del juego?',
  installButton: 'Instalar',
  changeFolder: 'Cambiar carpeta',
  installError: 'No se pudieron instalar los archivos: ',

  noMods: 'Todavía no hay mods instalados.',
  addMod: 'Añadir mod (.pak)',
  addError: 'No se pudo añadir el mod: ',
  saveError: 'No se pudo guardar el cambio.',
  deleteTitle: 'Eliminar mod',
  deleteAria: (name: string) => `Eliminar ${name}`,

  autoSort: 'Activados primero',
  autoSortHint:
    'Coloca automáticamente los mods activados al principio de la lista (y del orden de carga).',
  orderHint:
    'El orden de la lista es el orden de carga. Arrastra los mods para cambiarlo.',
  dragTitle: 'Arrastra para reordenar (o usa ↑ ↓)',
  dragAria: (name: string) =>
    `Reordenar ${name}. Usa las flechas arriba y abajo para moverlo.`,
  reorderError: 'No se pudo guardar el nuevo orden.',

  deleteModalTitle: 'Eliminar mod',
  deleteModalBody: (mod: ReactNode) => (
    <>
      Se borrará <strong>{mod}</strong> de la carpeta del juego y se quitará de
      <code> dide_mod.ini</code>. Esta acción no se puede deshacer.
    </>
  ),
  cancel: 'Cancelar',
  delete: 'Eliminar',
  deleteError: 'No se pudo eliminar el mod (¿está el juego abierto?): ',

  about: 'Información',
  aboutTitle: 'Acerca de',
  aboutCreatedBy: (author: ReactNode) => <>Creado por {author}.</>,
  aboutOpenSource:
    'Es un proyecto de código abierto: puedes ver el código, informar de errores o contribuir en el repositorio.',
  close: 'Cerrar',
};

export type Dict = typeof es;

const en: Dict = {
  subtitle: 'Edit or add mods while the game is closed.',
  loading: 'Loading…',
  language: 'Language',

  selectPrompt: "Select the game's installation folder.",
  selectButton: 'Choose folder',
  invalidFolder: "That folder doesn't look like the Dying Light folder.",
  folderMissing:
    "The game can't be found in the saved folder. Has it been moved? Select its new location.",
  gameFolder: 'Game folder',

  installPrompt:
    'Required files are missing (dide_mod.ini and/or dsound.dll). Do you want to install them in the game folder?',
  installButton: 'Install',
  changeFolder: 'Change folder',
  installError: "Couldn't install the files: ",

  noMods: 'No mods installed yet.',
  addMod: 'Add mod (.pak)',
  addError: "Couldn't add the mod: ",
  saveError: "Couldn't save the change.",
  deleteTitle: 'Delete mod',
  deleteAria: (name: string) => `Delete ${name}`,

  autoSort: 'Enabled first',
  autoSortHint:
    'Automatically keeps enabled mods at the top of the list (and of the load order).',
  orderHint: 'The list order is the load order. Drag mods to change it.',
  dragTitle: 'Drag to reorder (or use ↑ ↓)',
  dragAria: (name: string) =>
    `Reorder ${name}. Use the up and down arrow keys to move it.`,
  reorderError: "Couldn't save the new order.",

  deleteModalTitle: 'Delete mod',
  deleteModalBody: (mod: ReactNode) => (
    <>
      <strong>{mod}</strong> will be deleted from the game folder and removed
      from
      <code> dide_mod.ini</code>. This action cannot be undone.
    </>
  ),
  cancel: 'Cancel',
  delete: 'Delete',
  deleteError: "Couldn't delete the mod (is the game running?): ",

  about: 'Information',
  aboutTitle: 'About',
  aboutCreatedBy: (author: ReactNode) => <>Created by {author}.</>,
  aboutOpenSource:
    'This is an open-source project: you can browse the code, report bugs or contribute in the repository.',
  close: 'Close',
};

const dictionaries: Record<Lang, Dict> = { es, en };

const guessLang = (): Lang =>
  navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';

type I18n = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(guessLang);

  // El idioma guardado en config.json manda sobre la suposición inicial
  useEffect(() => {
    window.api.getConfig().then((c) => {
      if (c.language && LANGS.includes(c.language)) setLangState(c.language);
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    window.api.setLanguage(l);
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t: dictionaries[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n debe usarse dentro de <I18nProvider>');
  return ctx;
}
