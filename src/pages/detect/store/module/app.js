/**
 *app存储模块
 *@author chenguang
 *@date 2021-06-14
 */
export default {
  state: {
    systemTitle: '样板系统', // 系统标题
    personalMsg: {}, // 个人信息
    isCollapse: false, // 是否折叠菜单
    workbench: '/detect/index',
    tabItems: [],
    activeTab: null
  },
  mutations: {
    SET_COLLAPSE: (state, value) => {
      state.isCollapse = value;
    },
    SET_USER_MSG: (state, value) => {
      state.personalMsg = value;
    },
    SET_WORKBENCH_PATH: (state, value) => {
      state.workbench = value;
    }
  },
  actions: {
    addTab ({ state, dispatch, commit }, tab) {
      if (tab.path === state.workbench) {
        return;
      }

      if (state.tabItems.some(v => v.path === tab.path)) {
        dispatch('setActiveTab', tab.path);
        return;
      }

      state.tabItems.push(tab);
      dispatch('setActiveTab', tab.path);
    },
    removeTab ({ state }, { path, type }) {
      if (type === 'all') {
        state.tabItems = [];
      } else if (type === 'others') {
        state.tabItems = state.tabItems.filter(tab => tab.path === path);
      } else {
        const index = state.tabItems.findIndex(tab => tab.path === path);

        state.tabItems.splice(index, 1);
      }
    },
    setActiveTab ({ state }, path) {
      state.activeTab = path;
    },
    setWorkplacePath ({ state }, path) {
      state.workplace = path;
    }
  },
  getters: {}
};
