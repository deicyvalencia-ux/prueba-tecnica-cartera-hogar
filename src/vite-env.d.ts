/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'false' desactiva la API simulada (MSW). Por defecto está activa. */
  readonly VITE_API_SIMULADA?: string;
}
