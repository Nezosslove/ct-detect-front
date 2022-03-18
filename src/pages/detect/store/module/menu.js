/**
 *菜单store模块
 *@author chenguang
 *@date 2020/12/24 16:02
 */
export default {
  state: {
    menu: []

  },
  mutations: {
    SET_MENUS: (state, menuList) => {
      const menu = transformAsTree(menuList);
      state.menu = menu.children;
    }
  },
  actions: {},
  getters: {}
};
/**
 *将list转换为树形结构
 *@author chenguang
 *@date 2021-06-14
 */
function transformAsTree (list) {
  let root = {};
  for (const Pmenu of list) {
    Pmenu.children = [];
    for (const Smenu of list) {
      if (Pmenu.id === Smenu.parentId) {
        Pmenu.children.push(Smenu);
      }
    }
  }
  for (const menu of list) {
    if (menu.type === '1') {
      root = menu;
      break;
    }
  }
  return fillTree(root);
}

/**
 *递归封装树
 *@author chenguang
 *@date 2021-06-14
 */
function fillTree (root) {
  let route = { path: root.router ? root.router : '', name: root.name, meta: { title: root.name, icon: root.icon }, id: root.id };
  route.children = [];
  for (const menu of root.children) {
    route.children.push(fillTree(menu));
  }
  if (route.children.length === 0) {
    const { children, ...obj } = route;
    route = obj;
  }
  return route;
}
