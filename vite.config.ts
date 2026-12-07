/// <reference types="vitest/config" />
import basicSsl from '@vitejs/plugin-basic-ssl';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { APPLIKASJON_ID } from './shared/applikasjon.ts';

const ROOT_URL_BACKEND = process.env.ROOT_URL_BACKEND || 'http://juleliste.localhostdev.spk.no:8080';

export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }

  return {
    plugins: [react(), command === 'serve' && mode !== 'test' && basicSsl()],
    define: { __ADA_APP__: JSON.stringify({ applicationId: APPLIKASJON_ID }) },
    envDir: false,
    server: {
      host: process.env.CI ? 'localhost' : 'juleliste.localhostdev.spk.no',
      port: 8090,
      strictPort: true,
      proxy: {
        '^/(admin|api|api-gateway)([/?]|$)': {
          target: ROOT_URL_BACKEND,
          changeOrigin: false,
        },
      },
    },
    resolve: {
      tsconfigPaths: true,
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
              },
              { name: 'vendor', test: /node_modules[\\/]/, tags: ['$initial'] },
            ],
          },
        },
      },
    },
    test: {
      include: ['{app,backend,shared}/**/*.test.{ts,tsx}'],
    },
  };
});
