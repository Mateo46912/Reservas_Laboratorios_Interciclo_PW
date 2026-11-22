const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors())
app.use(express.json())


app.listen(3000, () => {
  console.log(`Se esta ejecutando el server en http://localhost:3000`)
})