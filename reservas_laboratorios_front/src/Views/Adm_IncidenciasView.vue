<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const incidencias_obtenidas = ref([])
const mensaje_error = ref('')

const incidencia_seleccionada = ref(null)

const estado_incidencia_actualizar = ref('')
const mensaje_error_actualizar = ref('')

const estado_equipo_actualizar = ref('')

function abrir_formulario_actualizar(incidencia) {
  incidencia_seleccionada.value = incidencia.inc_id
  estado_incidencia_actualizar.value = incidencia.inc_estado
  estado_equipo_actualizar.value = incidencia.equ_estado
  mensaje_error_actualizar.value = ''

  const dialog_actualizar = document.getElementById('dialog_actualizar_incidencia')
  dialog_actualizar.showModal()
}

function cerrar_formulario_actualizar() {
  const dialog_actualizar = document.getElementById('dialog_actualizar_incidencia')
  dialog_actualizar.close()
}

async function obtener_incidencias() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_incidencias', {
      credentials: 'include',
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

async function actualizar_incidencia() {
  try {
    const respuesta_actualizar = await fetch(
      'http://localhost:3000/reservas/actualizar_incidencia',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          id: incidencia_seleccionada.value,
          estado: estado_incidencia_actualizar.value,
          estado_equipo: estado_equipo_actualizar.value,
        }),
      },
    )

    const datos_respuesta = await respuesta_actualizar.json()

    if (!respuesta_actualizar.ok) {
      mensaje_error_actualizar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_actualizar.value = ''

    cerrar_formulario_actualizar()
    obtener_incidencias()
  } catch (error) {
    mensaje_error_actualizar.value =
      'No se pudo conectar con el servidor para actualizar la incidencia'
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
    <header>
      <h1>Gestión de incidencias</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>
    </header>

    <section>
      <h2>Incidencias registradas</h2>

      <p v-if="mensaje_error" class="mensaje-error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Equipo</th>
            <th scope="col">Descripción</th>
            <th scope="col">Prioridad</th>
            <th scope="col">Estado</th>
            <th scope="col">Fecha del reporte</th>
            <th scope="col">Accion</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="incidencia in incidencias_obtenidas" :key="incidencia.inc_id">
            <td>{{ incidencia.usu_nombre }}</td>
            <td>{{ incidencia.equ_codigo }}</td>
            <td>{{ incidencia.inc_descripcion }}</td>
            <td>{{ incidencia.inc_prioridad }}</td>
            <td>{{ incidencia.inc_estado }}</td>
            <td>{{ mostrar_fecha_bien(incidencia.inc_fecha) }}</td>
            <td>
              <button type="button" @click="abrir_formulario_actualizar(incidencia)">
                Actualizar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
    <dialog id="dialog_actualizar_incidencia" aria-labelledby="titulo_actualizar_incidencia">
      <h2 id="titulo_actualizar_incidencia">Actualizar incidencia</h2>

      <p>Seleccione el nuevo estado de la incidencia.</p>

      <p v-if="mensaje_error_actualizar" class="mensaje-error">
        {{ mensaje_error_actualizar }}
      </p>

      <form @submit.prevent="actualizar_incidencia">
        <label for="estado_incidencia_actualizar">Estado de la incidencia</label>

        <select id="estado_incidencia_actualizar" v-model="estado_incidencia_actualizar" required>
          <option value="Pendiente">Pendiente</option>
          <option value="En revisión">En revisión</option>
          <option value="Resuelta">Resuelta</option>
        </select>

        <label for="estado_equipo_actualizar">Estado del equipo:</label>

        <select id="estado_equipo_actualizar" v-model="estado_equipo_actualizar" required>
          <option value="Operativo">Operativo</option>
          <option value="Dañado">Dañado</option>
          <option value="En reparación">En reparación</option>
        </select>

        <button type="button" @click="cerrar_formulario_actualizar">Cancelar</button>

        <button type="submit">Guardar cambios</button>
      </form>
    </dialog>
  </main>
</template>
