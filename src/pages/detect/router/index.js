import Vue from 'vue';
import VueRouter from 'vue-router';
import store from '@/pages/detect/store/index';
import menuApi from '@/api/back/menu/index';
import userApi from '@/api/back/user/index';
import { getToken, getRefreshToken } from '@/common/js/auth';
import BasicLayout from '@/pages/detect/layout/BasicLayout';

Vue.use(VueRouter);

const routes = [
  {
    path: '/',
    name: 'detectRedirect',
    redirect: '/detect'
  }
];

const router = new VueRouter({
  mode: 'history',
  base: '/detect/',
  routes
});

router.beforeEach((to, from, next) => {
  if (getToken() !== undefined || getRefreshToken() !== undefined) { // 认证令牌或者刷新令牌不为空
    if (store.getters.addRouters.length === 0) {
      userApi.userMsg({}).then(({ data }) => {
        store.commit('SET_USER_MSG', data.data);
      });

      menuApi.listMenu({ code: 'detect' }).then(({ data }) => {
        const { list = [] } = data.data || {};

        store.commit('SET_MENUS', JSON.parse(JSON.stringify(list))); // 设置左侧菜单数据
        store.commit('SET_ROUTERS', setChildrenRoute(JSON.parse(JSON.stringify(list))));
      });
    } else { // 直接跳转
      next();
    }
  } else { // 令牌过期
    window.open('/login/', '_self');
  }
  next();
});

/**
 * 设置子路由
 * @author chenguang
 * @date 2020/8/8
 */
function setChildrenRoute (list) {
  const array = [];

  const createRoute = node => {
    const route = {
      path: node.router,
      name: node.name,
      meta: {
        keepAlive: node.keepalived === 1
      }
    };

    if (node.component) {
      route.component = (resolve) => require([`@/pages/detect/pages${node.component}`], resolve);
    }

    if (node.redirect) {
      route.redirect = node.redirect;
    }

    return route;
  };

  /** 设置工作台入口 */
  list.push({
    router: '/detect/index',
    component: '/home/index',
    name: '工作台',
    type: 'module'
  });

  list.forEach(item => {
    if (item.router) {
      array.push(createRoute(item));
    }
  });

  return [
    {
      path: '/detect',
      name: 'detect',
      component: BasicLayout,
      children: array
    }
  ];
}

export default router;
