import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';
import PayrunDetail from '../views/PayrunDetail.vue';
import Archivio from '../views/Archivio.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: Dashboard,
    },
    {
      path: '/payrun/:id',
      name: 'payrun',
      component: PayrunDetail,
      props: true,
    },
    {
      path: '/archivio',
      name: 'archivio',
      component: Archivio,
    },
  ],
});

export default router;
