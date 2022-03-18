import Vue from 'vue';
import animate from 'animate.css';
import '@/components/index';
import validate from '@/common/js/validate';
Vue.prototype.$validate = validate;
Vue.use(animate);
