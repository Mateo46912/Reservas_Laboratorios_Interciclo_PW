
const fs = require('fs')
const path = require('path')
const db = require('./Base_De_Datos/conexion')

const sql = fs.readFileSync(
  path.join(__dirname, 'Base_De_Datos', 'esquema.sql'),
  'utf8'
)

db.exec(sql)

console.log('Se crearon las tablas de la base de datos')

db.close()
