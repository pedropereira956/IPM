import { createRouter, createWebHistory } from 'vue-router';

import Login from '../views/Login.vue';
import Registo from '../views/Registo.vue';
import ExploreCidades from '../views/ExploreCidades.vue';
import Dashboard from '../views/Dashboard.vue';
import CompareSelection from '../views/CompareSelection.vue';
import CompareView from '../views/CompareView.vue';
import CasosEmblematicos from '../views/CasosEmblematicos.vue';
import Tendencias from '../views/Tendencias.vue';
import AnaliseTemporal from '../views/AnaliseTemporal.vue';


const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  { path: '/registo', name: 'Registo', component: Registo },
  { path: '/explore', name: 'Explore', component: ExploreCidades },
  { 
    path: '/dashboard/:cidade', 
    name: 'Dashboard', 
    component: Dashboard, 
    props: true 
  },

  // Comparação
  {
    path: '/compare-select/:originId',
    name: 'CompareSelection',
    component: CompareSelection
  },
  {
    path: '/compare/:originId/:targetId',
    name: 'CompareView',
    component: CompareView,
    props: true
  },

  // Casos Emblemáticos
  {
    path: '/casos/:cityId',
    name: 'CasosEmblematicos',
    component: CasosEmblematicos,
    props: true
  }, 

  // Tendências
  {
    path: '/tendencias/:cityId',
    name: 'Tendencias',
    component: Tendencias,
    props: true
  },

  // Análise Temporal
  {
  path: '/analise/:cityId',
  name: 'AnaliseTemporal',
  component: AnaliseTemporal,
  props: true
}
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;