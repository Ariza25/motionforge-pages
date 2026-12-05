/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEFAULT_PRESET?: string;
  readonly VITE_SHOW_STUDIO_BAR?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
