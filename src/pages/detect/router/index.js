import Vue from 'vue';
import VueRouter from 'vue-router';
import store from '@/pages/detect/store/index';
import menuApi from '@/api/back/menu/index';
import userApi from '@/api/back/user/index';
import { getToken, getRefreshToken } from '@/common/js/auth';
import SimpleLayout from '../layout/SimpleLayout';
import AppsCenter from '../pages/apps-center';
import { camelize } from '@/common/js/shared';
import storage from '@/common/js/storage';

Vue.use(VueRouter);

const routes = [
  {
    path: '/detect',
    name: 'AppsCenter',
    redirect: '/detect/apps_center',
    component: SimpleLayout,
    children: [
      {
        path: '/detect/apps_center',
        name: 'Apps',
        component: AppsCenter
      }
    ]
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
      let code;

      if (to && to.query && to.query.code) {
        code = to.query.code;
        storage.set('cur_sys_code', code, false);
      } else {
        const codes = storage.get('sys_codes');
        code = storage.get('cur_sys_code');

        if (!code && codes) {
          if (to && to.path) {
            const segments = to.path.split('/');

            segments.forEach((v) => {
              /** m_开头表示系统标识 即code值 */
              if (/^m_/.test(v)) {
                code = camelize(v.slice(2));
              }
            });
          }

          const res = codes.split('|').find(v => v === code);

          if (!res) {
            code = null;
          }
        }
      }

      userApi.userMsg({}).then(({ data }) => {
        store.commit('SET_USER_MSG', data.data);
      });

      if (code) {
        menuApi.listMenu({ code }).then(({ data }) => {
          if (data.code !== 200) {
            next('/detect/apps_center');
          }

          const { list = [] } = data.data || {};

          store.commit('SET_MENUS', JSON.parse(JSON.stringify(list))); // 设置左侧菜单数据
          store.commit('SET_ROUTERS', [renderRoute(setChildrenRoute(JSON.parse(JSON.stringify(list))))]);
        });
      } else {
        if (to && to.path && !to.path.includes('/detect/apps_center')) {
          next('/detect/apps_center');
        }
      }
    } else { // 直接跳转
      next();
    }
  } else { // 令牌过期
    storage.clear('cur_sys_code');
    storage.clear('sys_codes');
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
  let systemMenu = {}; // 系统菜单

  for (const Pmenu of list) { // 查询子系统类型的菜单
    if (Pmenu.type === '1') { // 子系统需要再添加一层重定向路由至首页
      Pmenu.children = [];
      Pmenu.redirect = Pmenu.redirect ? Pmenu.redirect : '';

      const index = {
        router: `${Pmenu.redirect}`,
        component: '/home/index',
        name: '工作台',
        type: 'module'
      };

      /** 设置工作台入口 */
      store.commit('SET_WORKBENCH_PATH', Pmenu.redirect);

      Pmenu.children.push(index);
      systemMenu = Pmenu;
      break;
    }
  }

  for (const childrenMenu of list) { // 路由全部只设二级 -> /子系统/具体模块
    if (systemMenu.id !== childrenMenu.id && childrenMenu.component) {
      systemMenu.children.push(childrenMenu);
    }
  }

  return systemMenu;
}
/**
 * 渲染路由
 * @author chenguang
 * @date 2020/8/8
 */
function renderRoute (root) {
  let route = {
    path: root.router ? root.router : `/${root.id}`,
    name: root.name,
    component: (resolve) => require([`@/pages/detect/pages${root.component}`], resolve),
    meta: {
      keepAlive: root.keepalived === 1
    }
  };

  if (root.redirect) {
    route.redirect = root.redirect;
  }

  route.children = [];

  if (root.children) {
    for (const menu of root.children) {
      route.children.push(renderRoute(menu));
    }
  }

  if (route.children.length === 0) {
    const { children, ...obj } = route;
    route = obj;
  }

  return route;
}

export default router;
