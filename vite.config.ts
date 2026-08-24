import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/craftique/',
    appType: 'mpa' as const,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      open: true,
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          login: path.resolve(__dirname, 'login.html'),
          signup: path.resolve(__dirname, 'signup.html'),
          explore: path.resolve(__dirname, 'explore.html'),
          about: path.resolve(__dirname, 'about.html'),
          homeowner: path.resolve(__dirname, 'homeowner/index.html'),
          builder: path.resolve(__dirname, 'builder/index.html'),
          professional: path.resolve(__dirname, 'professional/index.html'),
        },
      },
    },
  };
});
