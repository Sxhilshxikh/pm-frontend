import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    watch: {
      ignored: ['**/backend/**'],
    },
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**', '**/backend/**'],
    },
    proxy: {
      '/api': 'http://127.0.0.1:5184',
    },
  },
  preview: {
    proxy: {
      '/api': 'http://127.0.0.1:5184',
    },
  },
});
