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

const codigo_equipo_eliminar = ref('')
const mensaje_error_eliminar = ref('')

const codigo_equipo_actual = ref('')
const codigo_equipo_nuevo = ref('')
const tipo_equipo_nuevo = ref('')
const laboratorio_equipo_nuevo = ref('')
const estado_equipo_nuevo = ref('Operativo')
const mensaje_error_actualizar = ref('')

function abrir_formulario() {
  mensaje_error_registro.value = ''

  const dialog_crear_equipo = document.getElementById('dialog_crear_equipo')
  dialog_crear_equipo.showModal()
}

function cerrar_formulario() {
  const dialog_crear_equipo = document.getElementById('dialog_crear_equipo')
  dialog_crear_equipo.close()
}

function abrir_formulario_eliminar(equipo) {
  codigo_equipo_eliminar.value = equipo.equ_codigo
  mensaje_error_eliminar.value = ''

  const obtener_dialog_eliminar = document.getElementById('dialog_eliminar_equipo')
  obtener_dialog_eliminar.showModal()
}

function cerrar_formulario_eliminar() {
  const obtener_dialog_eliminar = document.getElementById('dialog_eliminar_equipo')
  obtener_dialog_eliminar.close()
}

function abrir_formulario_actualizar(equipo) {
  codigo_equipo_actual.value = equipo.equ_codigo
  codigo_equipo_nuevo.value = equipo.equ_codigo
  tipo_equipo_nuevo.value = equipo.equ_tipo
  laboratorio_equipo_nuevo.value = equipo.lab_id ?? ''
  estado_equipo_nuevo.value = equipo.equ_estado
  mensaje_error_actualizar.value = ''

  const obtener_dialog_actualizar = document.getElementById('dialog_actualizar_equipo')
  obtener_dialog_actualizar.showModal()
}

function cerrar_formulario_actualizar() {
  const obtener_dialog_actualizar = document.getElementById('dialog_actualizar_equipo')
  obtener_dialog_actualizar.close()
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
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        codigo: equipo_nuevo_codigo.value,
        tipo: equipo_nuevo_tipo.value,
        laboratorio: equipo_nuevo_laboratorio.value,
        estado: equipo_nuevo_estado.value,
      }),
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

async function eliminar_equipo() {
  try {
    const respuesta_eliminar = await fetch('http://localhost:3000/reservas/eliminar_equipo', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        codigo: codigo_equipo_eliminar.value,
      }),
    })

    const datos_respuesta = await respuesta_eliminar.json()

    if (!respuesta_eliminar.ok) {
      mensaje_error_eliminar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_eliminar.value = ''
    codigo_equipo_eliminar.value = ''

    cerrar_formulario_eliminar()
    obtener_equipos()
  } catch (error) {
    mensaje_error_eliminar.value = 'No se pudo conectar con el servidor para eliminar el equipo'
  }
}

async function actualizar_equipo() {
  try {
    const respuesta_actualizar = await fetch('http://localhost:3000/reservas/actualizar_equipo', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        codigo_actual: codigo_equipo_actual.value,
        codigo_nuevo: codigo_equipo_nuevo.value,
        tipo_nuevo: tipo_equipo_nuevo.value,
        laboratorio_nuevo: laboratorio_equipo_nuevo.value,
        estado_nuevo: estado_equipo_nuevo.value,
      }),
    })

    const datos_respuesta = await respuesta_actualizar.json()

    if (!respuesta_actualizar.ok) {
      mensaje_error_actualizar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_actualizar.value = ''
    codigo_equipo_actual.value = ''
    codigo_equipo_nuevo.value = ''
    tipo_equipo_nuevo.value = ''
    laboratorio_equipo_nuevo.value = ''
    estado_equipo_nuevo.value = 'Operativo'

    cerrar_formulario_actualizar()
    obtener_equipos()
  } catch (error) {
    mensaje_error_actualizar.value = 'No se pudo conectar con el servidor para actualizar el equipo'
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

      
    </header>

    <section>
      <h2>Equipos registrados</h2>

      <button type="button" @click="abrir_formulario">Registrar equipo</button>

      <p v-if="mensaje_error" class="mensaje-error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Tipo</th>
            <th scope="col">Laboratorio</th>
            <th scope="col">Estado</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="equipo in equipos_obtenidos" :key="equipo.equ_codigo">
            <td>{{ equipo.equ_codigo }}</td>
            <td>{{ equipo.equ_tipo }}</td>
            <td>{{ equipo.lab_nombre }}</td>
            <td>{{ equipo.equ_estado }}</td>
            <td>
              <button type="button" @click="abrir_formulario_actualizar(equipo)">
                Actualizar
              </button>

              <button type="button" @click="abrir_formulario_eliminar(equipo)">
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_crear_equipo" aria-labelledby="titulo_registro_equipo">
      <h2 id="titulo_registro_equipo">Registro de nuevos equipos</h2>

      <p v-if="mensaje_error_registro" class="mensaje-error">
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

    <dialog id="dialog_eliminar_equipo" aria-labelledby="titulo_eliminar_equipo">
      <h2 id="titulo_eliminar_equipo">Eliminar equipo</h2>

      <p>¿Está seguro de eliminar este equipo?</p>

      <p v-if="mensaje_error_eliminar" class="mensaje-error">
        {{ mensaje_error_eliminar }}
      </p>

      <form @submit.prevent="eliminar_equipo">
        <button type="button" @click="cerrar_formulario_eliminar">No, cancelar</button>

        <button type="submit">Sí, eliminar</button>
      </form>
    </dialog>

    <dialog id="dialog_actualizar_equipo" aria-labelledby="titulo_actualizar_equipo">
      <h2 id="titulo_actualizar_equipo">Actualizar equipo</h2>

      <p v-if="mensaje_error_actualizar" class="mensaje-error">
        {{ mensaje_error_actualizar }}
      </p>

      <form @submit.prevent="actualizar_equipo">
        <label for="codigo_equipo_nuevo">Nuevo código del equipo</label>
        <input id="codigo_equipo_nuevo" type="text" v-model="codigo_equipo_nuevo" required />

        <label for="tipo_equipo_nuevo">Nuevo tipo de equipo</label>
        <input id="tipo_equipo_nuevo" type="text" v-model="tipo_equipo_nuevo" required />

        <label for="laboratorio_equipo_nuevo">Laboratorio</label>
        <select id="laboratorio_equipo_nuevo" v-model="laboratorio_equipo_nuevo" required>
          <option disabled value="">Seleccione un laboratorio</option>
          <option :value="1">Laboratorio 1</option>
          <option :value="2">Laboratorio 2</option>
          <option :value="3">Laboratorio 3</option>
        </select>

        <label for="estado_equipo_nuevo">Estado</label>
        <select id="estado_equipo_nuevo" v-model="estado_equipo_nuevo" required>
          <option value="Operativo">Operativo</option>
          <option value="Dañado">Dañado</option>
          <option value="En reparación">En reparación</option>
        </select>

        <button type="button" @click="cerrar_formulario_actualizar">Cancelar</button>

        <button type="submit">Guardar cambios</button>
      </form>
    </dialog>
  </main>
</template>
