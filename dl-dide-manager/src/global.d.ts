export {};

// Extend the Window interface to include the api property
declare global {
  interface Window {
    api: { selectFolder: () => Promise<string | null> };
  }
}
