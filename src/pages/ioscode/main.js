
import Vue from 'vue';
import App from './App.vue';
import '@/common/js/main';
import './css/index.scss';
import router from './router/router.js';
// import '@/common/core/main';
Vue.config.productionTip = false;
new Vue({
  router,
  render: h => h(App)
}).$mount('#ioscode');
