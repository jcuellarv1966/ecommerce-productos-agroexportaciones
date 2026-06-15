import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'custom'
  });

  try {
    const { renderToString } = await vite.ssrLoadModule('/node_modules/react-dom/server.js');
    const React = await vite.ssrLoadModule('/node_modules/react/index.js');
    const { MemoryRouter } = await vite.ssrLoadModule('/node_modules/react-router-dom/dist/main.js');
    const HomePage = (await vite.ssrLoadModule('/src/pages/HomePage.jsx')).default;

    console.log('Rendering HomePage...');
    const html = renderToString(
      React.createElement(MemoryRouter, null, 
        React.createElement(HomePage)
      )
    );
    console.log('RENDER SUCCESSFUL! HTML length:', html.length);
  } catch (e) {
    console.error('RENDER ERROR:', e.stack);
  } finally {
    vite.close();
  }
}

run();
