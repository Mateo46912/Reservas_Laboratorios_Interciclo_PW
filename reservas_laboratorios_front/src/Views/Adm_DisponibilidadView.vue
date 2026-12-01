<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const laboratorios_obtenidos = ref([])
const laboratorio_seleccionado = ref('')
const fecha_consulta = ref('')
const hora_inicio = ref('')
const hora_fin = ref('')

const disponibilidad_obtenida = ref(null)
const mensaje_error = ref('')
const cargando = ref(false)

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

async function consultar_disponibilidad() {
    mensaje_error.value = ''
    disponibilidad_obtenida.value = null
    cargando.value = true

    try {
        const respuesta = await fetch('http://localhost:3000/reservas/consultar_disponibilidad', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                lab_id: Number(laboratorio_seleccionado.value),
                fecha: fecha_consulta.value,
                inicio: hora_inicio.value,
                fin: hora_fin.value,
            }),
        })

        const datos_disponibilidad = await respuesta.json()

        if (!respuesta.ok) {
            mensaje_error.value = datos_disponibilidad.mensaje
            return
        }

        disponibilidad_obtenida.value = datos_disponibilidad
    } catch (error) {
        mensaje_error.value = 'No se pudo conectar con el servidor para consultar la disponibilidad'
    } finally {
        cargando.value = false
    }
}

function limpiar_consulta() {
    laboratorio_seleccionado.value = ''
    fecha_consulta.value = ''
    hora_inicio.value = ''
    hora_fin.value = ''
    disponibilidad_obtenida.value = null
    mensaje_error.value = ''
}

onMounted(() => {
    obtener_laboratorios()
})

</script>

<template>
    <main>
        <header>
            <h1>Consulta de disponibilidad</h1>

            <button type="button" @click="router.push('/admin')">
                Volver al panel del administrador
            </button>
        </header>

        <section>
            <h2>Consultar disponibilidad de laboratorios</h2>

            <p v-if="mensaje_error" class="mensaje-error">
                {{ mensaje_error }}
            </p>

            <form class="formulario-disponibilidad" @submit.prevent="consultar_disponibilidad">
                <label for="laboratorio_seleccionado">Laboratorio</label>

                <select id="laboratorio_seleccionado" v-model="laboratorio_seleccionado" :disabled="cargando" required>
                    <option value="" disabled>Seleccione un laboratorio</option>

                    <option v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id"
                        :value="laboratorio.lab_id">
                        {{ laboratorio.lab_nombre }}
                    </option>
                </select>

                <label for="fecha_consulta">Fecha</label>

                <input id="fecha_consulta" type="date" v-model="fecha_consulta" :disabled="cargando" required />

                <label for="hora_inicio">Hora de inicio</label>

                <input id="hora_inicio" type="time" v-model="hora_inicio" :disabled="cargando" required />

                <label for="hora_fin">Hora de finalización</label>

                <input id="hora_fin" type="time" v-model="hora_fin" :disabled="cargando" required />

                <button type="button" @click="limpiar_consulta" :disabled="cargando">
                    Limpiar
                </button>

                <button type="submit" :disabled="cargando">
                    {{ cargando ? 'Consultando...' : 'Consultar disponibilidad' }}
                </button>
            </form>
        </section>

        <section v-if="disponibilidad_obtenida">
            <h2>Resultado de la consulta</h2>

            <p>
                Laboratorio:
                {{ disponibilidad_obtenida.laboratorio.lab_nombre }}
            </p>

            <p>
                Capacidad del laboratorio:
                {{ disponibilidad_obtenida.laboratorio.lab_capacidad }}
            </p>

            <p class="estado-disponibilidad" :class="disponibilidad_obtenida.laboratorio_disponible
                ? 'franja-libre'
                : 'franja-bloqueada'">
                {{ disponibilidad_obtenida.mensaje }}
            </p>

            <p class="estado-disponibilidad" :class="disponibilidad_obtenida.laboratorio_completo_disponible
                ? 'franja-libre'
                : 'franja-bloqueada'">
                Reserva de laboratorio completo:
                {{ disponibilidad_obtenida.laboratorio_completo_disponible
                    ? 'Disponible'
                    : 'No disponible' }}
            </p>

            <table>
                <thead>
                    <tr>
                        <th scope="col">Descripción</th>
                        <th scope="col">Cantidad</th>
                    </tr>
                </thead>

                <tbody>
                    <tr>
                        <td>Total de equipos</td>
                        <td>{{ disponibilidad_obtenida.cantidad_equipos }}</td>
                    </tr>

                    <tr>
                        <td>Equipos operativos</td>
                        <td>{{ disponibilidad_obtenida.cantidad_operativos }}</td>
                    </tr>

                    <tr>
                        <td>Equipos disponibles</td>
                        <td>{{ disponibilidad_obtenida.cantidad_disponibles }}</td>
                    </tr>

                    <tr>
                        <td>Cupos restantes</td>
                        <td>{{ disponibilidad_obtenida.cupos_restantes }}</td>
                    </tr>

                    <tr>
                        <td>Cantidad máxima de nuevas reservas de equipos</td>
                        <td>{{ disponibilidad_obtenida.cantidad_reservable }}</td>
                    </tr>
                </tbody>
            </table>
        </section>

        <section v-if="disponibilidad_obtenida">
            <h2>Disponibilidad de equipos</h2>

            <p v-if="disponibilidad_obtenida.cantidad_reservable === 0">
                No existen cupos disponibles para nuevas reservas de equipos.
            </p>

            <table>
                <thead>
                    <tr>
                        <th scope="col">Código</th>
                        <th scope="col">Tipo</th>
                        <th scope="col">Estado del equipo</th>
                        <th scope="col">Disponibilidad</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="equipo in disponibilidad_obtenida.equipos" :key="equipo.equ_id">
                        <td>{{ equipo.equ_codigo }}</td>
                        <td>{{ equipo.equ_tipo }}</td>
                        <td>{{ equipo.equ_estado }}</td>

                        <td>
                            <span class="estado-disponibilidad" :class="equipo.disponibilidad === 'Disponible' &&
                                disponibilidad_obtenida.cupos_restantes > 0
                                ? 'franja-libre'
                                : 'franja-bloqueada'">
                                {{ equipo.disponibilidad === 'Disponible' &&
                                    disponibilidad_obtenida.cupos_restantes === 0
                                    ? 'Sin cupo'
                                    : equipo.disponibilidad }}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>

            <p v-if="disponibilidad_obtenida.equipos.length === 0">
                No existen equipos registrados en este laboratorio.
            </p>
        </section>

    </main>
</template>