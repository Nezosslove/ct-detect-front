/**
 *全局mixin
 *@author chenguang
 *@date 2020/12/21 15:52
 */
export default {
  data () {
    return {
      operateBtns: [] // 权限功能按钮编码列表
    };
  },
  methods: {
    /**
     *存储后台返回的权限按钮数据
     *@author chenguang
     *@date 2020/12/22 7:30
     */
    setBtns (data) {
      this.operateBtns = data.data.operateBtn;
    },
    /**
     *停止事件逐级传递
     *@author chenguang
     *@date 2020/12/21 16:25
     */
    stopEvent (evt) {
      evt = evt || window.event;
      if (evt.preventDefault) {
        evt.preventDefault();
        if (window.event) {
          window.event.cancelBubble = true;
        } else {
          evt.stopPropagation();
        }
      } else {
        window.event.returnValue = false;
        if (window.event) {
          window.event.cancelBubble = true;
        } else {
          evt.stopPropagation();
        }
      }
    }
  }
};
