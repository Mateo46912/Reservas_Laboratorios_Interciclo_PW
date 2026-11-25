<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const equipos_obtenidos = ref([])
const mensaje_error = ref('')

const equipo_nuevo_codigo = ref('')
const equipo_nuevo_tipo = ref('')
const equipo_nuevo_laboratorio = ref('')
const equipo_nuevo_estado = ref('Operativo')
const mensaje_error_registro = ref('')

function abrir_formulario() {
  mensaje_error_registro.value = ''

  const dialog_crear_equipo = document.getElementById('dialog_crear_equipo')
  dialog_crear_equipo.showModal()
}

function cerrar_formulario() {
  const dialog_crear_equipo = document.getElementById('dialog_crear_equipo')
  dialog_crear_equipo.close()
}

async function obtener_equipos() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/obtener_equipos', {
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
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener los equipos'
  }
}

onMounted(() => {
  obtener_equipos()
})

async function registrar_equipo() {
  try {
    const respuesta_crear = await fetch('http://localhost:3000/reservas/crear_equipos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        codigo: equipo_nuevo_codigo.value,
        tipo: equipo_nuevo_tipo.value,
        laboratorio: equipo_nuevo_laboratorio.value,
        estado: equipo_nuevo_estado.value
      })
    })

    const datos_respuesta = await respuesta_crear.json()

    if (!respuesta_crear.ok) {
      mensaje_error_registro.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_registro.value = ''
    equipo_nuevo_codigo.value = ''
    equipo_nuevo_tipo.value = ''
    equipo_nuevo_laboratorio.value = ''
    equipo_nuevo_estado.value = 'Operativo'

    cerrar_formulario()
    obtener_equipos()

  } catch (error) {
    mensaje_error_registro.value = 'No se pudo conectar con el servidor para crear el equipo'
  }
}

</script>

<template>
  <main>
    <header>
      <h1>Gestión de equipos</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>

      <button type="button" @click="abrir_formulario">Registrar equipo</button>
    </header>

    <section>
      <h2>Equipos registrados</h2>

      <p v-if="mensaje_error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Tipo</th>
            <th scope="col">Laboratorio</th>
            <th scope="col">Estado</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="equipo in equipos_obtenidos" :key="equipo.equ_codigo">
            <td>{{ equipo.equ_codigo }}</td>
            <td>{{ equipo.equ_tipo }}</td>
            <td>{{ equipo.lab_nombre }}</td>
            <td>{{ equipo.equ_estado }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_crear_equipo" aria-labelledby="titulo_registro_equipo">

      <h2 id="titulo_registro_equipo">Registro de nuevos equipos</h2>

      <p v-if="mensaje_error_registro">
        {{ mensaje_error_registro }}
      </p>

      <form @submit.prevent="registrar_equipo">
        <label for="codigo_equipo">Ingrese el codigo del equipo</label>
        <input id="codigo_equipo" type="text" v-model="equipo_nuevo_codigo" required />

        <label for="tipo_equipo">Ingrese el tipo de equipo</label>
        <input id="tipo_equipo" type="text" v-model="equipo_nuevo_tipo" required />

        <label for="laboratorio_equipo">Laboratorio</label>
        <select id="laboratorio_equipo" v-model="equipo_nuevo_laboratorio" required>
          <option disabled value="">Seleccione un laboratorio</option>
          <option :value="1">Laboratorio 1</option>
          <option :value="2">Laboratorio 2</option>
          <option :value="3">Laboratorio 3</option>
        </select>

        <label for="estado_equipo">Estado del equipo</label>
        <select id="estado_equipo" v-model="equipo_nuevo_estado" required>
          <option value="Operativo">Operativo</option>
          <option value="Dañado">Dañado</option>
          <option value="En reparación">En reparación</option>
        </select>

        <button type="button" @click="cerrar_formulario">Cancelar</button>

        <button type="submit">Guardar equipo</button>
      </form>
    </dialog>
  </main>
</template>
