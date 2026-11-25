<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const correo = ref('')
const contrasena = ref('')

async function Ejecutar_Inicio_Sesion() {
  try {
    const respuesta = await fetch('http://localhost:3000/reservas/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        correo: correo.value,
        contrasena: contrasena.value,
      }),
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
      alert(datos.mensaje)
      return
    }

    const rol = datos.rol

    if (rol === 'A') {
      router.push('/admin')
    } else if (rol === 'D') {
      router.push('/docente')
    } else if (rol === 'E') {
      router.push('/estudiante')
    }
  } catch (error) {
    alert('No se pudo conectar con el servidor')
  }
}
</script>

<template>
  <h1>Inicio de Sesion</h1>

  <form @submit.prevent="Ejecutar_Inicio_Sesion">

    <label for="correo">Correo electrónico:</label>
    <input type="email" id="correo" placeholder="Ingrese su correo" v-model="correo" />

    <label for="contrasena">Contraseña:</label>
    <input type="password" id="contrasena" placeholder="Ingrese su contraseña" v-model="contrasena"/>

    <button type = "submit" id="BotonLogin">Iniciar Sesion</button>
  </form>
</template>

<style scoped></style>
