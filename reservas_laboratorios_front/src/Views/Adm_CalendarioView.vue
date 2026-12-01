<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const laboratorios_obtenidos = ref([])
const laboratorio_seleccionado = ref('')
const laboratorio_actual = ref(null)

const horarios_obtenidos = ref([])
const bloqueos_obtenidos = ref([])
const reservas_obtenidas = ref([])

const calendario_semanal = ref([])
const inicio_semana = ref('')
const mensaje_error = ref('')
const cargando = ref(false)

const dias_semana = [
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
    'Domingo',
]

function sumar_dias(fecha, cantidad_dias) {
    const nueva_fecha = new Date(fecha + 'T00:00:00Z')

    nueva_fecha.setUTCDate(nueva_fecha.getUTCDate() + cantidad_dias)

    return nueva_fecha.toISOString().slice(0, 10)
}

function obtener_lunes_actual() {
    const fecha_actual = new Date().toLocaleDateString('en-CA', {
        timeZone: 'America/Guayaquil',
    })

    const fecha = new Date(fecha_actual + 'T00:00:00Z')

    let dia = fecha.getUTCDay()

    if (dia === 0) {
        dia = 7
    }

    return sumar_dias(fecha_actual, 1 - dia)
}

function mostrar_fecha(fecha) {
    const partes = fecha.split('-')

    return partes[2] + '/' + partes[1] + '/' + partes[0]
}

function semana_anterior() {
    inicio_semana.value = sumar_dias(inicio_semana.value, -7)

    obtener_calendario()
}

function semana_siguiente() {
    inicio_semana.value = sumar_dias(inicio_semana.value, 7)

    obtener_calendario()
}

function semana_actual() {
    inicio_semana.value = obtener_lunes_actual()

    obtener_calendario()
}

function obtener_estado_franja(
    numero_dia,
    inicio_franja,
    fin_franja,
) {
    const inicio = inicio_franja.slice(11, 16)
    const fin = fin_franja.slice(11, 16)

    let dentro_horario = false

    for (const horario of horarios_obtenidos.value) {
        if (
            horario.hor_dia === numero_dia &&
            horario.hor_inicio.slice(0, 5) <= inicio &&
            horario.hor_fin.slice(0, 5) >= fin &&
            inicio_franja.slice(0, 10) === fin_franja.slice(0, 10)
        ) {
            dentro_horario = true
            break
        }
    }

    for (const bloqueo of bloqueos_obtenidos.value) {
        if (
            bloqueo.blo_inicio.slice(0, 16) < fin_franja &&
            bloqueo.blo_fin.slice(0, 16) > inicio_franja
        ) {
            return {
                estado: 'Bloqueada',
                detalle: bloqueo.blo_motivo,
                clase: 'franja-bloqueada',
            }
        }
    }

    let equipos_reservados = 0
    let reservas_pendientes = 0
    let laboratorio_reservado = false

    for (const reserva of reservas_obtenidas.value) {
        if (
            reserva.res_inicio.slice(0, 16) < fin_franja &&
            reserva.res_fin.slice(0, 16) > inicio_franja
        ) {
            if (reserva.res_estado === 'Pendiente') {
                reservas_pendientes++
            } else if (reserva.res_tipo === 'L') {
                laboratorio_reservado = true
            } else if (reserva.res_tipo === 'E') {
                equipos_reservados++
            }
        }
    }

    if (laboratorio_reservado) {
        return {
            estado: 'Reservada',
            detalle: 'Laboratorio completo',
            clase: 'franja-reservada',
        }
    }

    if (equipos_reservados > 0) {
        return {
            estado: 'Reservada',
            detalle: 'Reservas de equipos: ' + equipos_reservados,
            clase: 'franja-parcial',
        }
    }

    if (!dentro_horario) {
        return {
            estado: 'Cerrado',
            detalle: 'Fuera del horario de atención',
            clase: 'franja-cerrada',
        }
    }

    if (reservas_pendientes > 0) {
        return {
            estado: 'Pendiente',
            detalle: 'Solicitudes pendientes: ' + reservas_pendientes,
            clase: 'franja-pendiente',
        }
    }

    return {
        estado: 'Libre',
        detalle: '',
        clase: 'franja-libre',
    }
}

function generar_calendario() {
    calendario_semanal.value = []

    for (let i = 0; i < 7; i++) {
        const fecha = sumar_dias(inicio_semana.value, i)
        const fecha_siguiente = sumar_dias(fecha, 1)

        const inicio_dia = fecha + ' 00:00'
        const fin_dia = fecha_siguiente + ' 00:00'

        const limites = [inicio_dia, fin_dia]

        for (const horario of horarios_obtenidos.value) {
            if (horario.hor_dia === i + 1) {
                limites.push(fecha + ' ' + horario.hor_inicio.slice(0, 5))
                limites.push(fecha + ' ' + horario.hor_fin.slice(0, 5))
            }
        }

        for (const bloqueo of bloqueos_obtenidos.value) {
            const inicio = bloqueo.blo_inicio.slice(0, 16)
            const fin = bloqueo.blo_fin.slice(0, 16)

            if (inicio > inicio_dia && inicio < fin_dia) {
                limites.push(inicio)
            }

            if (fin > inicio_dia && fin < fin_dia) {
                limites.push(fin)
            }
        }

        for (const reserva of reservas_obtenidas.value) {
            const inicio = reserva.res_inicio.slice(0, 16)
            const fin = reserva.res_fin.slice(0, 16)

            if (inicio > inicio_dia && inicio < fin_dia) {
                limites.push(inicio)
            }

            if (fin > inicio_dia && fin < fin_dia) {
                limites.push(fin)
            }
        }

        limites.sort()

        const franjas = []

        for (let j = 0; j < limites.length - 1; j++) {
            const inicio = limites[j]
            const fin = limites[j + 1]

            if (inicio === fin) {
                continue
            }

            const resultado = obtener_estado_franja(
                i + 1,
                inicio,
                fin,
            )

            let hora_fin = fin.slice(11, 16)

            if (fin === fin_dia) {
                hora_fin = '24:00'
            }

            franjas.push({
                inicio: inicio.slice(11, 16),
                fin: hora_fin,
                estado: resultado.estado,
                detalle: resultado.detalle,
                clase: resultado.clase,
            })
        }

        calendario_semanal.value.push({
            nombre: dias_semana[i],
            fecha: fecha,
            franjas: franjas,
        })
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

        if (laboratorios_obtenidos.value.length > 0) {
            laboratorio_seleccionado.value = laboratorios_obtenidos.value[0].lab_id

            await obtener_calendario()
        }
    } catch (error) {
        mensaje_error.value = 'No se pudo conectar con el servidor para obtener los laboratorios'
    }
}

async function obtener_calendario() {
    if (!laboratorio_seleccionado.value) {
        return
    }

    cargando.value = true
    mensaje_error.value = ''
    calendario_semanal.value = []
    laboratorio_actual.value = null

    try {
        const respuesta = await fetch(
            'http://localhost:3000/reservas/obtener_calendario_semanal?lab_id=' +
            laboratorio_seleccionado.value +
            '&inicio=' +
            inicio_semana.value,
            {
                credentials: 'include',
            },
        )

        const datos_calendario = await respuesta.json()

        if (!respuesta.ok) {
            mensaje_error.value = datos_calendario.mensaje
            return
        }

        laboratorio_actual.value = datos_calendario.laboratorio
        horarios_obtenidos.value = datos_calendario.horarios
        bloqueos_obtenidos.value = datos_calendario.bloqueos
        reservas_obtenidas.value = datos_calendario.reservas

        generar_calendario()
    } catch (error) {
        mensaje_error.value = 'No se pudo conectar con el servidor para obtener el calendario'
    } finally {
        cargando.value = false
    }
}

onMounted(() => {
    inicio_semana.value = obtener_lunes_actual()

    obtener_laboratorios()
})

</script>

<template>
    <main>
        <header>
            <h1>Calendario semanal de reservas</h1>

            <button type="button" @click="router.push('/admin')">
                Volver al panel del administrador
            </button>
        </header>

        <section>
            <h2>Seleccionar laboratorio</h2>

            <label for="laboratorio_seleccionado">Laboratorio</label>

            <select id="laboratorio_seleccionado" v-model="laboratorio_seleccionado" @change="obtener_calendario"
                :disabled="cargando">
                <option v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id"
                    :value="laboratorio.lab_id">
                    {{ laboratorio.lab_nombre }}
                </option>
            </select>

            <p v-if="mensaje_error" class="mensaje-error">
                {{ mensaje_error }}
            </p>

            <p v-if="laboratorios_obtenidos.length === 0 && !mensaje_error">
                No existen laboratorios registrados.
            </p>

            <button type="button" @click="semana_anterior" :disabled="cargando || !laboratorio_seleccionado">
                Semana anterior
            </button>

            <button type="button" @click="semana_actual" :disabled="cargando || !laboratorio_seleccionado">
                Semana actual
            </button>

            <button type="button" @click="semana_siguiente" :disabled="cargando || !laboratorio_seleccionado">
                Semana siguiente
            </button>
        </section>

        <section v-if="inicio_semana">
            <h2>
                Semana del {{ mostrar_fecha(inicio_semana) }}
                al {{ mostrar_fecha(sumar_dias(inicio_semana, 6)) }}
            </h2>

            <p v-if="laboratorio_actual">
                Laboratorio: {{ laboratorio_actual.lab_nombre }}
            </p>

            <p v-if="laboratorio_actual && laboratorio_actual.lab_estado === 'Mantenimiento'" class="mensaje-error">
                El laboratorio se encuentra actualmente en mantenimiento.
                No se encuentra disponible para nuevas reservas.
            </p>

            <p v-if="cargando">
                Cargando calendario...
            </p>

            <div class="leyenda-calendario">
                <span class="franja-libre">Libre</span>
                <span class="franja-reservada">Laboratorio reservado</span>
                <span class="franja-parcial">Reservas de equipos</span>
                <span class="franja-bloqueada">Bloqueada</span>
                <span class="franja-pendiente">Pendiente</span>
                <span class="franja-cerrada">Cerrado</span>
            </div>

            <table v-if="calendario_semanal.length > 0" class="tabla-calendario">
                <thead>
                    <tr>
                        <th v-for="dia in calendario_semanal" :key="dia.fecha" scope="col">
                            {{ dia.nombre }}
                            <br />
                            {{ mostrar_fecha(dia.fecha) }}
                        </th>
                    </tr>
                </thead>

                <tbody>
                    <tr>
                        <td v-for="dia in calendario_semanal" :key="dia.fecha">
                            <div v-for="franja in dia.franjas" :key="franja.inicio" class="franja-calendario"
                                :class="franja.clase">
                                <strong>
                                    {{ franja.inicio }} - {{ franja.fin }}
                                </strong>

                                <p>{{ franja.estado }}</p>

                                <small v-if="franja.detalle">
                                    {{ franja.detalle }}
                                </small>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>
    </main>
</template>
