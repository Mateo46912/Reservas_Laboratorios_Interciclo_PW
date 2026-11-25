<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

async function cerrar_sesion() {

  try {
    const respuesta = await fetch('http://localhost:3000/reservas/cerrarSesion', {
      method: 'POST',
      credentials: 'include'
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
</script>

<template>
  <h1>Vista del Administrador</h1>

  <button type="button" @click="cerrar_sesion">
    Cerrar sesión
  </button>
</template>
