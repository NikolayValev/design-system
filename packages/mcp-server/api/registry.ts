import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildRegistryIndex, buildRegistryItem } from '../src/registry/shadcn.js';
import { sendJson } from './_lib/site.js';

/*
 * The shadcn registry.
 *
 *   /r/registry.json   every item, without file contents
 *   /r/<item>.json     one item, ready for `npx shadcn add`
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const requested = (url.searchParams.get('name') ?? url.pathname.replace(/^\/(?:api\/registry|r)\/?/, ''))
    .replace(/\.json$/, '');

  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('cache-control', 'public, max-age=300, s-maxage=3600');

  if (!requested || requested === 'registry' || requested === 'index') {
    sendJson(res, await buildRegistryIndex());
    return;
  }

  if (!/^[a-z0-9-]+$/.test(requested)) {
    sendJson(res, { error: 'Item names are lowercase letters, digits and dashes.' }, 400);
    return;
  }

  const item = await buildRegistryItem(requested);
  if (!item) {
    sendJson(res, { error: `No registry item named "${requested}". See /r/registry.json.` }, 404);
    return;
  }
  sendJson(res, item);
}
