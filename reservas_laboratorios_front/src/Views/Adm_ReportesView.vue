<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const fecha_inicio = ref('')
const fecha_fin = ref('')

const reporte_ocupacion = ref([])
const reporte_incidencias = ref([])

const total_reservas = ref(0)
const total_incidencias = ref(0)
const total_horas_disponibles = ref(0)
const total_horas_ocupadas = ref(0)
const porcentaje_general = ref(0)

const mensaje_error = ref('')
const cargando = ref(false)
const reportes_consultados = ref(false)

function establecer_fechas() {
  const fecha_actual = new Date().toLocaleDateString('en-CA', {
    timeZone: 'America/Guayaquil',
  })

  fecha_inicio.value = fecha_actual.slice(0, 7) + '-01'
  fecha_fin.value = fecha_actual
}

function calcular_estadisticas() {
  total_reservas.value = 0
  total_incidencias.value = 0
  total_horas_disponibles.value = 0
  total_horas_ocupadas.value = 0
  porcentaje_general.value = 0

  for (const laboratorio of reporte_ocupacion.value) {
    total_reservas.value += laboratorio.total_reservas

    total_horas_disponibles.value += laboratorio.horas_disponibles

    total_horas_ocupadas.value += laboratorio.horas_ocupadas
  }

  for (const equipo of reporte_incidencias.value) {
    total_incidencias.value += equipo.total_incidencias
  }

  if (total_horas_disponibles.value > 0) {
    porcentaje_general.value = Number(
      (
        (total_horas_ocupadas.value /
          total_horas_disponibles.value) *
        100
      ).toFixed(2),
    )
  }
}

async function obtener_reporte_ocupacion() {
  const respuesta = await fetch(
    'http://localhost:3000/reservas/obtener_reporte_ocupacion?inicio=' +
      fecha_inicio.value +
      '&fin=' +
      fecha_fin.value,
    {
      credentials: 'include',
    },
  )

  const datos_ocupacion = await respuesta.json()

  if (!respuesta.ok) {
    mensaje_error.value = datos_ocupacion.mensaje
    return false
  }

  reporte_ocupacion.value = datos_ocupacion

  return true
}

async function obtener_reporte_incidencias() {
  const respuesta = await fetch(
    'http://localhost:3000/reservas/obtener_reporte_incidencias?inicio=' +
      fecha_inicio.value +
      '&fin=' +
      fecha_fin.value,
    {
      credentials: 'include',
    },
  )

  const datos_incidencias = await respuesta.json()

  if (!respuesta.ok) {
    mensaje_error.value = datos_incidencias.mensaje
    return false
  }

  reporte_incidencias.value = datos_incidencias

  return true
}

async function consultar_reportes() {
  mensaje_error.value = ''
  cargando.value = true
  reportes_consultados.value = false

  reporte_ocupacion.value = []
  reporte_incidencias.value = []

  try {
    const ocupacion_correcta = await obtener_reporte_ocupacion()

    if (!ocupacion_correcta) {
      return
    }

    const incidencias_correctas = await obtener_reporte_incidencias()

    if (!incidencias_correctas) {
      return
    }

    calcular_estadisticas()

    reportes_consultados.value = true
  } catch (error) {
    mensaje_error.value =
      'No se pudo conectar con el servidor para obtener los reportes'
  } finally {
    cargando.value = false
  }
}

function restablecer_fechas() {
  establecer_fechas()
  consultar_reportes()
}

onMounted(() => {
  establecer_fechas()
  consultar_reportes()
})

</script>

<template>
  <main>
    <header>
      <h1>Reportes y estadísticas</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>
    </header>

    <section>
      <h2>Consultar reportes</h2>

      <p v-if="mensaje_error" class="mensaje-error">
        {{ mensaje_error }}
      </p>

      <form class="formulario-disponibilidad" @submit.prevent="consultar_reportes">
        <label for="fecha_inicio">Fecha de inicio</label>

        <input
          id="fecha_inicio"
          type="date"
          v-model="fecha_inicio"
          :disabled="cargando"
          required
        />

        <label for="fecha_fin">Fecha de finalización</label>

        <input
          id="fecha_fin"
          type="date"
          v-model="fecha_fin"
          :min="fecha_inicio"
          :disabled="cargando"
          required
        />

        <button
          type="button"
          @click="restablecer_fechas"
          :disabled="cargando"
        >
          Restablecer fechas
        </button>

        <button type="submit" :disabled="cargando">
          {{ cargando ? 'Consultando...' : 'Consultar reportes' }}
        </button>
      </form>
    </section>

<section v-if="reportes_consultados">
  <h2>Estadísticas generales</h2>

  <div class="tarjeta-reporte">
    <h3>Total de reservas</h3>
    <p>{{ total_reservas }}</p>
  </div>

  <div class="tarjeta-reporte">
    <h3>Total de incidencias</h3>
    <p>{{ total_incidencias }}</p>
  </div>

  <div class="tarjeta-reporte">
    <h3>Horas disponibles</h3>
    <p>{{ total_horas_disponibles.toFixed(2) }}</p>
  </div>

  <div class="tarjeta-reporte">
    <h3>Horas ocupadas</h3>
    <p>{{ total_horas_ocupadas.toFixed(2) }}</p>
  </div>

  <div class="tarjeta-reporte">
    <h3>Ocupación general</h3>
    <p>{{ porcentaje_general }}%</p>
  </div>
</section>

<section v-if="reportes_consultados">
  <h2>Reporte de ocupación por laboratorio</h2>

  <p>
    Se consideran las reservas aprobadas y finalizadas
    dentro del periodo seleccionado.
  </p>

  <table>
    <thead>
      <tr>
        <th scope="col">Laboratorio</th>
        <th scope="col">Capacidad</th>
        <th scope="col">Reservas de equipos</th>
        <th scope="col">Reservas completas</th>
        <th scope="col">Total de reservas</th>
        <th scope="col">Horas disponibles</th>
        <th scope="col">Horas ocupadas</th>
        <th scope="col">Horas libres</th>
        <th scope="col">Ocupación</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="laboratorio in reporte_ocupacion"
        :key="laboratorio.lab_id"
      >
        <td>{{ laboratorio.lab_nombre }}</td>

        <td>{{ laboratorio.lab_capacidad }}</td>

        <td>{{ laboratorio.reservas_equipos }}</td>

        <td>{{ laboratorio.reservas_laboratorio }}</td>

        <td>{{ laboratorio.total_reservas }}</td>

        <td>{{ laboratorio.horas_disponibles }}</td>

        <td>{{ laboratorio.horas_ocupadas }}</td>

        <td>{{ laboratorio.horas_libres }}</td>

        <td>
          <div class="barra-ocupacion">
            <div
              class="barra-ocupacion-valor"
              :style="{
                width: laboratorio.porcentaje_ocupacion + '%',
              }"
            ></div>
          </div>

          <p v-if="laboratorio.horas_disponibles > 0">
            {{ laboratorio.porcentaje_ocupacion }}%
          </p>

          <p v-else>Sin horario disponible</p>
        </td>
      </tr>
    </tbody>
  </table>

  <p v-if="reporte_ocupacion.length === 0">
    No existen laboratorios registrados.
  </p>
</section>

<section v-if="reportes_consultados">
  <h2>Equipos con más incidencias</h2>

  <p>
    Equipos ordenados de mayor a menor según
    la cantidad de incidencias registradas.
  </p>

  <table>
    <thead>
      <tr>
        <th scope="col">Posición</th>
        <th scope="col">Código</th>
        <th scope="col">Tipo</th>
        <th scope="col">Laboratorio</th>
        <th scope="col">Estado del equipo</th>
        <th scope="col">Pendientes</th>
        <th scope="col">En revisión</th>
        <th scope="col">Resueltas</th>
        <th scope="col">Total de incidencias</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="(equipo, indice) in reporte_incidencias"
        :key="equipo.equ_id"
      >
        <td>{{ indice + 1 }}</td>

        <td>{{ equipo.equ_codigo }}</td>

        <td>{{ equipo.equ_tipo }}</td>

        <td>{{ equipo.lab_nombre }}</td>

        <td>{{ equipo.equ_estado }}</td>

        <td>{{ equipo.incidencias_pendientes }}</td>

        <td>{{ equipo.incidencias_revision }}</td>

        <td>{{ equipo.incidencias_resueltas }}</td>

        <td>
          <strong>{{ equipo.total_incidencias }}</strong>
        </td>
      </tr>
    </tbody>
  </table>

  <p v-if="reporte_incidencias.length === 0">
    No existen incidencias registradas en el periodo seleccionado.
  </p>
</section>

  </main>
</template>


