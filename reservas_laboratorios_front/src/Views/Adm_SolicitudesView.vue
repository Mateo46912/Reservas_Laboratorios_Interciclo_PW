<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const solicitudes_obtenidas = ref([])
const mensaje_error = ref('')
const mensaje_correcto = ref('')

const solicitud_seleccionada = ref(null)

const mensaje_aprobar = ref('')
const mensaje_error_aprobar = ref('')

const mensaje_rechazar = ref('')
const mensaje_error_rechazar = ref('')

const procesando_solicitud = ref(false)

function abrir_formulario_aprobar(solicitud) {
  solicitud_seleccionada.value = solicitud
  mensaje_aprobar.value = ''
  mensaje_error_aprobar.value = ''
  mensaje_correcto.value = ''

  const dialog_aprobar = document.getElementById('dialog_aprobar_reserva')
  dialog_aprobar.showModal()
}

function cerrar_formulario_aprobar() {
  const dialog_aprobar = document.getElementById('dialog_aprobar_reserva')
  dialog_aprobar.close()
}

function abrir_formulario_rechazar(solicitud) {
  solicitud_seleccionada.value = solicitud
  mensaje_rechazar.value = ''
  mensaje_error_rechazar.value = ''
  mensaje_correcto.value = ''

  const dialog_rechazar = document.getElementById('dialog_rechazar_reserva')
  dialog_rechazar.showModal()
}

function cerrar_formulario_rechazar() {
  const dialog_rechazar = document.getElementById('dialog_rechazar_reserva')
  dialog_rechazar.close()
}

async function obtener_solicitudes() {
  try {
    const respuesta = await fetch(
      'http://localhost:3000/reservas/obtener_solicitudes_docentes',
      {
        credentials: 'include',
      },
    )

    const datos_solicitudes = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_solicitudes.mensaje
      return
    }

    mensaje_error.value = ''
    solicitudes_obtenidas.value = datos_solicitudes
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener las solicitudes'
  }
}

async function aprobar_reserva() {
  procesando_solicitud.value = true
  mensaje_error_aprobar.value = ''

  try {
    const respuesta_aprobar = await fetch(
      'http://localhost:3000/reservas/aprobar_reserva_laboratorio',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          id: solicitud_seleccionada.value.res_id,
          mensaje: mensaje_aprobar.value,
        }),
      },
    )

    const datos_respuesta = await respuesta_aprobar.json()

    if (!respuesta_aprobar.ok) {
      mensaje_error_aprobar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_aprobar.value = ''
    mensaje_correcto.value = datos_respuesta.mensaje
    mensaje_aprobar.value = ''

    cerrar_formulario_aprobar()
    obtener_solicitudes()
  } catch (error) {
    mensaje_error_aprobar.value = 'No se pudo conectar con el servidor para aprobar la reserva'
  } finally {
    procesando_solicitud.value = false
  }
}

async function rechazar_reserva() {
  procesando_solicitud.value = true
  mensaje_error_rechazar.value = ''

  try {
    const respuesta_rechazar = await fetch(
      'http://localhost:3000/reservas/rechazar_reserva_laboratorio',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          id: solicitud_seleccionada.value.res_id,
          mensaje: mensaje_rechazar.value,
        }),
      },
    )

    const datos_respuesta = await respuesta_rechazar.json()

    if (!respuesta_rechazar.ok) {
      mensaje_error_rechazar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_rechazar.value = ''
    mensaje_correcto.value = datos_respuesta.mensaje
    mensaje_rechazar.value = ''

    cerrar_formulario_rechazar()
    obtener_solicitudes()
  } catch (error) {
    mensaje_error_rechazar.value = 'No se pudo conectar con el servidor para rechazar la reserva'
  } finally {
    procesando_solicitud.value = false
  }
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

onMounted(() => {
  obtener_solicitudes()
})

</script>

<template>
  <main>
    <header>
      <h1>Gestión de solicitudes docentes</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>
    </header>

    <section>
      <h2>Solicitudes de reservas de laboratorios</h2>

      <p v-if="mensaje_error" class="mensaje-error">
        {{ mensaje_error }}
      </p>

      <p v-if="mensaje_correcto" class="mensaje-correcto">
        {{ mensaje_correcto }}
      </p>

      <table>
        <thead>
          <tr>
            <th scope="col">Docente</th>
            <th scope="col">Laboratorio</th>
            <th scope="col">Fecha y hora de inicio</th>
            <th scope="col">Fecha y hora de finalización</th>
            <th scope="col">Asignatura</th>
            <th scope="col">Motivo</th>
            <th scope="col">Estado</th>
            <th scope="col">Mensaje del administrador</th>
            <th scope="col">Acción</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="solicitud in solicitudes_obtenidas"
            :key="solicitud.res_id"
          >
            <td>{{ solicitud.usu_nombre }}</td>
            <td>{{ solicitud.lab_nombre }}</td>
            <td>{{ solicitud.res_inicio.slice(0, 16) }}</td>
            <td>{{ solicitud.res_fin.slice(0, 16) }}</td>
            <td>{{ solicitud.res_asignatura }}</td>
            <td>{{ solicitud.res_motivo }}</td>

            <td>
              <span
                class="estado-disponibilidad"
                :class="obtener_clase_estado(solicitud.res_estado)"
              >
                {{ solicitud.res_estado }}
              </span>
            </td>

            <td>{{ solicitud.res_mensaje || 'Sin mensaje' }}</td>

            <td>
              <button
                v-if="solicitud.res_estado === 'Pendiente'"
                type="button"
                @click="abrir_formulario_aprobar(solicitud)"
              >
                Aprobar
              </button>

              <button
                v-if="solicitud.res_estado === 'Pendiente'"
                type="button"
                class="boton-eliminar"
                @click="abrir_formulario_rechazar(solicitud)"
              >
                Rechazar
              </button>

              <span v-if="solicitud.res_estado !== 'Pendiente'">
                Sin acciones disponibles
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-if="solicitudes_obtenidas.length === 0 && !mensaje_error">
        No existen solicitudes de reservas docentes.
      </p>
    </section>

    <dialog id="dialog_aprobar_reserva" aria-labelledby="titulo_aprobar_reserva">
  <h2 id="titulo_aprobar_reserva">Aprobar reserva</h2>

  <div v-if="solicitud_seleccionada">
    <p>Docente: {{ solicitud_seleccionada.usu_nombre }}</p>

    <p>Laboratorio: {{ solicitud_seleccionada.lab_nombre }}</p>

    <p>Asignatura: {{ solicitud_seleccionada.res_asignatura }}</p>

    <p>Inicio: {{ solicitud_seleccionada.res_inicio.slice(0, 16) }}</p>

    <p>Fin: {{ solicitud_seleccionada.res_fin.slice(0, 16) }}</p>
  </div>

  <p v-if="mensaje_error_aprobar" class="mensaje-error">
    {{ mensaje_error_aprobar }}
  </p>

  <form @submit.prevent="aprobar_reserva">
    <label for="mensaje_aprobar">Mensaje para el docente</label>

    <textarea
      id="mensaje_aprobar"
      v-model="mensaje_aprobar"
      placeholder="Ingrese el mensaje de aprobación"
      required
    ></textarea>

    <button
      type="button"
      @click="cerrar_formulario_aprobar"
      :disabled="procesando_solicitud"
    >
      Cancelar
    </button>

    <button type="submit" :disabled="procesando_solicitud">
      {{ procesando_solicitud ? 'Procesando...' : 'Aprobar reserva' }}
    </button>
  </form>
</dialog>

<dialog id="dialog_rechazar_reserva" aria-labelledby="titulo_rechazar_reserva">
  <h2 id="titulo_rechazar_reserva">Rechazar reserva</h2>

  <div v-if="solicitud_seleccionada">
    <p>Docente: {{ solicitud_seleccionada.usu_nombre }}</p>

    <p>Laboratorio: {{ solicitud_seleccionada.lab_nombre }}</p>

    <p>Asignatura: {{ solicitud_seleccionada.res_asignatura }}</p>

    <p>Inicio: {{ solicitud_seleccionada.res_inicio.slice(0, 16) }}</p>

    <p>Fin: {{ solicitud_seleccionada.res_fin.slice(0, 16) }}</p>
  </div>

  <p v-if="mensaje_error_rechazar" class="mensaje-error">
    {{ mensaje_error_rechazar }}
  </p>

  <form @submit.prevent="rechazar_reserva">
    <label for="mensaje_rechazar">Motivo del rechazo</label>

    <textarea
      id="mensaje_rechazar"
      v-model="mensaje_rechazar"
      placeholder="Ingrese el motivo del rechazo"
      required
    ></textarea>

    <button
      type="button"
      @click="cerrar_formulario_rechazar"
      :disabled="procesando_solicitud"
    >
      Cancelar
    </button>

    <button
      type="submit"
      class="boton-eliminar"
      :disabled="procesando_solicitud"
    >
      {{ procesando_solicitud ? 'Procesando...' : 'Rechazar reserva' }}
    </button>
  </form>
</dialog>

  </main>
</template>