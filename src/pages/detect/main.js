import Vue from 'vue';
import App from './App.vue';
import '@/common/js/main';
import './css/index.scss';
import router from './router';
import store from './store';
import '@/common/core/main';
import { ActionTypes } from '@/constant/ActionTypes';
import Authorized from '@/components/Authorized';

Vue.component('Authorized', Authorized);

Vue.config.productionTip = false;

Vue.prototype.$ActionTypes = ActionTypes;

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#detect');
