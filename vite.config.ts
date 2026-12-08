import path from 'path';
import {defineConfig, Plugin} from 'vite';
import react from '@vitejs/plugin-react';

function legacyReactRedirect(): Plugin {
  return {
    name: 'legacy-react-redirect',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0];
        if (url === '/' || url === '/craftique') {
          res.writeHead(302, { Location: '/craftique/' });
          res.end();
          return;
        }
        if (url && (url === '/craftique/react' || url.startsWith('/craftique/react/') || url === '/craftique/react.html')) {
          let target = '/craftique/index.html';
          if (url.includes('/explore')) target = '/craftique/explore.html';
          else if (url.includes('/login')) target = '/craftique/login.html';
          else if (url.includes('/signup')) target = '/craftique/signup.html';
          else if (url.includes('/about')) target = '/craftique/about.html';
          res.writeHead(302, { Location: target });
          res.end();
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/craftique/',
    appType: 'mpa' as const,
    plugins: [react(), legacyReactRedirect()],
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
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/axios')) {
              return 'http-vendor';
            }
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
        },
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
