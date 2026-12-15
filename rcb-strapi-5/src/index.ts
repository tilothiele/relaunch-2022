import type { Core } from '@strapi/strapi';

const SITE_SETTING_UID = 'api::site-setting.site-setting' as const;

const INITIAL_MENU = {
  items: [
    { href: '/naechster-termin', label: 'Nächster Termin' },
    { href: '/termine', label: 'Termine' },
    { href: '/#blog', label: 'Blog' },
    { href: '/mitglied-werden', label: 'Du möchtest Mitglied werden?' },
    { href: '/#kontakt', label: 'Kontakt' },
    { href: '/intern', label: 'Intern' },
  ],
};

function hasMenuItems (value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (!value || typeof value !== 'object' || !('items' in value)) return false;
  const items = (value as { items?: unknown }).items;
  return Array.isArray(items) && items.length > 0;
}

async function ensureSiteSettingRead (strapi: Core.Strapi) {
  const publicRole = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });
  if (!publicRole) return;

  const action = 'api::site-setting.site-setting.find';
  const existing = await strapi.db
    .query('plugin::users-permissions.permission')
    .findOne({ where: { action, role: publicRole.id } });
  if (existing) return;

  await strapi.db.query('plugin::users-permissions.permission').create({
    data: { action, role: publicRole.id },
  });
}

async function ensureInitialMenu (strapi: Core.Strapi) {
  const existing = await strapi.documents(SITE_SETTING_UID).findMany({ limit: 1 });
  const current = existing[0];
  if (!current) {
    await strapi.documents(SITE_SETTING_UID).create({
      data: { Menu: INITIAL_MENU },
    });
    return;
  }
  if (hasMenuItems(current.Menu)) return;
  await strapi.documents(SITE_SETTING_UID).update({
    documentId: current.documentId,
    data: { Menu: INITIAL_MENU },
  });
}

async function ensureSiteSettings (strapi: Core.Strapi) {
  try {
    await ensureSiteSettingRead(strapi);
    await ensureInitialMenu(strapi);
  } catch (error) {
    strapi.log.error('SiteSettings konnten nicht initialisiert werden.');
    strapi.log.error(error);
  }
}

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
    await ensureSiteSettings(strapi);
  },
};
