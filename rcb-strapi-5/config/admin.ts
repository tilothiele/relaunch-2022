import type { Core } from '@strapi/strapi';

function clientOrigin (raw: string): string {
  try {
    return new URL(raw).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

function normalizeSecret (value: string): string {
  const trimmed = value.trim();
  const quoted =
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
    || (trimmed.startsWith('"') && trimmed.endsWith('"'));
  return quoted ? trimmed.slice(1, -1).trim() : trimmed;
}

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => {
  const previewSecret = normalizeSecret(env('PREVIEW_SECRET', ''));
  const clientUrl = clientOrigin(env('CLIENT_URL', 'http://localhost:3000'));

  return {
    auth: {
      secret: env('ADMIN_JWT_SECRET')!,
    },
    apiToken: {
      salt: env('API_TOKEN_SALT')!,
    },
    transfer: {
      token: {
        salt: env('TRANSFER_TOKEN_SALT')!,
      },
    },
    secrets: {
      encryptionKey: env('ENCRYPTION_KEY')!,
    },
    flags: {
      nps: env.bool('FLAG_NPS', true),
      promoteEE: env.bool('FLAG_PROMOTE_EE', true),
      docLinks: env.bool('FLAG_DOC_LINKS', true),
    },
    preview: {
      enabled: previewSecret.length > 0,
      config: {
        allowedOrigins: [clientUrl],
        async handler (uid, { documentId, status }) {
          if (uid !== 'api::page.page' || !previewSecret) return null;

          const strapi = (globalThis as { strapi?: Core.Strapi }).strapi;
          if (!strapi) return null;

          const publication = status === 'published' ? 'published' : 'draft';
          const document = await strapi.documents('api::page.page').findOne({
            documentId,
            status: publication,
          });
          const slug = document?.slug;
          if (!slug) return null;

          const pathname = slug === 'home' ? '/' : `/${slug}`;
          const params = new URLSearchParams({
            url: pathname,
            secret: previewSecret,
            status: publication,
          });
          return `${clientUrl}/api/preview?${params.toString()}`;
        },
      },
    },
  };
};

export default config;
