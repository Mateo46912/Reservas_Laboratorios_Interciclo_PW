<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const horarios_obtenidos = ref([])
const mensaje_error = ref('')
const laboratorios_obtenidos = ref([])

const laboratorio_horario = ref('')
const dia_horario = ref('')
const hora_inicio = ref('')
const hora_fin = ref('')
const mensaje_error_crear = ref('')

const horario_seleccionado = ref(null)

const laboratorio_horario_actualizar = ref('')
const dia_horario_actualizar = ref('')
const hora_inicio_actualizar = ref('')
const hora_fin_actualizar = ref('')
const mensaje_error_actualizar = ref('')

const horario_seleccionado_eliminar = ref(null)
const mensaje_error_eliminar = ref('')

const dias_semana = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
]

function abrir_formulario_crear() {
  mensaje_error_crear.value = ''

  const dialog_crear = document.getElementById('dialog_crear_horario')
  dialog_crear.showModal()
}

function cerrar_formulario_crear() {
  const dialog_crear = document.getElementById('dialog_crear_horario')
  dialog_crear.close()
}

function abrir_formulario_actualizar(horario) {
  horario_seleccionado.value = horario.hor_id

  laboratorio_horario_actualizar.value = horario.lab_id
  dia_horario_actualizar.value = horario.hor_dia
  hora_inicio_actualizar.value = horario.hor_inicio
  hora_fin_actualizar.value = horario.hor_fin
  mensaje_error_actualizar.value = ''

  const dialog_actualizar = document.getElementById('dialog_actualizar_horario')
  dialog_actualizar.showModal()
}

function cerrar_formulario_actualizar() {
  const dialog_actualizar = document.getElementById('dialog_actualizar_horario')
  dialog_actualizar.close()
}

function abrir_formulario_eliminar(horario) {
  horario_seleccionado_eliminar.value = horario.hor_id
  mensaje_error_eliminar.value = ''

  const dialog_eliminar = document.getElementById('dialog_eliminar_horario')
  dialog_eliminar.showModal()
}

function cerrar_formulario_eliminar() {
  const dialog_eliminar = document.getElementById('dialog_eliminar_horario')
  dialog_eliminar.close()
}

async function obtener_horarios() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_horarios', {
      credentials: 'include',
    })

    const datos_horarios = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_horarios.mensaje
      return
    }

    mensaje_error.value = ''
    horarios_obtenidos.value = datos_horarios
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener los horarios'
  }
}

async function obtener_laboratorios() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_laboratorios', {
      credentials: 'include',
    })

    const datos_laboratorios = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_laboratorios.mensaje
      return
    }

    laboratorios_obtenidos.value = datos_laboratorios
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener los laboratorios'
  }
}

onMounted(() => {
  obtener_horarios()
  obtener_laboratorios()
})

async function crear_horario() {
  try {
    const respuesta_crear = await fetch('http://localhost:3000/reservas/crear_horarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        lab_id: Number(laboratorio_horario.value),
        dia: Number(dia_horario.value),
        inicio: hora_inicio.value,
        fin: hora_fin.value,
      }),
    })

    const datos_respuesta = await respuesta_crear.json()

    if (!respuesta_crear.ok) {
      mensaje_error_crear.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_crear.value = ''
    laboratorio_horario.value = ''
    dia_horario.value = ''
    hora_inicio.value = ''
    hora_fin.value = ''

    cerrar_formulario_crear()
    obtener_horarios()
  } catch (error) {
    mensaje_error_crear.value = 'No se pudo conectar con el servidor para crear el horario'
  }
}

async function actualizar_horario() {
  try {
    const respuesta_actualizar = await fetch('http://localhost:3000/reservas/actualizar_horarios', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        id: horario_seleccionado.value,
        lab_id: Number(laboratorio_horario_actualizar.value),
        dia: Number(dia_horario_actualizar.value),
        inicio: hora_inicio_actualizar.value,
        fin: hora_fin_actualizar.value,
      }),
    })

    const datos_respuesta = await respuesta_actualizar.json()

    if (!respuesta_actualizar.ok) {
      mensaje_error_actualizar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_actualizar.value = ''

    cerrar_formulario_actualizar()
    obtener_horarios()
  } catch (error) {
    mensaje_error_actualizar.value = 'No se pudo conectar con el servidor para actualizar el horario'
  }
}

async function eliminar_horario() {
  try {
    const respuesta_eliminar = await fetch('http://localhost:3000/reservas/eliminar_horarios', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        id: horario_seleccionado_eliminar.value,
      }),
    })

    const datos_respuesta = await respuesta_eliminar.json()

    if (!respuesta_eliminar.ok) {
      mensaje_error_eliminar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_eliminar.value = ''

    cerrar_formulario_eliminar()
    obtener_horarios()
  } catch (error) {
    mensaje_error_eliminar.value = 'No se pudo conectar con el servidor para eliminar el horario'
  }
}

</script>

<template>
  <main>
    <header>
      <h1>Gestión de horarios</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>
    </header>

    <section>
      <h2>Horarios registrados</h2>

      <p v-if="mensaje_error" class="mensaje-error">
        {{ mensaje_error }}
      </p>

      <button type="button" @click="abrir_formulario_crear">
        Registrar horario
      </button>
      <table>
        <thead>
          <tr>
            <th scope="col">Laboratorio</th>
            <th scope="col">Día</th>
            <th scope="col">Hora de inicio</th>
            <th scope="col">Hora de finalización</th>
            <th scope="col">Acción</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="horario in horarios_obtenidos" :key="horario.hor_id">
            <td>{{ horario.lab_nombre }}</td>
            <td>{{ dias_semana[horario.hor_dia - 1] }}</td>
            <td>{{ horario.hor_inicio }}</td>
            <td>{{ horario.hor_fin }}</td>
            <td>
              <button type="button" @click="abrir_formulario_actualizar(horario)">
                Actualizar
              </button>

              <button type="button" @click="abrir_formulario_eliminar(horario)">
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_crear_horario" aria-labelledby="titulo_crear_horario">
      <h2 id="titulo_crear_horario">Registrar horario</h2>

      <p v-if="mensaje_error_crear" class="mensaje-error">
        {{ mensaje_error_crear }}
      </p>

      <form @submit.prevent="crear_horario">
        <label for="laboratorio_horario">Laboratorio</label>

        <select id="laboratorio_horario" v-model="laboratorio_horario" required>
          <option value="" disabled>Seleccione un laboratorio</option>

          <option v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id" :value="laboratorio.lab_id">
            {{ laboratorio.lab_nombre }}
          </option>
        </select>

        <label for="dia_horario">Día de la semana</label>

        <select id="dia_horario" v-model="dia_horario" required>
          <option value="" disabled>Seleccione un día</option>

          <option v-for="(dia, indice) in dias_semana" :key="indice" :value="indice + 1">
            {{ dia }}
          </option>
        </select>

        <label for="hora_inicio">Hora de inicio</label>
        <input id="hora_inicio" type="time" v-model="hora_inicio" required />

        <label for="hora_fin">Hora de finalización</label>
        <input id="hora_fin" type="time" v-model="hora_fin" required />

        <button type="button" @click="cerrar_formulario_crear">Cancelar</button>
        <button type="submit">Registrar</button>
      </form>
    </dialog>

    <dialog id="dialog_actualizar_horario" aria-labelledby="titulo_actualizar_horario">
      <h2 id="titulo_actualizar_horario">Actualizar horario</h2>

      <p v-if="mensaje_error_actualizar" class="mensaje-error">
        {{ mensaje_error_actualizar }}
      </p>

      <form @submit.prevent="actualizar_horario">
        <label for="laboratorio_horario_actualizar">Laboratorio</label>

        <select id="laboratorio_horario_actualizar" v-model="laboratorio_horario_actualizar" required>
          <option v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id" :value="laboratorio.lab_id">
            {{ laboratorio.lab_nombre }}
          </option>
        </select>

        <label for="dia_horario_actualizar">Día de la semana</label>

        <select id="dia_horario_actualizar" v-model="dia_horario_actualizar" required>
          <option v-for="(dia, indice) in dias_semana" :key="indice" :value="indice + 1">
            {{ dia }}
          </option>
        </select>

        <label for="hora_inicio_actualizar">Hora de inicio</label>

        <input id="hora_inicio_actualizar" type="time" v-model="hora_inicio_actualizar" required />

        <label for="hora_fin_actualizar">Hora de finalización</label>

        <input id="hora_fin_actualizar" type="time" v-model="hora_fin_actualizar" required />

        <button type="button" @click="cerrar_formulario_actualizar">Cancelar</button>
        <button type="submit">Actualizar</button>
      </form>
    </dialog>

    <dialog id="dialog_eliminar_horario" aria-labelledby="titulo_eliminar_horario">
      <h2 id="titulo_eliminar_horario">Eliminar horario</h2>

      <p v-if="mensaje_error_eliminar" class="mensaje-error">
        {{ mensaje_error_eliminar }}
      </p>

      <p>¿Está seguro de que desea eliminar este horario?</p>

      <form @submit.prevent="eliminar_horario">
        <button type="button" @click="cerrar_formulario_eliminar">Cancelar</button>
        <button type="submit" class="boton-eliminar">Eliminar</button>
      </form>
    </dialog>

  </main>
</template>
