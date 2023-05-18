import Vue from 'vue';
import VueRouter from 'vue-router';
// import loginHome from '@/pages/ioscode/App';
// import ioscode from '@/pages/detect/pages/system/ios_code/index';
Vue.use(VueRouter);

const routes = [
  {
    path: '/ioscode',
    name: 'ioscodeHome',
    component: () => import('@/pages/ioscode/App'),
    redirect: '/ioscode/index',
    children: [
      {
        path: '/ioscode/index',
        name: 'ioscodePage',
        // component: () => import('@/pages/ioscode/pages/ios_code/index.vue')
        component: () => import('@/pages/detect/pages/system/ios_code/index')
      }
    ]
  }
];

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
});
router.beforeEach((to, from, next) => {
  console.log('ioscode_beforeEach', to);
  next();
});
export default router;
