import Vue from 'vue';
import VueRouter from 'vue-router';

Vue.use(VueRouter);

const routes = [
  {
    path: '/',
    name: 'login',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'loginHome',
    component: () => import('@/pages/login/App'),
    redirect: '/login/index',
    children: [
      {
        path: '/login/index',
        name: 'loginPage',
        component: () => import('@/pages/login/pages/login/index.vue')
      }
    ]

  }
];

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
});

export default router;
