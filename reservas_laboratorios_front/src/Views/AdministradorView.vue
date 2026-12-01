<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

async function cerrar_sesion() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/cerrarSesion', {
      method: 'POST',
      credentials: 'include',
    })

    if (!respuesta.ok) {
      alert('No se pudo cerrar la sesión')
      return
    }

    router.push('/login')
  } catch (error) {
    alert('No se pudo conectar con el servidor')
  }
}
</script>

<template>
  <main>
    <header>
      <h1>Panel del Administrador</h1>

      <button type="button" @click="cerrar_sesion">Cerrar sesión</button>
    </header>

    <section>
      <h2>Administración del sistema</h2>

      <button type="button" @click="router.push('/admin/usuarios')">Gestionar usuarios</button>

      <button type="button" @click="router.push('/admin/equipos')">Gestionar equipos</button>

      <button type="button" @click="router.push('/admin/incidencias')">
        Gestionar incidencias
      </button>

      <button type="button" @click="router.push('/admin/laboratorios')">
        Gestionar laboratorios
      </button>

      <button type="button" @click="router.push('/admin/horarios')">
        Gestionar horarios
      </button>

      <button type="button" @click="router.push('/admin/bloqueos')">
        Gestionar bloqueos
      </button>

      <button type="button" @click="router.push('/admin/calendario')">
        Ver calendario semanal
      </button>

      <button type="button" @click="router.push('/admin/disponibilidad')">
        Consultar disponibilidad
      </button>

      <button type="button" @click="router.push('/admin/solicitudes')">
        Gestionar solicitudes docentes
      </button>

      <button type="button" @click="router.push('/admin/reportes')">
        Ver reportes y estadísticas
      </button>

      <button type="button" @click="router.push('/notificaciones')">Ver Notificaciones</button>
    </section>
  </main>
</template>
