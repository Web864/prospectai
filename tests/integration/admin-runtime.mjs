import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';

const base = new URL(process.env.PROSPECTAI_INTEGRATION_URL ?? 'http://127.0.0.1:3000');
const database = new URL(process.env.DATABASE_URL);
const localHosts = ['localhost', '127.0.0.1', '[::1]'];
assert.ok(localHosts.includes(base.hostname), 'Use a local production build');
assert.ok(localHosts.includes(database.hostname), 'Use a disposable local PostgreSQL database');
const adminEmail = 'admin-route-test@example.test';
assert.equal(process.env.SITE_ADMIN_EMAILS?.trim().toLowerCase(), adminEmail);
const secret = process.env.SESSION_SECRET;
assert.ok(secret?.length >= 32, 'Use the same SESSION_SECRET as the local server');

const require = createRequire(new URL('../../packages/database/package.json', import.meta.url));
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const id = randomUUID();
const supportMessage = `Synthetic admin route regression ${id}`;
const createdUsers = [];
let supportReference;

async function createSession(email, expiresAt = new Date(Date.now() + 60_000)) {
  const token = randomBytes(32).toString('base64url');
  let user = createdUsers.find((record) => record.email === email);
  if (!user) {
    user = await prisma.user.create({ data: { email, emailVerifiedAt: new Date() } });
    createdUsers.push(user);
  }
  await prisma.authSession.create({
    data: {
      userId: user.id,
      tokenHash: createHash('sha256').update(`${secret}:${token}`).digest('hex'),
      expiresAt,
    },
  });
  return token;
}

async function request(path, token) {
  return fetch(new URL(path, base), {
    redirect: 'manual',
    headers: token ? { cookie: `prospectai_session=${token}` } : {},
  });
}

try {
  assert.equal((await request('/contact')).status, 200);
  const submission = await fetch(new URL('/api/v1/support', base), {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base.origin },
    body: JSON.stringify({ email: adminEmail, topic: 'support', message: supportMessage }),
  });
  assert.equal(submission.status, 201, await submission.clone().text());
  supportReference = (await submission.json()).data.reference;

  const admin = await createSession(adminEmail);
  const nonAdmin = await createSession(`member-${id}@example.test`);
  const expired = await createSession(adminEmail, new Date(0));
  const invalid = randomBytes(32).toString('base64url');

  for (const [path, heading] of [
    ['/admin', 'Website content'],
    ['/admin/support', 'Support requests'],
    ['/admin/faq', 'FAQ and chatbot answers'],
  ]) {
    for (const [token, destination] of [
      [undefined, '/login?returnTo=/admin'],
      [nonAdmin, '/admin/denied'],
      [expired, '/admin/denied'],
      [invalid, '/admin/denied'],
    ]) {
      const response = await request(path, token);
      assert.equal(response.status, 307, path);
      assert.equal(
        new URL(response.headers.get('location'), base).href,
        new URL(destination, base).href,
      );
      const html = await response.text();
      assert.ok(!html.includes(`<h1>${heading}</h1>`) && !html.includes(supportMessage), path);
    }
    const response = await request(path, admin);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes(`<h1>${heading}</h1>`), path);
    if (path === '/admin/support') {
      assert.ok(html.includes(supportMessage) && html.includes(supportReference), path);
    }
    console.log(`${path}: signed out, invalid, expired, non-admin and admin passed`);
  }
} finally {
  try {
    if (supportReference) {
      await prisma.auditLog.deleteMany({
        where: { action: 'support.request', resourceId: supportReference },
      });
    }
    if (createdUsers.length) {
      await prisma.user.deleteMany({ where: { id: { in: createdUsers.map(({ id }) => id) } } });
    }
  } finally {
    await prisma.$disconnect();
  }
}
