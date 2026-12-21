/*
 * Serves the portal's HTML pages locally, routed the way vercel.json routes them
 * in production, so a browser test can load them without `vercel dev`.
 * Only the page handlers are served; /mcp and /storybook are left out.
 *
 *   pnpm --filter @nikolayvalev/design-system-mcp serve:portal   (port 4321)
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Handler = (req: unknown, res: unknown) => unknown;
type Route = { source: string; destination: string };

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8')) as {
  rewrites: Route[];
};
const SKIP = new Set(['/api/mcp', '/api/storybook']);
const routes = new Map(
  config.rewrites
    .filter(route => !route.source.includes(':') && !SKIP.has(route.destination))
    .map(route => [route.source, route.destination]),
);

const port = Number(process.env.PORT ?? 4321);

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  // Static images for the home page's device showcase, as Vercel serves them.
  const asset = /^\/showcase\/[a-z0-9_-]+\.jpg$/.test(pathname) ? join(root, pathname) : null;
  if (asset && existsSync(asset)) {
    res.setHeader('content-type', 'image/jpeg');
    res.end(readFileSync(asset));
    return;
  }
  const destination = routes.get(pathname);
  if (!destination) {
    res.statusCode = 404;
    res.end('Not found');
    return;
  }
  try {
    const file = pathToFileURL(join(root, `${destination}.ts`)).href;
    const mod = (await import(file)) as { default: Handler };
    await mod.default(req, res);
  } catch (error) {
    res.statusCode = 500;
    res.end(error instanceof Error ? error.stack : String(error));
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Portal on http://127.0.0.1:${port} (${[...routes.keys()].join(', ')})`);
});
