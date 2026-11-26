
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const incidencias_obtenidas = ref([])
const mensaje_error = ref('')

async function obtener_incidencias() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_incidencias', {
      credentials: 'include'
    })

    const datos_incidencias = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_incidencias.mensaje
      return
    }

    mensaje_error.value = ''
    incidencias_obtenidas.value = datos_incidencias

  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener las incidencias'
  }
}

onMounted(() => {
  obtener_incidencias()
})
</script>

<template>
  <main>
    <header>
      <h1>Gestión de incidencias</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>
    </header>

    <section>
      <h2>Incidencias registradas</h2>

      <p v-if="mensaje_error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Equipo</th>
            <th scope="col">Descripción</th>
            <th scope="col">Prioridad</th>
            <th scope="col">Estado</th>
            <th scope="col">Fecha del reporte</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="incidencia in incidencias_obtenidas" :key="incidencia.inc_id">
            <td>{{ incidencia.usu_nombre }}</td>
            <td>{{ incidencia.equ_codigo }}</td>
            <td>{{ incidencia.inc_descripcion }}</td>
            <td>{{ incidencia.inc_prioridad }}</td>
            <td>{{ incidencia.inc_estado }}</td>
            <td>{{ incidencia.inc_fecha }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>
