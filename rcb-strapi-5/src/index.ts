import type { Core } from '@strapi/strapi';

type AdminUserService = {
  exists: () => Promise<boolean>;
  createFirstAdmin: (attributes: {
    email: string;
    password: string;
  }) => Promise<unknown>;
};

async function ensureInitialAdmin (strapi: Core.Strapi) {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) return;
  if (!email || !password) {
    strapi.log.warn(
      'ADMIN_EMAIL and ADMIN_PASSWORD must both be set to create the initial admin.'
    );
    return;
  }

  const userService = strapi.service('admin::user') as AdminUserService;
  if (await userService.exists()) return;

  await userService.createFirstAdmin({ email, password });
  strapi.log.info(`Initial admin created for ${email}`);
}

export default {
  register () {},

  async bootstrap ({ strapi }: { strapi: Core.Strapi }) {
    await ensureInitialAdmin(strapi);
  },
};
