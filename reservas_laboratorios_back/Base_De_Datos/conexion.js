
const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, 'reservas_labs_datos.db'))

db.pragma('foreign_keys = ON')

module.exports = db
