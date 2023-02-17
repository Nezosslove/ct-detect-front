import router from '@/pages/detect/router/index';
/**
 *动态路由store模块
 *@author chenguang
 *@date 2021-06-11
 */
export default {
  state: {
    addRouters: [] // 客户端本地保存的动态路由
  },
  mutations: {
    SET_ROUTERS: (state, routers) => {
      // 动态添加可访问路由表，先添加到vuex，再添加路由，防止router.beforeEach中的二次请求
      state.addRouters = routers;
      router.options.routes = routers;
      console.log(router, router.getRoutes());
      router.addRoutes(routers);
    }
  },
  actions: {},
  getters: {}
};
