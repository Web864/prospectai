import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { basename } from 'node:path';

const engine = 'libquery_engine-rhel-openssl-3.0.x.so.node';

for (const route of ['admin', 'admin/support', 'admin/faq', 'admin/pages/[id]']) {
  const manifest = new URL(
    `../../apps/web/.next/server/app/${route}/page.js.nft.json`,
    import.meta.url,
  );
  const { files } = JSON.parse(await readFile(manifest, 'utf8'));
  const enginePath = files.find((file) => basename(file) === engine);
  assert.ok(enginePath, `/${route} is missing ${engine} from its deployment trace`);
  await access(new URL(enginePath, manifest));
  console.log(`/${route}: Vercel Prisma engine traced`);
}
