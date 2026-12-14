import type { Core } from '@strapi/strapi';

const SUPER_ADMIN_CODE = 'strapi-super-admin';

type AdminUser = {
  id: number;
};

type AdminUserService = {
  findOneByEmail: (email: string) => Promise<AdminUser | null>;
  create: (attributes: {
    email: string;
    password: string;
    isActive: boolean;
    registrationToken: null;
    roles: number[];
  }) => Promise<unknown>;
  updateById: (
    id: number,
    attributes: { password: string; isActive: boolean }
  ) => Promise<unknown>;
};

async function ensureInitialAdmin (strapi: Core.Strapi) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) return;
  if (!email || !password) {
    strapi.log.warn(
      'ADMIN_EMAIL and ADMIN_PASSWORD must both be set to create the initial admin.'
    );
    return;
  }

  const userService = strapi.service('admin::user') as AdminUserService;
  const existing = await userService.findOneByEmail(email);
  if (existing) {
    await userService.updateById(existing.id, { password, isActive: true });
    strapi.log.info(`Initial admin password set for ${email}`);
    return;
  }

  const superAdminRole = await strapi.db.query('admin::role').findOne({
    where: { code: SUPER_ADMIN_CODE },
  });
  if (!superAdminRole) {
    strapi.log.error('Cannot create initial admin: super admin role is missing.');
    return;
  }

  await userService.create({
    email,
    password,
    isActive: true,
    registrationToken: null,
    roles: [superAdminRole.id],
  });
  strapi.log.info(`Initial admin created for ${email}`);
}

export default {
  register () {},

  async bootstrap ({ strapi }: { strapi: Core.Strapi }) {
    await ensureInitialAdmin(strapi);
  },
};
