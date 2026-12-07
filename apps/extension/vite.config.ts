import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import { defineConfig, loadEnv } from 'vite';
import { createManifest } from './manifest.config';
import { extensionEnvironment, isLocalMode } from './src/build-environment';

export default defineConfig(({ command, mode }) => {
  const environment = loadEnv(mode, '../..', 'VITE_');
  const { apiUrl, appUrl } = extensionEnvironment(mode, environment);

  return {
    envDir: '../..',
    plugins: [
      react(),
      crx({
        manifest: createManifest({
          apiOrigin: new URL(apiUrl).origin,
          appUrl,
          local: isLocalMode(mode),
        }),
      }),
    ],
    // The dev server (CRXJS) writes a loader that only works while Vite runs on :5173. Keep it out of
    // `dist`/`dist-production` so a folder loaded with "Load unpacked" is always a self-contained build.
    build: {
      outDir: command === 'serve' ? 'dist-dev' : mode === 'production' ? 'dist-production' : 'dist',
      emptyOutDir: true,
    },
  };
});
