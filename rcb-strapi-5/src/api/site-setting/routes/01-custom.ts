export default {
  routes: [
    {
      method: 'POST',
      path: '/site-setting/login',
      handler: 'site-setting.login',
      config: {
        auth: false,
      },
    },
    {
      method: 'GET',
      path: '/site-setting/session',
      handler: 'site-setting.session',
      config: {
        auth: false,
      },
    },
  ],
};
