import Vue from 'vue';
import VueRouter from 'vue-router';
import store from '@/pages/detect/store/index';
import menuApi from '@/api/back/menu/index';
import userApi from '@/api/back/user/index';
import { getToken, getRefreshToken } from '@/common/js/auth';

Vue.use(VueRouter);

const routes = [
  {
    path: '/',
    name: 'detectRedirect',
    redirect: '/detect'
  }
];
const systemCode = 'detect';
const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
});
router.beforeEach((to, from, next) => {
  if (getToken() !== undefined || getRefreshToken() !== undefined) { // 认证令牌或者刷新令牌不为空
    if (store.getters.addRouters.length === 0) {
      menuApi.listMenu({ code: systemCode }).then(({ data }) => {
        store.commit('SET_MENUS', data.data.list); // 设置左侧菜单数据
        const root = setChildrenRoute(data.data.list);
        const route = renderRoute(root);
        const routeList = [];
        routeList.push(route);
        store.commit('SET_ROUTERS', routeList);
      });
      userApi.userMsg({}).then(({ data }) => {
        store.commit('SET_USER_MSG', data.data);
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
  let systemMenu = {}; // 系统菜单
  for (const Pmenu of list) { // 查询子系统类型的菜单
    if (Pmenu.type === '1') { // 子系统需要再添加一层重定向路由至首页
      sessionStorage.setItem('currentSubsystemId', Pmenu.id);
      Pmenu.children = [];
      Pmenu.redirect = Pmenu.redirect ? Pmenu.redirect : '';

      const index = {
        router: `${Pmenu.redirect}`,
        component: '/home/index',
        name: '个人工作台',
        type: 'module'
      };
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
  let route = {};
  route = { path: root.router ? root.router : `/${root.id}`, name: root.name, component: (resolve) => require([`@/pages/detect/pages${root.component}`], resolve), meta: { keepAlive: root.keepalived === 1 } };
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
