<script setup>
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'

const router = useRouter()

const usuarios_obtenidos = ref([])
const mensaje_error = ref('')
const mensaje_error_registro = ref('')
const correo_usuario_a_eliminar = ref('')
const mensaje_error_eliminar = ref('')

const correo_usuario_actual = ref('')
const nombre_usuario_actualizado = ref('')
const correo_usuario_actualizado = ref('')
const rol_usuario_actualizado = ref('E')
const mensaje_error_actualizar = ref('')

function abrir_formulario() {
  mensaje_error_registro.value = ''
  const obtener_dialog_usuario = document.getElementById('dialog_crear_usuario')
  obtener_dialog_usuario.showModal()
}

function cerrar_formulario() {
  const obtener_dialog_usuario = document.getElementById('dialog_crear_usuario')
  obtener_dialog_usuario.close()
}

function abrir_formulario_eliminar() {
  mensaje_error_eliminar.value = ''
  const obtener_dialog_eliminar = document.getElementById('dialog_eliminar_usuario')
  obtener_dialog_eliminar.showModal()
}

function cerrar_formulario_eliminar() {
  const obtener_dialog_eliminar = document.getElementById('dialog_eliminar_usuario')
  obtener_dialog_eliminar.close()
}

function abrir_formulario_actualizar() {
  mensaje_error_actualizar.value = ''

  const obtener_dialog_actualizar = document.getElementById('dialog_actualizar_usuario')
  obtener_dialog_actualizar.showModal()
}

function cerrar_formulario_actualizar() {
  const obtener_dialog_actualizar = document.getElementById('dialog_actualizar_usuario')
  obtener_dialog_actualizar.close()
}

const usuario_nuevo_nombre = ref('')
const usuario_nuevo_correo = ref('')
const usuario_nueva_contrasena = ref('')
const usuario_nuevo_rol = ref('E')

async function cerrar_sesion() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/cerrarSesion', {
      method: 'POST',
      credentials: 'include',
    })

    if (!respuesta.ok) {
      alert('No se pudo cerrar la sesión')
      return
    }

    router.push('/login')
  } catch (error) {
    alert('No se pudo conectar con el servidor')
  }
}

async function obtener_usuarios() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/pedir_usuarios', {
      credentials: 'include',
    })

    const datos_usuarios = await respuesta.json()

    if (!respuesta.ok) {
      mensaje_error.value = datos_usuarios.mensaje
      return
    }

    mensaje_error.value = ''
    usuarios_obtenidos.value = datos_usuarios
  } catch (error) {
    mensaje_error.value = 'No se pudo conectar con el servidor --> ' + error
  }
}

onMounted(() => {
  obtener_usuarios()
})

async function registrar_usuario() {
  try {
    const respuesta_crear = await fetch('http://localhost:3000/reservas/crear_usuarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        nombre: usuario_nuevo_nombre.value,
        correo: usuario_nuevo_correo.value,
        contrasena: usuario_nueva_contrasena.value,
        rol: usuario_nuevo_rol.value,
      }),
    })

    const datos_respuesta = await respuesta_crear.json()

    if (!respuesta_crear.ok) {
      mensaje_error_registro.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_registro.value = ''
    usuario_nuevo_nombre.value = ''
    usuario_nuevo_correo.value = ''
    usuario_nueva_contrasena.value = ''
    usuario_nuevo_rol.value = 'E'

    cerrar_formulario()
    obtener_usuarios()
  } catch (error) {
    mensaje_error_registro.value = 'No se pudo conectar con el servidor para crear el usuario'
  }
}

async function eliminar_usuario() {
  try {
    const respuesta_eliminar = await fetch('http://localhost:3000/reservas/eliminar_usuarios', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        correo: correo_usuario_a_eliminar.value,
      }),
    })

    const datos_respuesta = await respuesta_eliminar.json()

    if (!respuesta_eliminar.ok) {
      mensaje_error_eliminar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_eliminar.value = ''
    correo_usuario_a_eliminar.value = ''

    cerrar_formulario_eliminar()
    obtener_usuarios()
  } catch (error) {
    mensaje_error_eliminar.value = 'No se pudo conectar con el servidor para eliminar el usuario'
  }
}

async function actualizar_usuario() {
  try {
    const respuesta_actualizar = await fetch('http://localhost:3000/reservas/actualizar_usuarios', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        correo_actual: correo_usuario_actual.value,
        nombre_nuevo: nombre_usuario_actualizado.value,
        correo_nuevo: correo_usuario_actualizado.value,
        rol_nuevo: rol_usuario_actualizado.value,
      }),
    })

    const datos_respuesta = await respuesta_actualizar.json()

    if (!respuesta_actualizar.ok) {
      mensaje_error_actualizar.value = datos_respuesta.mensaje
      return
    }

    mensaje_error_actualizar.value = ''
    correo_usuario_actual.value = ''
    nombre_usuario_actualizado.value = ''
    correo_usuario_actualizado.value = ''
    rol_usuario_actualizado.value = 'E'

    cerrar_formulario_actualizar()
    obtener_usuarios()
  } catch (error) {
    mensaje_error_actualizar.value =
      'No se pudo conectar con el servidor para actualizar el usuario'
  }
}
</script>

<template>
  <main>
    <header>
      <h1>Panel del Administrador</h1>

      <button type="button" @click="cerrar_sesion">Cerrar sesión</button>
    </header>

    <section>
      <h2>Usuarios registrados</h2>

      <button type="button" @click="abrir_formulario">Registrar usuario</button>
      <button type="button" @click="abrir_formulario_eliminar">Eliminar un usuario</button>
      <button type="button" @click="abrir_formulario_actualizar">Actualizar usuario</button>

      <p v-if="mensaje_error">{{ mensaje_error }}</p>

      <table>
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col">Correo</th>
            <th scope="col">Rol</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="usuario in usuarios_obtenidos" :key="usuario.usu_id">
            <td>{{ usuario.usu_nombre }}</td>
            <td>{{ usuario.usu_correo }}</td>
            <td>{{ usuario.usu_rol === 'D' ? 'Docente' : 'Estudiante' }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <dialog id="dialog_crear_usuario" aria-labelledby="titulo_registro">
      <h2 id="titulo_registro">Registro de usuarios</h2>

      <p v-if="mensaje_error_registro">
        {{ mensaje_error_registro }}
      </p>

      <form @submit.prevent="registrar_usuario">
        <label for="nombre">Nombre completo</label>
        <input id="nombre" type="text" v-model="usuario_nuevo_nombre" required />

        <label for="correo">Correo electrónico</label>
        <input id="correo" type="email" v-model="usuario_nuevo_correo" required />

        <label for="contrasena">Contraseña</label>
        <input id="contrasena" type="password" v-model="usuario_nueva_contrasena" required />

        <label for="rol">Rol</label>
        <select id="rol" v-model="usuario_nuevo_rol">
          <option value="E">Estudiante</option>
          <option value="D">Docente</option>
        </select>

        <button type="button" @click="cerrar_formulario">Cancelar</button>

        <button type="submit">Guardar usuario</button>
      </form>
    </dialog>

    <dialog id="dialog_eliminar_usuario" aria-labelledby="titulo_eliminar">
      <h2 id="titulo_eliminar">Eliminar usuario</h2>

      <p>Ingrese el correo electrónico del usuario que desea eliminar.</p>

      <p v-if="mensaje_error_eliminar">
        {{ mensaje_error_eliminar }}
      </p>

      <form @submit.prevent="eliminar_usuario">
        <label for="correo_usuario_a_eliminar">Correo electrónico</label>
        <input
          id="correo_usuario_a_eliminar"
          type="email"
          v-model="correo_usuario_a_eliminar"
          required
        />

        <button type="button" @click="cerrar_formulario_eliminar">Cancelar</button>

        <button type="submit">Eliminar usuario</button>
      </form>
    </dialog>

    <dialog id="dialog_actualizar_usuario" aria-labelledby="titulo_actualizar_usuario">
      <h2 id="titulo_actualizar_usuario">Actualizar usuario</h2>

      <p>
        Ingrese el correo actual del usuario que desea actualizar y los nuevos datos que tendra.
      </p>

      <p v-if="mensaje_error_actualizar">
        {{ mensaje_error_actualizar }}
      </p>

      <form @submit.prevent="actualizar_usuario">
        <label for="correo_usuario_actual">Correo actual del usuario</label>
        <input id="correo_usuario_actual" type="email" v-model="correo_usuario_actual" required />

        <label for="nombre_usuario_actualizado">Nuevo nombre completo</label>
        <input
          id="nombre_usuario_actualizado"
          type="text"
          v-model="nombre_usuario_actualizado"
          required
        />

        <label for="correo_usuario_actualizado">Nuevo correo electrónico</label>
        <input
          id="correo_usuario_actualizado"
          type="email"
          v-model="correo_usuario_actualizado"
          required
        />

        <label for="rol_usuario_actualizado">Nuevo rol</label>
        <select id="rol_usuario_actualizado" v-model="rol_usuario_actualizado">
          <option value="E">Estudiante</option>
          <option value="D">Docente</option>
        </select>

        <button type="button" @click="cerrar_formulario_actualizar">Cancelar</button>

        <button type="submit">Guardar cambios</button>
      </form>
    </dialog>
  </main>
</template>
