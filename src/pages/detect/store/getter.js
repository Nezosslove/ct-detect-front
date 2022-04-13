const getters = {
  systemTitle: state => state.app.systemTitle,
  personalMsg: state => state.app.personalMsg,
  addRouters: state => state.router.addRouters,
  menu: state => state.menu.menu,
  isCollapse: state => state.app.isCollapse,
  tabItems: state => state.app.tabItems,
  workplace: state => state.app.workplace,
  activeTab: state => state.app.activeTab
};
export default getters;
