<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const laboratorios_obtenidos = ref([])
const mensaje_error = ref('')
const mensaje_correcto = ref('')

const laboratorio_seleccionado = ref(null)

const fecha_reserva = ref('')
const hora_inicio = ref('')
const hora_fin = ref('')
const asignatura_reserva = ref('')
const motivo_reserva = ref('')
const mensaje_error_reserva = ref('')
const enviando_reserva = ref(false)

function abrir_formulario_reservar(laboratorio) {
    laboratorio_seleccionado.value = laboratorio

    fecha_reserva.value = ''
    hora_inicio.value = ''
    hora_fin.value = ''
    asignatura_reserva.value = ''
    motivo_reserva.value = ''
    mensaje_error_reserva.value = ''
    mensaje_correcto.value = ''

    const dialog_reservar = document.getElementById('dialog_reservar_laboratorio')
    dialog_reservar.showModal()
}

function cerrar_formulario_reservar() {
    const dialog_reservar = document.getElementById('dialog_reservar_laboratorio')
    dialog_reservar.close()
}

async function obtener_laboratorios() {
    try {
        const respuesta = await fetch('http://localhost:3000/reservas/obtener_laboratorios_docente', {
            credentials: 'include',
        })

        const datos_laboratorios = await respuesta.json()

        if (!respuesta.ok) {
            mensaje_error.value = datos_laboratorios.mensaje
            return
        }

        mensaje_error.value = ''
        laboratorios_obtenidos.value = datos_laboratorios
    } catch (error) {
        mensaje_error.value = 'No se pudo conectar con el servidor para obtener los laboratorios'
    }
}

async function crear_reserva_laboratorio() {
    mensaje_error_reserva.value = ''
    enviando_reserva.value = true

    try {
        const respuesta_reserva = await fetch(
            'http://localhost:3000/reservas/crear_reserva_laboratorio',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    lab_id: laboratorio_seleccionado.value.lab_id,
                    fecha: fecha_reserva.value,
                    hora_inicio: hora_inicio.value,
                    hora_fin: hora_fin.value,
                    asignatura: asignatura_reserva.value,
                    motivo: motivo_reserva.value,
                }),
            },
        )

        const datos_respuesta = await respuesta_reserva.json()

        if (!respuesta_reserva.ok) {
            mensaje_error_reserva.value = datos_respuesta.mensaje
            return
        }

        mensaje_error_reserva.value = ''
        mensaje_correcto.value = datos_respuesta.mensaje

        fecha_reserva.value = ''
        hora_inicio.value = ''
        hora_fin.value = ''
        asignatura_reserva.value = ''
        motivo_reserva.value = ''

        cerrar_formulario_reservar()
    } catch (error) {
        mensaje_error_reserva.value =
            'No se pudo conectar con el servidor para solicitar la reserva'
    } finally {
        enviando_reserva.value = false
    }
}

onMounted(() => {
    obtener_laboratorios()
})

</script>

<template>
    <main>
        <header>
            <h1>Reservar laboratorios</h1>

            <button type="button" @click="router.push('/docente')">
                Volver al panel del docente
            </button>
        </header>

        <section>
            <h2>Laboratorios habilitados para solicitudes</h2>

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
                        <th scope="col">Ubicación</th>
                        <th scope="col">Capacidad</th>
                        <th scope="col">Software instalado</th>
                        <th scope="col">Acción</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id">
                        <td>{{ laboratorio.lab_nombre }}</td>
                        <td>{{ laboratorio.lab_ubicacion }}</td>
                        <td>{{ laboratorio.lab_capacidad }}</td>
                        <td>{{ laboratorio.lab_software }}</td>
                        <td>
                            <button type="button" @click="abrir_formulario_reservar(laboratorio)">
                                Solicitar reserva
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>

            <p v-if="laboratorios_obtenidos.length === 0 && !mensaje_error">
                No existen laboratorios habilitados para solicitudes.
            </p>
        </section>

        <dialog id="dialog_reservar_laboratorio" aria-labelledby="titulo_reservar_laboratorio">
            <h2 id="titulo_reservar_laboratorio">Solicitar reserva</h2>

            <p v-if="laboratorio_seleccionado">
                Laboratorio: {{ laboratorio_seleccionado.lab_nombre }}
            </p>

            <p>
                La solicitud quedará pendiente hasta que el administrador
                la apruebe o rechace.
            </p>

            <p v-if="mensaje_error_reserva" class="mensaje-error">
                {{ mensaje_error_reserva }}
            </p>

            <form @submit.prevent="crear_reserva_laboratorio">
                <label for="fecha_reserva">Fecha de la reserva</label>

                <input id="fecha_reserva" type="date" v-model="fecha_reserva" required />

                <label for="hora_inicio">Hora de inicio</label>

                <input id="hora_inicio" type="time" v-model="hora_inicio" required />

                <label for="hora_fin">Hora de finalización</label>

                <input id="hora_fin" type="time" v-model="hora_fin" required />

                <label for="asignatura_reserva">Asignatura</label>

                <input id="asignatura_reserva" type="text" v-model="asignatura_reserva" required />

                <label for="motivo_reserva">Motivo de la reserva</label>

                <textarea id="motivo_reserva" v-model="motivo_reserva" required></textarea>

                <button type="button" @click="cerrar_formulario_reservar" :disabled="enviando_reserva">
                    Cancelar
                </button>

                <button type="submit" :disabled="enviando_reserva">
                    {{ enviando_reserva ? 'Enviando...' : 'Enviar solicitud' }}
                </button>
            </form>
        </dialog>

    </main>
</template>