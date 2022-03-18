import Vue from 'vue';
import App from './App.vue';
import '@/common/js/main';
import './css/index.scss';
import router from './router';
import store from './store';
import '@/pages/detect/layout/index';
import '@/common/core/main';
Vue.config.productionTip = false;

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#detect');
