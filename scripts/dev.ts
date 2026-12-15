/** Dev server with hot reload. Serves the editor at / and the embed page at /embed.html, as on GitHub Pages. */
import editor from '../src/index.html';
import embed from '../src/embed.html';

const server = Bun.serve({
  development: { console: true, hmr: true },
  routes: {
    '/': editor,
    '/embed.html': embed,
  },
});

console.log(`Editor running at ${server.url.href}`);
