<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const bloqueos_obtenidos = ref([])
const laboratorios_obtenidos = ref([])
const mensaje_error = ref('')

const laboratorio_bloqueo = ref('')
const inicio_bloqueo = ref('')
const fin_bloqueo = ref('')
const motivo_bloqueo = ref('')
const mensaje_error_crear = ref('')

const bloqueo_seleccionado = ref(null)

const laboratorio_bloqueo_actualizar = ref('')
const inicio_bloqueo_actualizar = ref('')
const fin_bloqueo_actualizar = ref('')
const motivo_bloqueo_actualizar = ref('')
const mensaje_error_actualizar = ref('')

const bloqueo_seleccionado_eliminar = ref(null)
const mensaje_error_eliminar = ref('')

function abrir_formulario_crear() {
    mensaje_error_crear.value = ''

    const dialog_crear = document.getElementById('dialog_crear_bloqueo')
    dialog_crear.showModal()
}

function cerrar_formulario_crear() {
    const dialog_crear = document.getElementById('dialog_crear_bloqueo')
    dialog_crear.close()
}

function abrir_formulario_actualizar(bloqueo) {
    bloqueo_seleccionado.value = bloqueo.blo_id

    laboratorio_bloqueo_actualizar.value = bloqueo.lab_id
    inicio_bloqueo_actualizar.value = bloqueo.blo_inicio.replace(' ', 'T').slice(0, 16)
    fin_bloqueo_actualizar.value = bloqueo.blo_fin.replace(' ', 'T').slice(0, 16)
    motivo_bloqueo_actualizar.value = bloqueo.blo_motivo
    mensaje_error_actualizar.value = ''

    const dialog_actualizar = document.getElementById('dialog_actualizar_bloqueo')
    dialog_actualizar.showModal()
}

function cerrar_formulario_actualizar() {
    const dialog_actualizar = document.getElementById('dialog_actualizar_bloqueo')
    dialog_actualizar.close()
}

function abrir_formulario_eliminar(bloqueo) {
    bloqueo_seleccionado_eliminar.value = bloqueo.blo_id
    mensaje_error_eliminar.value = ''

    const dialog_eliminar = document.getElementById('dialog_eliminar_bloqueo')
    dialog_eliminar.showModal()
}

function cerrar_formulario_eliminar() {
    const dialog_eliminar = document.getElementById('dialog_eliminar_bloqueo')
    dialog_eliminar.close()
}

async function obtener_bloqueos() {
    try {
        const respuesta = await fetch('http://localhost:3000/reservas/obtener_bloqueos', {
            credentials: 'include',
        })

        const datos_bloqueos = await respuesta.json()

        if (!respuesta.ok) {
            mensaje_error.value = datos_bloqueos.mensaje
            return
        }

        mensaje_error.value = ''
        bloqueos_obtenidos.value = datos_bloqueos
    } catch (error) {
        mensaje_error.value = 'No se pudo conectar con el servidor para obtener los bloqueos'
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
    } catch (error) {
        mensaje_error.value = 'No se pudo conectar con el servidor para obtener los laboratorios'
    }
}

onMounted(async () => {
    await obtener_bloqueos()
    await obtener_laboratorios()
})

async function crear_bloqueo() {
    try {
        const respuesta_crear = await fetch('http://localhost:3000/reservas/crear_bloqueos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                lab_id: Number(laboratorio_bloqueo.value),
                inicio: inicio_bloqueo.value.replace('T', ' ') + ':00',
                fin: fin_bloqueo.value.replace('T', ' ') + ':00',
                motivo: motivo_bloqueo.value,
            }),
        })

        const datos_respuesta = await respuesta_crear.json()

        if (!respuesta_crear.ok) {
            mensaje_error_crear.value = datos_respuesta.mensaje
            return
        }

        mensaje_error_crear.value = ''
        laboratorio_bloqueo.value = ''
        inicio_bloqueo.value = ''
        fin_bloqueo.value = ''
        motivo_bloqueo.value = ''

        cerrar_formulario_crear()
        obtener_bloqueos()
    } catch (error) {
        mensaje_error_crear.value = 'No se pudo conectar con el servidor para crear el bloqueo'
    }
}

async function actualizar_bloqueo() {
    try {
        const respuesta_actualizar = await fetch('http://localhost:3000/reservas/actualizar_bloqueos', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                id: bloqueo_seleccionado.value,
                lab_id: Number(laboratorio_bloqueo_actualizar.value),
                inicio: inicio_bloqueo_actualizar.value.replace('T', ' ') + ':00',
                fin: fin_bloqueo_actualizar.value.replace('T', ' ') + ':00',
                motivo: motivo_bloqueo_actualizar.value,
            }),
        })

        const datos_respuesta = await respuesta_actualizar.json()

        if (!respuesta_actualizar.ok) {
            mensaje_error_actualizar.value = datos_respuesta.mensaje
            return
        }

        mensaje_error_actualizar.value = ''

        cerrar_formulario_actualizar()
        obtener_bloqueos()
    } catch (error) {
        mensaje_error_actualizar.value = 'No se pudo conectar con el servidor para actualizar el bloqueo'
    }
}

async function eliminar_bloqueo() {
    try {
        const respuesta_eliminar = await fetch('http://localhost:3000/reservas/eliminar_bloqueos', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
                id: bloqueo_seleccionado_eliminar.value,
            }),
        })

        const datos_respuesta = await respuesta_eliminar.json()

        if (!respuesta_eliminar.ok) {
            mensaje_error_eliminar.value = datos_respuesta.mensaje
            return
        }

        mensaje_error_eliminar.value = ''

        cerrar_formulario_eliminar()
        obtener_bloqueos()
    } catch (error) {
        mensaje_error_eliminar.value = 'No se pudo conectar con el servidor para eliminar el bloqueo'
    }
}

</script>

<template>
    <main>
        <header>
            <h1>Gestión de bloqueos</h1>

            <button type="button" @click="router.push('/admin')">
                Volver al panel del administrador
            </button>
        </header>

        <section>
            <h2>Bloqueos registrados</h2>

            <p v-if="mensaje_error" class="mensaje-error">
                {{ mensaje_error }}
            </p>

            <button type="button" @click="abrir_formulario_crear">
                Registrar bloqueo
            </button>

            <table>
                <thead>
                    <tr>
                        <th scope="col">Laboratorio</th>
                        <th scope="col">Fecha y hora de inicio</th>
                        <th scope="col">Fecha y hora de finalización</th>
                        <th scope="col">Motivo</th>
                        <th scope="col">Acción</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="bloqueo in bloqueos_obtenidos" :key="bloqueo.blo_id">
                        <td>{{ bloqueo.lab_nombre }}</td>
                        <td>{{ bloqueo.blo_inicio.slice(0, 16) }}</td>
                        <td>{{ bloqueo.blo_fin.slice(0, 16) }}</td>
                        <td>{{ bloqueo.blo_motivo }}</td>
                        <td>
                            <button type="button" @click="abrir_formulario_actualizar(bloqueo)">
                                Actualizar
                            </button>

                            <button type="button" @click="abrir_formulario_eliminar(bloqueo)">
                                Eliminar
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>

        <dialog id="dialog_crear_bloqueo" aria-labelledby="titulo_crear_bloqueo">
            <h2 id="titulo_crear_bloqueo">Registrar bloqueo</h2>

            <p v-if="mensaje_error_crear" class="mensaje-error">
                {{ mensaje_error_crear }}
            </p>

            <form @submit.prevent="crear_bloqueo">
                <label for="laboratorio_bloqueo">Laboratorio</label>

                <select id="laboratorio_bloqueo" v-model="laboratorio_bloqueo" required>
                    <option value="" disabled>Seleccione un laboratorio</option>

                    <option v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id"
                        :value="laboratorio.lab_id">
                        {{ laboratorio.lab_nombre }}
                    </option>
                </select>

                <label for="inicio_bloqueo">Fecha y hora de inicio</label>

                <input id="inicio_bloqueo" type="datetime-local" v-model="inicio_bloqueo" required />

                <label for="fin_bloqueo">Fecha y hora de finalización</label>

                <input id="fin_bloqueo" type="datetime-local" v-model="fin_bloqueo" required />

                <label for="motivo_bloqueo">Motivo</label>

                <textarea id="motivo_bloqueo" v-model="motivo_bloqueo" required></textarea>

                <button type="button" @click="cerrar_formulario_crear">
                    Cancelar
                </button>

                <button type="submit">Registrar</button>
            </form>
        </dialog>

        <dialog id="dialog_actualizar_bloqueo" aria-labelledby="titulo_actualizar_bloqueo">
            <h2 id="titulo_actualizar_bloqueo">Actualizar bloqueo</h2>

            <p v-if="mensaje_error_actualizar" class="mensaje-error">
                {{ mensaje_error_actualizar }}
            </p>

            <form @submit.prevent="actualizar_bloqueo">
                <label for="laboratorio_bloqueo_actualizar">Laboratorio</label>

                <select id="laboratorio_bloqueo_actualizar" v-model="laboratorio_bloqueo_actualizar" required>
                    <option v-for="laboratorio in laboratorios_obtenidos" :key="laboratorio.lab_id"
                        :value="laboratorio.lab_id">
                        {{ laboratorio.lab_nombre }}
                    </option>
                </select>

                <label for="inicio_bloqueo_actualizar">Fecha y hora de inicio</label>

                <input id="inicio_bloqueo_actualizar" type="datetime-local" v-model="inicio_bloqueo_actualizar"
                    required />

                <label for="fin_bloqueo_actualizar">Fecha y hora de finalización</label>

                <input id="fin_bloqueo_actualizar" type="datetime-local" v-model="fin_bloqueo_actualizar" required />

                <label for="motivo_bloqueo_actualizar">Motivo</label>

                <textarea id="motivo_bloqueo_actualizar" v-model="motivo_bloqueo_actualizar" required></textarea>

                <button type="button" @click="cerrar_formulario_actualizar">
                    Cancelar
                </button>

                <button type="submit">Guardar cambios</button>
            </form>
        </dialog>

        <dialog id="dialog_eliminar_bloqueo" aria-labelledby="titulo_eliminar_bloqueo">
            <h2 id="titulo_eliminar_bloqueo">Eliminar bloqueo</h2>

            <p>¿Está seguro de eliminar este bloqueo?</p>

            <p v-if="mensaje_error_eliminar" class="mensaje-error">
                {{ mensaje_error_eliminar }}
            </p>

            <form @submit.prevent="eliminar_bloqueo">
                <button type="button" @click="cerrar_formulario_eliminar">
                    No, cancelar
                </button>

                <button type="submit" class="boton-eliminar">
                    Sí, eliminar
                </button>
            </form>
        </dialog>
    </main>
</template>
