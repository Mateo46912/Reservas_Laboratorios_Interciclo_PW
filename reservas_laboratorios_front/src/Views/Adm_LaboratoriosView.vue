<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const laboratorios_obtenidos = ref([])
const mensaje_error = ref('')

const nombre_laboratorio = ref('')
const ubicacion_laboratorio = ref('')
const capacidad_laboratorio = ref('')
const software_laboratorio = ref('')
const foto_laboratorio = ref('')
const estado_laboratorio = ref('Disponible')
const mensaje_error_crear = ref('')

const laboratorio_seleccionado = ref(null)

const nombre_laboratorio_actualizar = ref('')
const ubicacion_laboratorio_actualizar = ref('')
const capacidad_laboratorio_actualizar = ref('')
const software_laboratorio_actualizar = ref('')
const foto_laboratorio_actualizar = ref('')
const estado_laboratorio_actualizar = ref('')
const mensaje_error_actualizar = ref('')

const laboratorio_seleccionado_eliminar = ref(null)
const mensaje_error_eliminar = ref('')

const fotos_laboratorios = import.meta.glob('../assets/fotos/*', {
  eager: true,
  import: 'default',
  query: '?url',
})

function abrir_formulario_crear() {
  mensaje_error_crear.value = ''

  const dialog_crear = document.getElementById('dialog_crear_laboratorio')
  dialog_crear.showModal()
}

function cerrar_formulario_crear() {
  const dialog_crear = document.getElementById('dialog_crear_laboratorio')
  dialog_crear.close()
}

function abrir_formulario_actualizar(laboratorio) {
  laboratorio_seleccionado.value = laboratorio.lab_id

  nombre_laboratorio_actualizar.value = laboratorio.lab_nombre
  ubicacion_laboratorio_actualizar.value = laboratorio.lab_ubicacion
  capacidad_laboratorio_actualizar.value = laboratorio.lab_capacidad
  software_laboratorio_actualizar.value = laboratorio.lab_software
  foto_laboratorio_actualizar.value = laboratorio.lab_foto
  estado_laboratorio_actualizar.value = laboratorio.lab_estado
  mensaje_error_actualizar.value = ''

  const dialog_actualizar = document.getElementById('dialog_actualizar_laboratorio')
  dialog_actualizar.showModal()
}

function cerrar_formulario_actualizar() {
  const dialog_actualizar = document.getElementById('dialog_actualizar_laboratorio')
  dialog_actualizar.close()
}

function abrir_formulario_eliminar(laboratorio) {
  laboratorio_seleccionado_eliminar.value = laboratorio.lab_id
  mensaje_error_eliminar.value = ''

  const dialog_eliminar = document.getElementById('dialog_eliminar_laboratorio')
  dialog_eliminar.showModal()
}

function cerrar_formulario_eliminar() {
  const dialog_eliminar = document.getElementById('dialog_eliminar_laboratorio')
  dialog_eliminar.close()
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

    mensaje_error.value = ''
    laboratorios_obtenidos.value = datos_laboratorios
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor para obtener los laboratorios'
  }
}

function obtener_foto_laboratorio(foto) {
  const ruta_foto = '../assets/fotos/' + foto

  return fotos_laboratorios[ruta_foto] || foto
}

onMounted(() => {
  obtener_laboratorios()
})

async function crear_laboratorio() {
  try {
    const respuesta_crear = await fetch('http://localhost:3000/reservas/crear_laboratorios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        nombre: nombre_laboratorio.value,
        ubicacion: ubicacion_laboratorio.value,
        capacidad: Number(capacidad_laboratorio.value),
        software: software_laboratorio.value,
        foto: foto_laboratorio.value,
        estado: estado_laboratorio.value,
      }),
    })

    const datos_respuesta = await respuesta_crear.json()

    if (!respuesta_crear.ok) {
      mensaje_error_crear.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_crear.value = ''
    nombre_laboratorio.value = ''
    ubicacion_laboratorio.value = ''
    capacidad_laboratorio.value = ''
    software_laboratorio.value = ''
    foto_laboratorio.value = ''
    estado_laboratorio.value = 'Disponible'

    cerrar_formulario_crear()
    obtener_laboratorios()
  } catch (error) {
    mensaje_error_crear.value = 'No se pudo conectar con el servidor para crear el laboratorio'
  }
}

async function actualizar_laboratorio() {
  try {
    const respuesta_actualizar = await fetch(
      'http://localhost:3000/reservas/actualizar_laboratorios',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          id: laboratorio_seleccionado.value,
          nombre: nombre_laboratorio_actualizar.value,
          ubicacion: ubicacion_laboratorio_actualizar.value,
          capacidad: Number(capacidad_laboratorio_actualizar.value),
          software: software_laboratorio_actualizar.value,
          foto: foto_laboratorio_actualizar.value,
          estado: estado_laboratorio_actualizar.value,
        }),
      },
    )

    const datos_respuesta = await respuesta_actualizar.json()

    if (!respuesta_actualizar.ok) {
      mensaje_error_actualizar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_actualizar.value = ''

    cerrar_formulario_actualizar()
    obtener_laboratorios()
  } catch (error) {
    mensaje_error_actualizar.value =
      'No se pudo conectar con el servidor para actualizar el laboratorio'
  }
}

async function eliminar_laboratorio() {
  try {
    const respuesta_eliminar = await fetch('http://localhost:3000/reservas/eliminar_laboratorios', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        id: laboratorio_seleccionado_eliminar.value,
      }),
    })

    const datos_respuesta = await respuesta_eliminar.json()

    if (!respuesta_eliminar.ok) {
      mensaje_error_eliminar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_eliminar.value = ''

    cerrar_formulario_eliminar()
    obtener_laboratorios()
  } catch (error) {
    mensaje_error_eliminar.value =
      'No se pudo conectar con el servidor para eliminar el laboratorio'
  }
}
</script>

<template>
  <main>
    <header>
      <h1>Gestión de laboratorios</h1>

      <button type="button" @click="router.push('/admin')">
        Volver al panel del administrador
      </button>
    </header>

    <section>
      <h2>Laboratorios registrados</h2>

      <p v-if="mensaje_error" class="mensaje-error">{{ mensaje_error }}</p>

      <button type="button" @click="abrir_formulario_crear">Registrar laboratorio</button>

      <table>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col">Ubicación</th>
            <th scope="col">Capacidad</th>
            <th scope="col">Software</th>
            <th scope="col">Foto</th>
            <th scope="col">Estado</th>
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
              <img
                v-if="laboratorio.lab_foto && laboratorio.lab_foto !== 'pendiente'"
                :src="obtener_foto_laboratorio(laboratorio.lab_foto)"
                :alt="laboratorio.lab_nombre"
                class="foto-laboratorio"
              />
              <span v-else>Sin fotografía</span>
            </td>
            <td>{{ laboratorio.lab_estado }}</td>
            <td>
              <button type="button" @click="abrir_formulario_actualizar(laboratorio)">
                Actualizar
              </button>

              <button type="button" @click="abrir_formulario_eliminar(laboratorio)">
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_crear_laboratorio" aria-labelledby="titulo_crear_laboratorio">
      <h2 id="titulo_crear_laboratorio">Registrar laboratorio</h2>

      <p v-if="mensaje_error_crear" class="mensaje-error">
        {{ mensaje_error_crear }}
      </p>

      <form @submit.prevent="crear_laboratorio">
        <label for="nombre_laboratorio">Nombre</label>
        <input id="nombre_laboratorio" type="text" v-model="nombre_laboratorio" required />

        <label for="ubicacion_laboratorio">Ubicación</label>
        <input id="ubicacion_laboratorio" type="text" v-model="ubicacion_laboratorio" />

        <label for="capacidad_laboratorio">Capacidad</label>
        <input
          id="capacidad_laboratorio"
          type="number"
          min="1"
          v-model="capacidad_laboratorio"
          required
        />

        <label for="software_laboratorio">Software</label>
        <textarea id="software_laboratorio" v-model="software_laboratorio"></textarea>

        <label for="foto_laboratorio">Foto (ruta o URL)</label>
        <input id="foto_laboratorio" type="text" v-model="foto_laboratorio" required />

        <label for="estado_laboratorio">Estado</label>
        <select id="estado_laboratorio" v-model="estado_laboratorio" required>
          <option value="Disponible">Disponible</option>
          <option value="Mantenimiento">Mantenimiento</option>
        </select>

        <button type="button" @click="cerrar_formulario_crear">Cancelar</button>
        <button type="submit">Registrar</button>
      </form>
    </dialog>

    <dialog id="dialog_actualizar_laboratorio" aria-labelledby="titulo_actualizar_laboratorio">
      <h2 id="titulo_actualizar_laboratorio">Actualizar laboratorio</h2>

      <p v-if="mensaje_error_actualizar" class="mensaje-error">
        {{ mensaje_error_actualizar }}
      </p>

      <form @submit.prevent="actualizar_laboratorio">
        <label for="nombre_laboratorio_actualizar">Nombre</label>
        <input
          id="nombre_laboratorio_actualizar"
          type="text"
          v-model="nombre_laboratorio_actualizar"
          required
        />

        <label for="ubicacion_laboratorio_actualizar">Ubicación</label>
        <input
          id="ubicacion_laboratorio_actualizar"
          type="text"
          v-model="ubicacion_laboratorio_actualizar"
        />

        <label for="capacidad_laboratorio_actualizar">Capacidad</label>
        <input
          id="capacidad_laboratorio_actualizar"
          type="number"
          min="1"
          v-model="capacidad_laboratorio_actualizar"
          required
        />

        <label for="software_laboratorio_actualizar">Software</label>
        <textarea
          id="software_laboratorio_actualizar"
          v-model="software_laboratorio_actualizar"
        ></textarea>

        <label for="foto_laboratorio_actualizar">Foto (ruta o URL)</label>
        <input
          id="foto_laboratorio_actualizar"
          type="text"
          v-model="foto_laboratorio_actualizar"
          required
        />

        <label for="estado_laboratorio_actualizar">Estado</label>
        <select id="estado_laboratorio_actualizar" v-model="estado_laboratorio_actualizar" required>
          <option value="Disponible">Disponible</option>
          <option value="Mantenimiento">Mantenimiento</option>
        </select>

        <button type="button" @click="cerrar_formulario_actualizar">Cancelar</button>
        <button type="submit">Guardar cambios</button>
      </form>
    </dialog>

    <dialog id="dialog_eliminar_laboratorio" aria-labelledby="titulo_eliminar_laboratorio">
      <h2 id="titulo_eliminar_laboratorio">Eliminar laboratorio</h2>

      <p>¿Está seguro de eliminar este laboratorio?</p>

      <p v-if="mensaje_error_eliminar" class="mensaje-error">
        {{ mensaje_error_eliminar }}
      </p>

      <form @submit.prevent="eliminar_laboratorio">
        <button type="button" @click="cerrar_formulario_eliminar">No, cancelar</button>

        <button type="submit">Sí, eliminar</button>
      </form>
    </dialog>
  </main>
</template>
