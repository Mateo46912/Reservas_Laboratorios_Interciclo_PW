const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const db = require('./Base_De_Datos/conexion')
const session = require('express-session')

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 2
  }
}))



function verificar_es_administrador(req, res, next) {

  if (!req.session.usuarioId) {
    return res.status(401).json({
      mensaje: 'Debe iniciar sesión'
    })
  }

  if (req.session.rol !== 'A') {
    return res.status(403).json({
      mensaje: 'No tiene permisos de administrador'
    })
  }

  next()

}

function verificar_sesion_valida(req, res, next) {

  if (!req.session.usuarioId) {
    return res.status(401).json({
      mensaje: 'Debe iniciar sesión'
    })
  }

  next()

}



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

  req.session.usuarioId = usuario.usu_id
  req.session.rol = usuario.usu_rol

  res.json({
    rol: usuario.usu_rol
  })

})

app.get('/reservas/sesion', (req, res) => {

  if (!req.session.usuarioId) {
    return res.status(401).json({
      mensaje: 'No ha realizado el inicio de sesión'
    })
  }

  res.json({
    rol: req.session.rol
  })

})

app.post('/reservas/cerrarSesion', (req, res) => {

  req.session.destroy((error) => {

    if (error) {
      return res.status(500).json({
        mensaje: 'No se pudo cerrar la sesión'
      })
    }

    res.clearCookie('connect.sid')

    res.json({
      mensaje: 'Sesión cerrada correctamente'
    })

  })

})


app.listen(3000, () => {
  console.log(`Se esta ejecutando el server en http://localhost:3000`)
})