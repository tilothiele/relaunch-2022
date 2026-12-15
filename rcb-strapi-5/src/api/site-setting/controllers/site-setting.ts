import { createHash, createHmac, timingSafeEqual } from 'crypto';
import type { Core } from '@strapi/strapi';
import { factories } from '@strapi/strapi';

const UID = 'api::site-setting.site-setting' as const;
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;

type PasswordRow = {
  KennwortIntern?: string | null;
};

function sessionSecret (strapi: Core.Strapi): string {
  const keys = strapi.config.get('server.app.keys') as string[] | undefined;
  if (!keys?.length) {
    throw new Error('APP_KEYS fehlt');
  }
  return keys.join('|');
}

function fingerprint (password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

function safeEqual (left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function passwordsMatch (input: string, stored: string): boolean {
  const a = createHash('sha256').update(input).digest();
  const b = createHash('sha256').update(stored).digest();
  return timingSafeEqual(a, b);
}

async function readPassword (strapi: Core.Strapi): Promise<string> {
  const rows = await strapi.db.query(UID).findMany({ limit: 1 });
  const row = rows[0] as PasswordRow | undefined;
  return typeof row?.KennwortIntern === 'string' ? row.KennwortIntern : '';
}

function signSession (password: string, secret: string): string {
  const payload = {
    exp: Date.now() + SESSION_TTL_MS,
    fp: fingerprint(password),
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function readSession (
  token: string,
  secret: string,
): { fp: string } | null {
  if (!token || token.length > 500) return null;
  const dot = token.indexOf('.');
  if (dot <= 0 || dot !== token.lastIndexOf('.')) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  if (!safeEqual(sig, expected)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as { exp?: unknown; fp?: unknown };
    if (typeof payload.exp !== 'number' || typeof payload.fp !== 'string') {
      return null;
    }
    if (payload.exp < Date.now()) return null;
    return { fp: payload.fp };
  } catch {
    return null;
  }
}

export default factories.createCoreController(UID, ({ strapi }) => ({
  async login (ctx) {
    const body = ctx.request.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (!password || password.length > 200) {
      ctx.status = 401;
      ctx.body = { ok: false };
      return;
    }

    try {
      const stored = (await readPassword(strapi)).trim();
      const matches = passwordsMatch(password, stored || ' ');
      if (!stored || !matches) {
        ctx.status = 401;
        ctx.body = { ok: false };
        return;
      }
      ctx.body = {
        ok: true,
        token: signSession(stored, sessionSecret(strapi)),
      };
    } catch (error) {
      strapi.log.error(error);
      ctx.status = 500;
      ctx.body = { ok: false };
    }
  },

  async session (ctx) {
    const header = ctx.get('x-intern-session');
    if (!header) {
      ctx.status = 401;
      ctx.body = { ok: false };
      return;
    }

    try {
      const session = readSession(header, sessionSecret(strapi));
      const stored = (await readPassword(strapi)).trim();
      const current = stored ? fingerprint(stored) : '';
      if (!session || !stored || !safeEqual(session.fp, current)) {
        ctx.status = 401;
        ctx.body = { ok: false };
        return;
      }
      ctx.body = { ok: true };
    } catch (error) {
      strapi.log.error(error);
      ctx.status = 500;
      ctx.body = { ok: false };
    }
  },
}));
