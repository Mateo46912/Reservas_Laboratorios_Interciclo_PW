<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const notificaciones_obtenidas = ref([])
const mensaje_error = ref('')

async function obtener_notificaciones() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_notificaciones', {
      credentials: 'include',
    })

    const datos_notificaciones = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_notificaciones.mensaje
      return
    }

    mensaje_error.value = ''
    notificaciones_obtenidas.value = datos_notificaciones
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor'
  }
}

onMounted(() => {
  obtener_notificaciones()
})

async function marcar_como_leida(notificacion) {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/marcar_notificacion_leida', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        id: notificacion.not_id,
      }),
    })

    const datos_respuesta = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_respuesta.mensaje
      return
    }

    mensaje_error.value = ''
    obtener_notificaciones()
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor'
  }
}

function mostrar_fecha_bien(fecha) {
  return new Date(fecha.replace(' ', 'T') + 'Z').toLocaleString('es-EC', {
    timeZone: 'America/Guayaquil',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}
</script>

<template>
  <main>
    <h1>Notificaciones</h1>

    <button type="button" @click="router.back()">Volver</button>

    <section>
      <h2>Notificaciones recibidas</h2>

      <p v-if="mensaje_error" class="mensaje-error">{{ mensaje_error }}</p>

      <p v-if="notificaciones_obtenidas.length === 0 && !mensaje_error">No tiene notificaciones.</p>

      <table v-else-if="notificaciones_obtenidas.length > 0">
        <thead>
          <tr>
            <th scope="col">Mensaje</th>
            <th scope="col">Tipo</th>
            <th scope="col">Fecha</th>
            <th scope="col">Acción</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="notificacion in notificaciones_obtenidas" :key="notificacion.not_id">
            <td>{{ notificacion.not_mensaje }}</td>
            <td>{{ notificacion.not_tipo }}</td>
            <td>{{ mostrar_fecha_bien(notificacion.not_fecha) }}</td>
            <td>
              <button
                type="button"
                @click="marcar_como_leida(notificacion)"
                :disabled="notificacion.not_leida === 1"
              >
                {{ notificacion.not_leida === 1 ? 'Leída' : 'Marcar como leída' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
