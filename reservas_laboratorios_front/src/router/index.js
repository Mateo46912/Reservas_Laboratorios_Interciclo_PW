
import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../Views/LoginView.vue'
import EstudianteView from '../Views/EstudiantesView.vue'
import AdminView from '../Views/AdministradorView.vue'
import DocenteView from '../Views/DocenteView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      component: LoginView,
    },
    {
      path: '/estudiante',
      component: EstudianteView,
    },
    {
      path: '/admin',
      component: AdminView,
    },
    {
      path: '/docente',
      component: DocenteView,
    },
  ],
})

export default router
