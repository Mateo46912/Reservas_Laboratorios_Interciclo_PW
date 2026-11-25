
const bcrypt = require('bcryptjs')
const db = require('./conexion')

const usuarios = [
  ['Administrador', 'admins_test@ups.edu.ec', 'admin1234', 'A'],
  ['Docente', 'docente_test@ups.edu.ec', 'docente1234', 'D'],
  ['Estudiante', 'estudiante_test@ups.edu.ec', 'estudiante1234', 'E']
]

const insertar_usuario = db.prepare(`
  INSERT INTO USUARIOS
  (usu_nombre, usu_correo, usu_password, usu_rol)
  VALUES (?, ?, ?, ?)
`)

for (const usuario of usuarios) {

  const nombre = usuario[0]
  const correo = usuario[1]
  const contrasena = usuario[2]
  const rol = usuario[3]

  const hash = bcrypt.hashSync(contrasena, 10)

  const consulta_validacion = db.prepare(`
    SELECT usu_id
    FROM USUARIOS
    WHERE usu_correo = ?
  `)

  const ya_existe = consulta_validacion.get(correo)

  if (!ya_existe) {
    insertar_usuario.run(nombre, correo, hash, rol)
  }
}

console.log('Se registraron los usuarios iniciales')

db.close()
