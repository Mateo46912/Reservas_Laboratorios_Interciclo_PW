<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const reservas_obtenidas = ref([])
const mensaje_error = ref('')

const reserva_seleccionada = ref(null)
const mensaje_error_cancelar = ref('')

function abrir_formulario_cancelar(reserva) {
  reserva_seleccionada.value = reserva.res_id
  mensaje_error_cancelar.value = ''

  const dialog_cancelar = document.getElementById('dialog_cancelar_reserva')
  dialog_cancelar.showModal()
}

function cerrar_formulario_cancelar() {
  const dialog_cancelar = document.getElementById('dialog_cancelar_reserva')
  dialog_cancelar.close()
}

async function obtener_mis_reservas() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_mis_reservas', {
      credentials: 'include',
    })

    const datos_reservas = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_reservas.mensaje
      return
    }

    mensaje_error.value = ''
    reservas_obtenidas.value = datos_reservas
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener las reservas'
  }
}

onMounted(() => {
  obtener_mis_reservas()
})

async function cancelar_reserva() {
  try {
    const respuesta_cancelar = await fetch('http://localhost:3000/reservas/cancelar_reserva', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        id: reserva_seleccionada.value,
      }),
    })

    const datos_respuesta = await respuesta_cancelar.json()

    if (!respuesta_cancelar.ok) {
      mensaje_error_cancelar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_cancelar.value = ''

    cerrar_formulario_cancelar()
    obtener_mis_reservas()
  } catch (error) {
    mensaje_error_cancelar.value = 'No se pudo conectar con el servidor para cancelar la reserva'
  }
}

function mostrar_fecha_bien(fecha) {
  return new Date(fecha.replace(' ', 'T')).toLocaleString('es-EC', {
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
      <h1>Historial de reservas</h1>

      <button type="button" @click="router.push('/estudiante')">
        Volver al panel del estudiante
      </button>
    </header>

    <section>
      <h2>Mis reservas</h2>

      <p v-if="mensaje_error" class="mensaje-error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Equipo</th>
            <th scope="col">Tipo</th>
            <th scope="col">Laboratorio</th>
            <th scope="col">Inicio</th>
            <th scope="col">Fin</th>
            <th scope="col">Motivo</th>
            <th scope="col">Estado</th>
            <th scope="col">Acción</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="reserva in reservas_obtenidas" :key="reserva.res_id">
            <td>{{ reserva.equ_codigo }}</td>
            <td>{{ reserva.equ_tipo }}</td>
            <td>{{ reserva.lab_nombre }}</td>
            <td>{{ mostrar_fecha_bien(reserva.res_inicio) }}</td>
            <td>{{ mostrar_fecha_bien(reserva.res_fin) }}</td>
            <td>{{ reserva.res_motivo }}</td>
            <td>{{ reserva.res_estado }}</td>
            <td>
              <button type="button" @click="abrir_formulario_cancelar(reserva)">
                Cancelar reserva
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_cancelar_reserva" aria-labelledby="titulo_cancelar_reserva">
      <h2 id="titulo_cancelar_reserva">Cancelar reserva</h2>

      <p>¿Está seguro de cancelar esta reserva?</p>

      <p v-if="mensaje_error_cancelar" class="mensaje-error">
        {{ mensaje_error_cancelar }}
      </p>

      <form @submit.prevent="cancelar_reserva">
        <button type="button" @click="cerrar_formulario_cancelar">No, volver</button>

        <button type="submit">Sí, cancelar</button>
      </form>
    </dialog>
  </main>
</template>
