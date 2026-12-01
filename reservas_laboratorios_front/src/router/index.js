import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../Views/LoginView.vue'
import EstudianteView from '../Views/EstudiantesView.vue'
import DocenteView from '../Views/DocenteView.vue'
import Adm_UsuariosView from '../Views/Adm_UsuariosView.vue'
import Adm_EquiposView from '../Views/Adm_EquiposView.vue'
import AdministradorView from '../Views/AdministradorView.vue'
import Adm_IncidenciasView from '../Views/Adm_IncidenciasView.vue'
import Adm_LaboratoriosView from '../Views/Adm_LaboratoriosView.vue'
import Est_ReservasView from '../Views/Est_ReservasView.vue'
import Est_Historial_ReservasView from '../Views/Est_Historial_ReservasView.vue'
import Adm_Est_Doc_NotificacionesView from '../Views/Adm_Est_Doc_NotificacionesView.vue'
import Adm_HorariosView from '../Views/Adm_HorariosView.vue'
import Adm_BloqueosView from '../Views/Adm_BloqueosView.vue'
import Adm_CalendarioView from '../Views/Adm_CalendarioView.vue'
import Adm_DisponibilidadView from '../Views/Adm_DisponibilidadView.vue'
import Doc_ReservasView from '../Views/Doc_ReservasView.vue'
import Adm_SolicitudesView from '../Views/Adm_SolicitudesView.vue'
import Doc_Historial_ReservasView from '../Views/Doc_Historial_ReservasView.vue'
import Adm_ReportesView from '../Views/Adm_ReportesView.vue'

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
      meta: { rol: 'E' },
    },
    {
      path: '/admin',
      component: AdministradorView,
      meta: { rol: 'A' },
    },
    {
      path: '/docente',
      component: DocenteView,
      meta: { rol: 'D' },
    },
    {
      path: '/admin/usuarios',
      component: Adm_UsuariosView,
      meta: { rol: 'A' },
    },
    {
      path: '/admin/equipos',
      component: Adm_EquiposView,
      meta: { rol: 'A' },
    },
    {
      path: '/admin/incidencias',
      component: Adm_IncidenciasView,
      meta: { rol: 'A' },
    },
    {
      path: '/admin/laboratorios',
      component: Adm_LaboratoriosView,
      meta: { rol: 'A' },
    },
    {
      path: '/estudiante/reservas',
      component: Est_ReservasView,
      meta: { rol: 'E' },
    },

    {
      path: '/admin/horarios',
      component: Adm_HorariosView,
      meta: { rol: 'A' },
    },

    {
      path: '/admin/bloqueos',
      component: Adm_BloqueosView,
      meta: { rol: 'A' },
    },

    {
      path: '/admin/calendario',
      component: Adm_CalendarioView,
      meta: { rol: 'A' },
    },

    {
      path: '/admin/disponibilidad',
      component: Adm_DisponibilidadView,
      meta: { rol: 'A' },
    },

    {
      path: '/docente/reservas',
      component: Doc_ReservasView,
      meta: { rol: 'D' },
    },

    {
      path: '/admin/solicitudes',
      component: Adm_SolicitudesView,
      meta: { rol: 'A' },
    },

    {
      path: '/admin/reportes',
      component: Adm_ReportesView,
      meta: { rol: 'A' },
    },

    {
      path: '/docente/historial',
      component: Doc_Historial_ReservasView,
      meta: { rol: 'D' },
    },

    {
      path: '/estudiante/historial',
      component: Est_Historial_ReservasView,
      meta: { rol: 'E' },
    },

    {
      path: '/notificaciones',
      component: Adm_Est_Doc_NotificacionesView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach(async (to) => {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/sesion', {
      credentials: 'include',
    })

    if (!respuesta.ok) {
      if (to.meta.rol) {
        return '/login'
      }

      return true
    }

    const respuesta_rol = await respuesta.json()

    const rol_obtenido_actual = respuesta_rol.rol
    const rol_necesario_url = to.meta.rol

    if (to.path === '/login') {
      if (rol_obtenido_actual === 'A') {
        return '/admin'
      }

      if (rol_obtenido_actual === 'D') {
        return '/docente'
      }

      if (rol_obtenido_actual === 'E') {
        return '/estudiante'
      }

      return true
    }

    if (rol_necesario_url && rol_obtenido_actual !== rol_necesario_url) {
      if (rol_obtenido_actual === 'A') {
        return '/admin'
      }

      if (rol_obtenido_actual === 'D') {
        return '/docente'
      }

      if (rol_obtenido_actual === 'E') {
        return '/estudiante'
      }

      return '/login'
    }

    return true
  } catch (error) {
    if (to.meta.rol) {
      return '/login'
    }

    return true
  }
})

export default router
