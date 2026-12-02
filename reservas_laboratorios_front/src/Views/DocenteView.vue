<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'

const router = useRouter()

const codigo_equipo_incidencia = ref('')
const descripcion_incidencia = ref('')
const prioridad_incidencia = ref('Media')
const mensaje_error_incidencia = ref('')

function abrir_formulario_incidencia() {
  mensaje_error_incidencia.value = ''

  const dialog_incidencia = document.getElementById('dialog_reportar_incidencia')
  dialog_incidencia.showModal()
}

function cerrar_formulario_incidencia() {
  const dialog_incidencia = document.getElementById('dialog_reportar_incidencia')
  dialog_incidencia.close()
}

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

async function reportar_incidencia() {
  try {
    const respuesta_reporte = await fetch('http://localhost:3000/reservas/reportar_incidencia', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        codigo: codigo_equipo_incidencia.value,
        descripcion: descripcion_incidencia.value,
        prioridad: prioridad_incidencia.value,
      }),
    })

    const datos_respuesta = await respuesta_reporte.json()

    if (!respuesta_reporte.ok) {
      mensaje_error_incidencia.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_incidencia.value = ''
    codigo_equipo_incidencia.value = ''
    descripcion_incidencia.value = ''
    prioridad_incidencia.value = 'Media'

    cerrar_formulario_incidencia()
  } catch (error) {
    mensaje_error_incidencia.value =
      'No se pudo conectar con el servidor para reportar la incidencia'
  }
}
</script>

<template>
  <main>
    <header>
      <h1>Panel del Docente</h1>
      <button type="button" @click="cerrar_sesion">Cerrar sesión</button>
    </header>

    <section>
      <h2>Opciones del Docente</h2>

      <button type="button" @click="abrir_formulario_incidencia">Reportar incidencia</button>

      <button type="button" @click="router.push('/docente/reservas')">Reservar laboratorios</button>

      <button type="button" @click="router.push('/docente/historial')">
        Historial de reservas
      </button>

      <button type="button" @click="router.push('/notificaciones')">Ver Notificaciones</button>
    </section>
  </main>
  
  <dialog id="dialog_reportar_incidencia" aria-labelledby="titulo_reportar_incidencia">
    <h2 id="titulo_reportar_incidencia">Reportar incidencia</h2>

    <p>Ingrese los datos del equipo que presenta algún problema.</p>

    <p v-if="mensaje_error_incidencia" class="mensaje-error">
      {{ mensaje_error_incidencia }}
    </p>

    <form @submit.prevent="reportar_incidencia">
      <label for="codigo_equipo_incidencia">Código del equipo</label>
      <input
        id="codigo_equipo_incidencia"
        type="text"
        v-model="codigo_equipo_incidencia"
        required
      />

      <label for="descripcion_incidencia">Descripción del problema</label>
      <textarea id="descripcion_incidencia" v-model="descripcion_incidencia" required></textarea>

      <label for="prioridad_incidencia">Prioridad</label>
      <select id="prioridad_incidencia" v-model="prioridad_incidencia" required>
        <option value="Baja">Baja</option>
        <option value="Media">Media</option>
        <option value="Alta">Alta</option>
      </select>

      <button type="button" @click="cerrar_formulario_incidencia">Cancelar</button>

      <button type="submit">Enviar reporte</button>
    </form>
  </dialog>
</template>
