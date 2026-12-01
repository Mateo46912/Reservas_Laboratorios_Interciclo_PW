<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const reservas_obtenidas = ref([])
const mensaje_error = ref('')
const mensaje_correcto = ref('')

const reserva_seleccionada = ref(null)
const mensaje_error_cancelar = ref('')
const procesando_cancelacion = ref(false)

function abrir_formulario_cancelar(reserva) {
  reserva_seleccionada.value = reserva.res_id
  mensaje_error_cancelar.value = ''
  mensaje_correcto.value = ''

  const dialog_cancelar = document.getElementById('dialog_cancelar_reserva')
  dialog_cancelar.showModal()
}

function cerrar_formulario_cancelar() {
  const dialog_cancelar = document.getElementById('dialog_cancelar_reserva')
  dialog_cancelar.close()
}

async function obtener_mis_reservas() {
  try {
    const respuesta = await fetch(
      'http://localhost:3000/reservas/obtener_mis_reservas_docente',
      {
        credentials: 'include',
      },
    )

    const datos_reservas = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_reservas.mensaje
      return
    }

    mensaje_error.value = ''
    reservas_obtenidas.value = datos_reservas
  } catch (error) {
    mensaje_error.value =
      'No se pudo conectar con el servidor para obtener las reservas'
  }
}

async function cancelar_reserva() {
  procesando_cancelacion.value = true
  mensaje_error_cancelar.value = ''

  try {
    const respuesta_cancelar = await fetch(
      'http://localhost:3000/reservas/cancelar_reserva_docente',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          id: reserva_seleccionada.value,
        }),
      },
    )

    const datos_respuesta = await respuesta_cancelar.json()

    if (!respuesta_cancelar.ok) {
      mensaje_error_cancelar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_cancelar.value = ''
    mensaje_correcto.value = datos_respuesta.mensaje

    cerrar_formulario_cancelar()
    obtener_mis_reservas()
  } catch (error) {
    mensaje_error_cancelar.value =
      'No se pudo conectar con el servidor para cancelar la reserva'
  } finally {
    procesando_cancelacion.value = false
  }
}

function mostrar_fecha_bien(fecha) {
  return new Date(fecha.replace(' ', 'T') + '-05:00').toLocaleString('es-EC', {
    timeZone: 'America/Guayaquil',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}

function obtener_clase_estado(estado) {
  if (estado === 'Pendiente') {
    return 'franja-pendiente'
  }

  if (estado === 'Aprobada') {
    return 'franja-libre'
  }

  if (estado === 'Rechazada') {
    return 'franja-bloqueada'
  }

  if (estado === 'Finalizada') {
    return 'franja-reservada'
  }

  return 'franja-cerrada'
}

function puede_cancelar(reserva) {
  const fecha_actual = new Date().toLocaleString('sv-SE', {
    timeZone: 'America/Guayaquil',
  })

  return (
    (reserva.res_estado === 'Pendiente' ||
      reserva.res_estado === 'Aprobada') &&
    reserva.res_inicio > fecha_actual
  )
}

onMounted(() => {
  obtener_mis_reservas()
})

</script>

<template>
  <main>
    <header>
      <h1>Historial de reservas</h1>

      <button type="button" @click="router.push('/docente')">
        Volver al panel del docente
      </button>
    </header>

    <section>
      <h2>Mis reservas de laboratorios</h2>

      <p v-if="mensaje_error" class="mensaje-error">
        {{ mensaje_error }}
      </p>

      <p v-if="mensaje_correcto" class="mensaje-correcto">
        {{ mensaje_correcto }}
      </p>

      <table>
        <thead>
          <tr>
            <th scope="col">Laboratorio</th>
            <th scope="col">Inicio</th>
            <th scope="col">Fin</th>
            <th scope="col">Asignatura</th>
            <th scope="col">Motivo</th>
            <th scope="col">Estado</th>
            <th scope="col">Mensaje del administrador</th>
            <th scope="col">Acción</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="reserva in reservas_obtenidas" :key="reserva.res_id">
            <td>{{ reserva.lab_nombre }}</td>
            <td>{{ mostrar_fecha_bien(reserva.res_inicio) }}</td>
            <td>{{ mostrar_fecha_bien(reserva.res_fin) }}</td>
            <td>{{ reserva.res_asignatura }}</td>
            <td>{{ reserva.res_motivo }}</td>

            <td>
              <span
                class="estado-disponibilidad"
                :class="obtener_clase_estado(reserva.res_estado)"
              >
                {{ reserva.res_estado }}
              </span>
            </td>

            <td>{{ reserva.res_mensaje || 'Sin mensaje' }}</td>

            <td>
              <button
                v-if="puede_cancelar(reserva)"
                type="button"
                class="boton-eliminar"
                @click="abrir_formulario_cancelar(reserva)"
              >
                Cancelar reserva
              </button>

              <span v-else>Sin acciones disponibles</span>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="reservas_obtenidas.length === 0 && !mensaje_error">
        No existen reservas registradas.
      </p>
    </section>

    <dialog id="dialog_cancelar_reserva" aria-labelledby="titulo_cancelar_reserva">
  <h2 id="titulo_cancelar_reserva">Cancelar reserva</h2>

  <p>¿Está seguro de cancelar esta reserva?</p>

  <p v-if="mensaje_error_cancelar" class="mensaje-error">
    {{ mensaje_error_cancelar }}
  </p>

  <form @submit.prevent="cancelar_reserva">
    <button
      type="button"
      @click="cerrar_formulario_cancelar"
      :disabled="procesando_cancelacion"
    >
      No, volver
    </button>

    <button
      type="submit"
      class="boton-eliminar"
      :disabled="procesando_cancelacion"
    >
      {{ procesando_cancelacion ? 'Procesando...' : 'Sí, cancelar' }}
    </button>
  </form>
</dialog>

  </main>
</template>