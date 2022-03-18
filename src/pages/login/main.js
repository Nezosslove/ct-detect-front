import Vue from 'vue';
import App from './App.vue';
import '@/common/js/main';
import router from './router';
import store from './store';
import '@/pages/login/css/index.scss';
Vue.config.productionTip = false;

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#login');
