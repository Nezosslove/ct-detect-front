/**
 *app存储模块
 *@author chenguang
 *@date 2021-06-14
 */
export default {
  state: {
    systemTitle: '样板系统', // 系统标题
    personalMsg: {}, // 个人信息
    isCollapse: false // 是否折叠菜单
  },
  mutations: {
    SET_COLLAPSE: (state, value) => {
      state.isCollapse = value;
    },
    SET_USER_MSG: (state, value) => {
      state.personalMsg = value;
    }
  },
  actions: {},
  getters: {}
};
