const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const db = require('./Base_De_Datos/conexion')

const app = express()

app.use(cors())
app.use(express.json())



app.post('/reservas/login', async (req, res) => {

  const correo = req.body.correo
  const contrasena = req.body.contrasena

  if (!correo || !contrasena) {
    return res.status(400).json({
      mensaje: 'Ingrese un correo y una contraseña'
    })
  }

  const consulta = db.prepare(`
    SELECT *
    FROM USUARIOS
    WHERE usu_correo = ?
  `)

  const usuario = consulta.get(correo)

  if (!usuario) {
    return res.status(401).json({
      mensaje: 'El correo electronico no esta registrado'
    })
  }

  const coincide = await bcrypt.compare(
    contrasena,
    usuario.usu_password
  )

  if (!coincide) {
    return res.status(401).json({
      mensaje: 'La contraseña no es correcta'
    })
  }

  res.json({
    rol: usuario.usu_rol
  })

})


app.listen(3000, () => {
  console.log(`Se esta ejecutando el server en http://localhost:3000`)
})