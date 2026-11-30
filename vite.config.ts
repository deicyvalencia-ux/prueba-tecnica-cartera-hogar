/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Agrega la CSP del portal (script-src 'self') solo al build. En desarrollo Vite
 * inyecta un script inline para el recargado en caliente, que esa CSP bloquearía.
 * En producción el portal debería enviarla como encabezado HTTP; la meta etiqueta
 * permite verificar con `npm run preview` que nada depende de scripts externos o inline.
 */
function cspEnBuild(): Plugin {
  return {
    name: 'csp-en-build',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'" />`,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), cspEnBuild()],
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
