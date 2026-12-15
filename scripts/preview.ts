/**
 * Serves dist/ under /iframe-map-generator/, the same sub-path GitHub Pages uses,
 * to check a production build locally. Run `bun run build` first.
 */
import path from 'node:path';

const BASE = '/iframe-map-generator/';
const DIST = path.resolve('dist');
const server = Bun.serve({
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith(BASE)) {
      return Response.redirect(BASE, 302);
    }
    const relative = pathname.slice(BASE.length) || 'index.html';
    const filePath = path.join(DIST, relative);
    if (!filePath.startsWith(DIST + path.sep)) {
      return new Response('Not found', { status: 404 });
    }
    const file = Bun.file(filePath);
    return (await file.exists()) ? new Response(file) : new Response('Not found', { status: 404 });
  },
});

console.log(`Preview running at ${new URL(BASE, server.url).href}`);
