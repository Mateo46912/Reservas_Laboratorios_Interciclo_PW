<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const equipos_obtenidos = ref([])
const mensaje_error = ref('')

const equipo_seleccionado = ref(null)
const codigo_equipo_seleccionado = ref('')

const fecha_reserva = ref('')
const hora_inicio_reserva = ref('')
const hora_fin_reserva = ref('')
const motivo_reserva = ref('')

const mensaje_error_reserva = ref('')

const mostrar_consulta_horarios = ref(false)
const horarios_disponibles = ref([])
const mensaje_error_horarios = ref('')

function abrir_formulario_reserva(equipo) {
  equipo_seleccionado.value = equipo.equ_id
  codigo_equipo_seleccionado.value = equipo.equ_codigo
  mensaje_error_reserva.value = ''

  const dialog_reserva = document.getElementById('dialog_reservar_equipo')
  dialog_reserva.showModal()
}

function cerrar_formulario_reserva() {
  fecha_reserva.value = ''
  hora_inicio_reserva.value = ''
  hora_fin_reserva.value = ''
  motivo_reserva.value = ''
  mensaje_error_reserva.value = ''
  mostrar_consulta_horarios.value = false
  horarios_disponibles.value = []
  mensaje_error_horarios.value = ''

  const dialog_reserva = document.getElementById('dialog_reservar_equipo')
  dialog_reserva.close()
}

async function obtener_equipos_disponibles() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_equipos_disponibles', {
      credentials: 'include',
    })

    const datos_equipos = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_equipos.mensaje
      return
    }

    mensaje_error.value = ''
    equipos_obtenidos.value = datos_equipos
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener los equipos disponibles'
  }
}

onMounted(() => {
  obtener_equipos_disponibles()
})

async function crear_reserva_equipo() {
  try {
    const respuesta_reserva = await fetch('http://localhost:3000/reservas/crear_reserva_equipo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        equipo_id: equipo_seleccionado.value,
        fecha: fecha_reserva.value,
        hora_inicio: hora_inicio_reserva.value,
        hora_fin: hora_fin_reserva.value,
        motivo: motivo_reserva.value,
      }),
    })

    const datos_respuesta = await respuesta_reserva.json()

    if (!respuesta_reserva.ok) {
      mensaje_error_reserva.value = datos_respuesta.mensaje
      mostrar_consulta_horarios.value = datos_respuesta.codigo === 'HORARIO_OCUPADO'
      return
    }

    cerrar_formulario_reserva()
    obtener_equipos_disponibles()
  } catch (error) {
    mensaje_error_reserva.value = 'No se pudo conectar con el servidor para registrar la reserva'
  }
}

async function consultar_horarios_disponibles() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/consultar_horarios_disponibles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        equipo_id: equipo_seleccionado.value,
        fecha: fecha_reserva.value,
      }),
    })

    const datos_horarios = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error_horarios.value = datos_horarios.mensaje
      return
    }

    mensaje_error_horarios.value = ''
    horarios_disponibles.value = datos_horarios.horarios_disponibles
    if (horarios_disponibles.value.length === 0) {
      mensaje_error_horarios.value = 'No hay horarios disponibles para esa fecha'
    }
  } catch (error) {
    mensaje_error_horarios.value = 'No se pudo conectar con el servidor para consultar los horarios'
  }
}
</script>

<template>
  <main>
    <header>
      <h1>Reservas de equipos</h1>

      <button type="button" @click="router.push('/estudiante')">
        Volver al panel del estudiante
      </button>
    </header>

    <section>
      <h2>Equipos disponibles para reservar</h2>

      <p v-if="mensaje_error" class="mensaje-error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Tipo</th>
            <th scope="col">Laboratorio</th>
            <th scope="col">Estado</th>
            <th scope="col">Acción</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="equipo in equipos_obtenidos" :key="equipo.equ_id">
            <td>{{ equipo.equ_codigo }}</td>
            <td>{{ equipo.equ_tipo }}</td>
            <td>{{ equipo.lab_nombre }}</td>
            <td>{{ equipo.equ_estado }}</td>
            <td>
              <button type="button" @click="abrir_formulario_reserva(equipo)">Reservar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_reservar_equipo" aria-labelledby="titulo_reservar_equipo">
      <h2 id="titulo_reservar_equipo">Reservar equipo</h2>

      <p>Equipo seleccionado: {{ codigo_equipo_seleccionado }}</p>

      <p>Ingrese los datos de la reserva.</p>

      <p v-if="mensaje_error_reserva" class="mensaje-error">
        {{ mensaje_error_reserva }}
      </p>

      <form @submit.prevent="crear_reserva_equipo">
        <label for="fecha_reserva">Fecha de reserva</label>
        <input
        id="fecha_reserva"
        type="date"
        v-model="fecha_reserva"
        @change="horarios_disponibles = []; mensaje_error_horarios = ''"
        required
        />
        <label for="hora_inicio_reserva">Hora de inicio</label>
        <input id="hora_inicio_reserva" type="time" v-model="hora_inicio_reserva" required />

        <label for="hora_fin_reserva">Hora de finalización</label>
        <input id="hora_fin_reserva" type="time" v-model="hora_fin_reserva" required />

        <label for="motivo_reserva">Motivo de la reserva</label>
        <textarea id="motivo_reserva" v-model="motivo_reserva" required></textarea>

        <button type="button" @click="cerrar_formulario_reserva">Cancelar</button>

        <button type="submit">Reservar equipo</button>
      </form>

      <button
        v-if="mostrar_consulta_horarios"
        type="button"
        @click="consultar_horarios_disponibles"
      >
        Consultar horarios disponibles
      </button>

      <p v-if="mensaje_error_horarios" class="mensaje-error">
        {{ mensaje_error_horarios }}
      </p>

      <div v-if="horarios_disponibles.length > 0">
        <p>Horarios disponibles para el {{ fecha_reserva }}:</p>

        <ul>
          <li v-for="horario in horarios_disponibles" :key="horario.inicio">
            {{ horario.inicio }} - {{ horario.fin }}
          </li>
        </ul>
      </div>

      <p v-else-if="mensaje_error_horarios" class="mensaje-error">
        {{ mensaje_error_horarios }}
      </p>
    </dialog>
  </main>
</template>
