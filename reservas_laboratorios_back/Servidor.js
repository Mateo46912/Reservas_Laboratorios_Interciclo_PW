const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const db = require("./Base_De_Datos/conexion");
const session = require("express-session");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 2,
    },
  }),
);

function verificar_es_administrador(req, res, next) {
  if (!req.session.usuarioId) {
    return res.status(401).json({
      mensaje: "Debe iniciar sesión",
    });
  }

  if (req.session.rol !== "A") {
    return res.status(403).json({
      mensaje: "No tiene permisos de administrador",
    });
  }

  next();
}

function verificar_sesion_valida(req, res, next) {
  if (!req.session.usuarioId) {
    return res.status(401).json({
      mensaje: "Debe iniciar sesión",
    });
  }

  next();
}

app.post("/reservas/login", async (req, res) => {
  const correo = req.body.correo;
  const contrasena = req.body.contrasena;

  if (!correo || !contrasena) {
    return res.status(400).json({
      mensaje: "Ingrese un correo y una contraseña",
    });
  }

  const consulta = db.prepare(`
    SELECT *
    FROM USUARIOS
    WHERE usu_correo = ?
  `);

  const usuario = consulta.get(correo);

  if (!usuario) {
    return res.status(401).json({
      mensaje: "El correo electronico no esta registrado",
    });
  }

  const coincide = await bcrypt.compare(contrasena, usuario.usu_password);

  if (!coincide) {
    return res.status(401).json({
      mensaje: "La contraseña no es correcta",
    });
  }

  req.session.usuarioId = usuario.usu_id;
  req.session.rol = usuario.usu_rol;

  res.json({
    rol: usuario.usu_rol,
  });
});

app.get("/reservas/sesion", (req, res) => {
  if (!req.session.usuarioId) {
    return res.status(401).json({
      mensaje: "No ha realizado el inicio de sesión",
    });
  }

  res.json({
    rol: req.session.rol,
  });
});

app.post("/reservas/cerrarSesion", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        mensaje: "No se pudo cerrar la sesión",
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      mensaje: "Sesión cerrada correctamente",
    });
  });
});

app.get("/reservas/pedir_usuarios", verificar_es_administrador, (req, res) => {
  const consulta_usuarios = db.prepare(`
    SELECT usu_id, usu_nombre, usu_correo, usu_rol
    FROM USUARIOS
    WHERE usu_rol IN ('D', 'E')
  `);

  const usuarios_obtenidos = consulta_usuarios.all();

  res.json(usuarios_obtenidos);
});

app.post("/reservas/crear_usuarios", verificar_es_administrador, async (req, res) => {
  const nombre_nuevo = req.body.nombre;
  const correo_nuevo = req.body.correo;
  const contrasenia_nueva = req.body.contrasena;
  const rol_nuevo = req.body.rol;

  if (!nombre_nuevo || !correo_nuevo || !contrasenia_nueva || !rol_nuevo) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios",
    });
  }

  if (rol_nuevo !== "D" && rol_nuevo !== "E") {
    return res.status(400).json({
      mensaje: "El rol no es válido",
    });
  }

  const consultar_existe_usuario = db.prepare(`
    SELECT usu_id
    FROM USUARIOS
    WHERE usu_correo = ?
  `);

  const usuario_existente = consultar_existe_usuario.get(correo_nuevo);

  if (usuario_existente) {
    return res.status(409).json({
      mensaje: "El correo electrónico ya está registrado",
    });
  }

  const contrasenia_nueva_hash = await bcrypt.hash(contrasenia_nueva, 10);

  const consulta_insertar = db.prepare(`
    INSERT INTO USUARIOS
    (usu_nombre, usu_correo, usu_password, usu_rol)
    VALUES (?, ?, ?, ?)
  `);

  consulta_insertar.run(nombre_nuevo, correo_nuevo, contrasenia_nueva_hash, rol_nuevo);

  res.status(201).json({
    mensaje: "Usuario registrado correctamente",
  });
});

app.delete("/reservas/eliminar_usuarios", verificar_es_administrador, (req, res) => {
  const correo_a_eliminar = req.body.correo;

  if (!correo_a_eliminar) {
    return res.status(400).json({
      mensaje: "Ingrese el correo del usuario que desea eliminar",
    });
  }

  const consulta_usuario = db.prepare(`
    SELECT usu_id
    FROM USUARIOS
    WHERE usu_correo = ?
    AND usu_rol IN ('D', 'E')
  `);

  const usuario_encontrado = consulta_usuario.get(correo_a_eliminar);

  if (!usuario_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró un estudiante o docente con ese correo",
    });
  }

  const consulta_eliminar = db.prepare(`
    DELETE FROM USUARIOS
    WHERE usu_id = ?
  `);

  try {
    consulta_eliminar.run(usuario_encontrado.usu_id);

    res.json({
      mensaje: "Usuario eliminado correctamente",
    });
  } catch (error) {
    res.status(409).json({
      mensaje: "No se puede eliminar el usuario porque tiene registros relacionados",
    });
  }
});

app.put("/reservas/actualizar_usuarios", verificar_es_administrador, (req, res) => {
  const correo_actual = req.body.correo_actual;
  const nombre_nuevo = req.body.nombre_nuevo;
  const correo_nuevo = req.body.correo_nuevo;
  const rol_nuevo = req.body.rol_nuevo;

  if (!correo_actual || !nombre_nuevo || !correo_nuevo || !rol_nuevo) {
    return res.status(400).json({
      mensaje: "Debe llenar todos los campos",
    });
  }

  if (rol_nuevo !== "D" && rol_nuevo !== "E") {
    return res.status(400).json({
      mensaje: "El rol no es válido",
    });
  }

  const consulta_usuario = db.prepare(`
    SELECT usu_id
    FROM USUARIOS
    WHERE usu_correo = ?
    AND usu_rol IN ('D', 'E')
  `);

  const usuario_encontrado = consulta_usuario.get(correo_actual);

  if (!usuario_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró un estudiante o docente con ese correo",
    });
  }

  const consulta_correo = db.prepare(`
    SELECT usu_id
    FROM USUARIOS
    WHERE usu_correo = ?
    AND usu_id != ?
  `);

  const correo_existente = consulta_correo.get(correo_nuevo, usuario_encontrado.usu_id);

  if (correo_existente) {
    return res.status(409).json({
      mensaje: "El nuevo correo electrónico ya está registrado",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE USUARIOS
    SET usu_nombre = ?, usu_correo = ?, usu_rol = ?
    WHERE usu_id = ?
  `);

  consulta_actualizar.run(nombre_nuevo, correo_nuevo, rol_nuevo, usuario_encontrado.usu_id);

  res.json({
    mensaje: "Usuario actualizado correctamente",
  });
});

app.get("/reservas/obtener_equipos", verificar_es_administrador, (req, res) => {
  const consulta_equipos = db.prepare(`
    SELECT equ_codigo, equ_tipo, e.lab_id, lab_nombre, equ_estado
    FROM EQUIPOS e
    INNER JOIN LABORATORIOS l
    ON e.lab_id = l.lab_id
  `);

  const equipos_obtenidos = consulta_equipos.all();

  res.json(equipos_obtenidos);
});

app.post("/reservas/crear_equipos", verificar_es_administrador, (req, res) => {
  const codigo_nuevo = req.body.codigo;
  const tipo_nuevo = req.body.tipo;
  const laboratorio_nuevo = req.body.laboratorio;
  const estado_nuevo = req.body.estado;

  if (!codigo_nuevo || !tipo_nuevo || !laboratorio_nuevo || !estado_nuevo) {
    return res.status(400).json({
      mensaje: "Complete todos los campos",
    });
  }

  if (estado_nuevo !== "Operativo" && estado_nuevo !== "Dañado" && estado_nuevo !== "En reparación") {
    return res.status(400).json({
      mensaje: "El estado del equipo no es válido",
    });
  }

  const consulta_codigo = db.prepare(`
    SELECT equ_id
    FROM EQUIPOS
    WHERE equ_codigo = ?
  `);

  const equipo_existente = consulta_codigo.get(codigo_nuevo);

  if (equipo_existente) {
    return res.status(409).json({
      mensaje: "El código del equipo ya está registrado",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_existente = consulta_laboratorio.get(laboratorio_nuevo);

  if (!laboratorio_existente) {
    return res.status(404).json({
      mensaje: "El laboratorio seleccionado no existe",
    });
  }

  const consulta_insertar = db.prepare(`
    INSERT INTO EQUIPOS
    (equ_codigo, equ_tipo, lab_id, equ_estado)
    VALUES (?, ?, ?, ?)
  `);

  consulta_insertar.run(codigo_nuevo, tipo_nuevo, laboratorio_nuevo, estado_nuevo);

  res.status(201).json({
    mensaje: "Equipo registrado correctamente",
  });
});

app.delete("/reservas/eliminar_equipo", verificar_es_administrador, (req, res) => {
  const codigo_equipo_eliminar = req.body.codigo;

  if (!codigo_equipo_eliminar) {
    return res.status(400).json({
      mensaje: "Ingrese el código del equipo que desea eliminar",
    });
  }

  const consulta_equipo = db.prepare(`
    SELECT equ_id
    FROM EQUIPOS
    WHERE equ_codigo = ?
  `);

  const equipo_encontrado = consulta_equipo.get(codigo_equipo_eliminar);

  if (!equipo_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró un equipo con ese código",
    });
  }

  const consulta_eliminar = db.prepare(`
    DELETE FROM EQUIPOS
    WHERE equ_id = ?
  `);

  try {
    consulta_eliminar.run(equipo_encontrado.equ_id);

    res.json({
      mensaje: "Equipo eliminado correctamente",
    });
  } catch (error) {
    res.status(409).json({
      mensaje: "No se puede eliminar el equipo porque tiene reservas o incidencias relacionadas",
    });
  }
});

app.put("/reservas/actualizar_equipo", verificar_es_administrador, (req, res) => {
  const codigo_actual = req.body.codigo_actual;
  const codigo_nuevo = req.body.codigo_nuevo;
  const tipo_nuevo = req.body.tipo_nuevo;
  const laboratorio_nuevo = req.body.laboratorio_nuevo;
  const estado_nuevo = req.body.estado_nuevo;

  if (!codigo_actual || !codigo_nuevo || !tipo_nuevo || !laboratorio_nuevo || !estado_nuevo) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios",
    });
  }

  if (estado_nuevo !== "Operativo" && estado_nuevo !== "Dañado" && estado_nuevo !== "En reparación") {
    return res.status(400).json({
      mensaje: "El estado del equipo no es válido",
    });
  }

  const consulta_equipo = db.prepare(`
    SELECT equ_id
    FROM EQUIPOS
    WHERE equ_codigo = ?
  `);

  const equipo_encontrado = consulta_equipo.get(codigo_actual);

  if (!equipo_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró un equipo con ese código",
    });
  }

  const consulta_codigo = db.prepare(`
    SELECT equ_id
    FROM EQUIPOS
    WHERE equ_codigo = ?
    AND equ_id != ?
  `);

  const codigo_existente = consulta_codigo.get(codigo_nuevo, equipo_encontrado.equ_id);

  if (codigo_existente) {
    return res.status(409).json({
      mensaje: "El nuevo código ya está registrado en otro equipo",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_existente = consulta_laboratorio.get(laboratorio_nuevo);

  if (!laboratorio_existente) {
    return res.status(404).json({
      mensaje: "El laboratorio seleccionado no existe",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE EQUIPOS
    SET equ_codigo = ?, equ_tipo = ?, lab_id = ?, equ_estado = ?
    WHERE equ_id = ?
  `);

  consulta_actualizar.run(codigo_nuevo, tipo_nuevo, laboratorio_nuevo, estado_nuevo, equipo_encontrado.equ_id);

  res.json({
    mensaje: "Equipo actualizado correctamente",
  });
});

app.get("/reservas/obtener_incidencias", verificar_es_administrador, (req, res) => {
  const consulta_incidencias = db.prepare(`
  SELECT
    inc_id,
    usu_nombre,
    equ_codigo,
    equ_estado,
    inc_descripcion,
    inc_prioridad,
    inc_estado,
    inc_fecha
  FROM INCIDENCIAS
  INNER JOIN USUARIOS
  ON INCIDENCIAS.usu_id = USUARIOS.usu_id
  INNER JOIN EQUIPOS
  ON INCIDENCIAS.equ_id = EQUIPOS.equ_id
`);

  const incidencias_obtenidas = consulta_incidencias.all();

  res.json(incidencias_obtenidas);
});

app.post("/reservas/reportar_incidencia", verificar_sesion_valida, (req, res) => {
  const codigo_equipo = req.body.codigo;
  const descripcion_incidencia = req.body.descripcion;
  const prioridad_incidencia = req.body.prioridad;

  const id_usuario = req.session.usuarioId;
  const rol_usuario = req.session.rol;

  if (rol_usuario !== "D" && rol_usuario !== "E") {
    return res.status(403).json({
      mensaje: "Solo los docentes y estudiantes pueden reportar incidencias",
    });
  }

  if (!codigo_equipo || !descripcion_incidencia || !prioridad_incidencia) {
    return res.status(400).json({
      mensaje: "Complete todos los campos",
    });
  }

  if (descripcion_incidencia.trim() === "") {
    return res.status(400).json({
      mensaje: "Ingrese una descripción del problema",
    });
  }

  if (prioridad_incidencia !== "Baja" && prioridad_incidencia !== "Media" && prioridad_incidencia !== "Alta") {
    return res.status(400).json({
      mensaje: "La prioridad no es válida",
    });
  }

  const consulta_equipo = db.prepare(`
    SELECT equ_id
    FROM EQUIPOS
    WHERE equ_codigo = ?
  `);

  const equipo_encontrado = consulta_equipo.get(codigo_equipo);

  if (!equipo_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró un equipo con ese código",
    });
  }

  const consulta_insertar = db.prepare(`
    INSERT INTO INCIDENCIAS
    (usu_id, equ_id, inc_descripcion, inc_prioridad)
    VALUES (?, ?, ?, ?)
  `);

  const resultado_insercion = consulta_insertar.run(id_usuario, equipo_encontrado.equ_id, descripcion_incidencia, prioridad_incidencia);

  const id_incidencia = resultado_insercion.lastInsertRowid;

  const consulta_administradores = db.prepare(`
  SELECT usu_id
  FROM USUARIOS
  WHERE usu_rol = 'A'
`);

  const administradores = consulta_administradores.all();

  const crear_notificacion = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, inc_id, not_mensaje, not_tipo)
  VALUES (?, ?, ?, 'Incidencia')
`);

  for (const administrador of administradores) {
    crear_notificacion.run(administrador.usu_id, id_incidencia, "Nueva incidencia reportada en el equipo " + codigo_equipo);
  }

  res.status(201).json({
    mensaje: "Incidencia reportada correctamente",
  });
});

app.put("/reservas/actualizar_incidencia", verificar_es_administrador, (req, res) => {
  const id_incidencia = req.body.id;
  const estado_incidencia = req.body.estado;
  const estado_equipo = req.body.estado_equipo;

  if (!Number.isInteger(id_incidencia) || id_incidencia <= 0 || !estado_incidencia || !estado_equipo) {
    return res.status(400).json({
      mensaje: "Todos los campos son obligatorios",
    });
  }

  if (estado_incidencia !== "Pendiente" && estado_incidencia !== "En revisión" && estado_incidencia !== "Resuelta") {
    return res.status(400).json({
      mensaje: "El estado de la incidencia no es válido",
    });
  }

  if (estado_equipo !== "Operativo" && estado_equipo !== "Dañado" && estado_equipo !== "En reparación") {
    return res.status(400).json({
      mensaje: "El estado del equipo no es válido",
    });
  }

  const consulta_incidencia = db.prepare(`
    SELECT inc_id, usu_id, equ_id, inc_estado
    FROM INCIDENCIAS
    WHERE inc_id = ?
  `);

  const incidencia_encontrada = consulta_incidencia.get(id_incidencia);

  if (!incidencia_encontrada) {
    return res.status(404).json({
      mensaje: "No se encontró la incidencia",
    });
  }

  const consulta_actualizar_incidencia = db.prepare(`
    UPDATE INCIDENCIAS
    SET inc_estado = ?
    WHERE inc_id = ?
  `);

  const consulta_actualizar_equipo = db.prepare(`
    UPDATE EQUIPOS
    SET equ_estado = ?
    WHERE equ_id = ?
  `);

  const consulta_notificacion = db.prepare(`
    INSERT INTO NOTIFICACIONES
    (usu_id, inc_id, not_mensaje, not_tipo)
    VALUES (?, ?, ?, 'Incidencia')
  `);

  const actualizar_todo = db.transaction(() => {
    consulta_actualizar_incidencia.run(estado_incidencia, id_incidencia);

    consulta_actualizar_equipo.run(estado_equipo, incidencia_encontrada.equ_id);

    if (incidencia_encontrada.inc_estado !== estado_incidencia) {
      consulta_notificacion.run(incidencia_encontrada.usu_id, id_incidencia, "Su incidencia fue actualizada al estado: " + estado_incidencia);
    }
  });

  actualizar_todo();

  res.json({
    mensaje: "Incidencia y equipo actualizados correctamente",
  });
});

app.get("/reservas/obtener_laboratorios", verificar_es_administrador, (req, res) => {
  const consulta_laboratorios = db.prepare(`
    SELECT lab_id, lab_nombre, lab_ubicacion, lab_capacidad,
           lab_software, lab_foto, lab_estado
    FROM LABORATORIOS
    ORDER BY lab_id
  `);

  const laboratorios_obtenidos = consulta_laboratorios.all();

  res.json(laboratorios_obtenidos);
});

app.post("/reservas/crear_laboratorios", verificar_es_administrador, (req, res) => {
  const nombre_laboratorio = req.body.nombre;
  const ubicacion_laboratorio = req.body.ubicacion;
  const capacidad_laboratorio = req.body.capacidad;
  const software_laboratorio = req.body.software;
  const foto_laboratorio = req.body.foto;
  const estado_laboratorio = req.body.estado;

  if (!nombre_laboratorio || !foto_laboratorio || !Number.isInteger(capacidad_laboratorio)) {
    return res.status(400).json({
      mensaje: "Ingrese correctamente los campos obligatorios",
    });
  }

  if (nombre_laboratorio.trim() === "" || foto_laboratorio.trim() === "" || capacidad_laboratorio <= 0) {
    return res.status(400).json({
      mensaje: "El nombre, la foto y la capacidad deben ser válidos",
    });
  }

  if (estado_laboratorio !== "Disponible" && estado_laboratorio !== "Mantenimiento") {
    return res.status(400).json({
      mensaje: "El estado del laboratorio no es válido",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_nombre = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(nombre_laboratorio.trim());

  if (laboratorio_encontrado) {
    return res.status(409).json({
      mensaje: "Ya existe un laboratorio con ese nombre",
    });
  }

  try {
    const consulta_insertar = db.prepare(`
      INSERT INTO LABORATORIOS
      (lab_nombre, lab_ubicacion, lab_capacidad, lab_software, lab_foto, lab_estado)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    consulta_insertar.run(
      nombre_laboratorio.trim(),
      ubicacion_laboratorio,
      capacidad_laboratorio,
      software_laboratorio,
      foto_laboratorio.trim(),
      estado_laboratorio,
    );

    res.status(201).json({
      mensaje: "Laboratorio registrado correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "No se pudo registrar el laboratorio",
    });
  }
});

app.put("/reservas/actualizar_laboratorios", verificar_es_administrador, (req, res) => {
  const id_laboratorio = req.body.id;
  const nombre_laboratorio = req.body.nombre;
  const ubicacion_laboratorio = req.body.ubicacion;
  const capacidad_laboratorio = req.body.capacidad;
  const software_laboratorio = req.body.software;
  const foto_laboratorio = req.body.foto;
  const estado_laboratorio = req.body.estado;

  if (!Number.isInteger(id_laboratorio) || id_laboratorio <= 0 || !nombre_laboratorio || !foto_laboratorio || !Number.isInteger(capacidad_laboratorio)) {
    return res.status(400).json({
      mensaje: "Ingrese correctamente los campos obligatorios",
    });
  }

  if (nombre_laboratorio.trim() === "" || foto_laboratorio.trim() === "" || capacidad_laboratorio <= 0) {
    return res.status(400).json({
      mensaje: "El nombre, la foto y la capacidad deben ser válidos",
    });
  }

  if (estado_laboratorio !== "Disponible" && estado_laboratorio !== "Mantenimiento") {
    return res.status(400).json({
      mensaje: "El estado del laboratorio no es válido",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró el laboratorio",
    });
  }

  const consulta_nombre = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_nombre = ? AND lab_id != ?
  `);

  const nombre_encontrado = consulta_nombre.get(nombre_laboratorio.trim(), id_laboratorio);

  if (nombre_encontrado) {
    return res.status(409).json({
      mensaje: "Ya existe otro laboratorio con ese nombre",
    });
  }

  try {
    const consulta_actualizar = db.prepare(`
      UPDATE LABORATORIOS
      SET lab_nombre = ?, lab_ubicacion = ?, lab_capacidad = ?,
          lab_software = ?, lab_foto = ?, lab_estado = ?
      WHERE lab_id = ?
    `);

    consulta_actualizar.run(
      nombre_laboratorio.trim(),
      ubicacion_laboratorio,
      capacidad_laboratorio,
      software_laboratorio,
      foto_laboratorio.trim(),
      estado_laboratorio,
      id_laboratorio,
    );

    res.json({
      mensaje: "Laboratorio actualizado correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "No se pudo actualizar el laboratorio",
    });
  }
});

app.delete("/reservas/eliminar_laboratorios", verificar_es_administrador, (req, res) => {
  const id_laboratorio = req.body.id;

  if (!Number.isInteger(id_laboratorio) || id_laboratorio <= 0) {
    return res.status(400).json({
      mensaje: "El ID del laboratorio no es válido",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró el laboratorio",
    });
  }

  try {
    const consulta_eliminar = db.prepare(`
      DELETE FROM LABORATORIOS
      WHERE lab_id = ?
    `);

    consulta_eliminar.run(id_laboratorio);

    res.json({
      mensaje: "Laboratorio eliminado correctamente",
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      return res.status(409).json({
        mensaje: "No se puede eliminar el laboratorio porque tiene registros asociados",
      });
    }

    res.status(500).json({
      mensaje: "No se pudo eliminar el laboratorio",
    });
  }
});

app.get("/reservas/obtener_equipos_disponibles", verificar_sesion_valida, (req, res) => {
  if (req.session.rol !== "E") {
    return res.status(403).json({
      mensaje: "Solo los estudiantes pueden consultar los equipos para reservar",
    });
  }

  const consulta_equipos = db.prepare(`
    SELECT EQUIPOS.equ_id, EQUIPOS.equ_codigo, EQUIPOS.equ_tipo,
           LABORATORIOS.lab_nombre, EQUIPOS.equ_estado
    FROM EQUIPOS
    INNER JOIN LABORATORIOS ON EQUIPOS.lab_id = LABORATORIOS.lab_id
    WHERE EQUIPOS.equ_estado = 'Operativo'
      AND LABORATORIOS.lab_estado = 'Disponible'
    ORDER BY EQUIPOS.equ_codigo
  `);

  const equipos_obtenidos = consulta_equipos.all();

  res.json(equipos_obtenidos);
});

function obtener_ocupacion_maxima(id_laboratorio, inicio_reserva, fin_reserva) {
  const consulta_capacidad = db.prepare(`
    SELECT res_inicio, res_fin
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_tipo = 'E'
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const reservas_obtenidas = consulta_capacidad.all(
    id_laboratorio, fin_reserva, inicio_reserva
  );

  const momentos = [inicio_reserva.slice(0, 16)];

  for (const reserva of reservas_obtenidas) {
    const inicio = reserva.res_inicio.slice(0, 16);

    if (inicio > inicio_reserva.slice(0, 16)) {
      momentos.push(inicio);
    }
  }

  let ocupacion_maxima = 0;

  for (const momento of momentos) {
    let cantidad_ocupados = 0;

    for (const reserva of reservas_obtenidas) {
      if (reserva.res_inicio.slice(0, 16) <= momento &&
        reserva.res_fin.slice(0, 16) > momento) {
        cantidad_ocupados++;
      }
    }

    if (cantidad_ocupados > ocupacion_maxima) {
      ocupacion_maxima = cantidad_ocupados;
    }
  }

  return ocupacion_maxima;
}

app.post("/reservas/crear_reserva_equipo", verificar_sesion_valida, (req, res) => {
  const id_usuario = req.session.usuarioId;
  const rol_usuario = req.session.rol;

  const id_equipo = req.body.equipo_id;
  const fecha_reserva = req.body.fecha;
  const hora_inicio = req.body.hora_inicio;
  const hora_fin = req.body.hora_fin;
  const motivo_reserva = req.body.motivo;

  if (rol_usuario !== "E") {
    return res.status(403).json({
      mensaje: "Solo los estudiantes pueden reservar equipos",
    });
  }

  if (
    !Number.isInteger(id_equipo) ||
    id_equipo <= 0 ||
    !fecha_reserva ||
    !hora_inicio ||
    !hora_fin ||
    typeof motivo_reserva !== "string" ||
    motivo_reserva.trim() === ""
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos de la reserva son obligatorios",
    });
  }

  if (typeof fecha_reserva !== "string" || typeof hora_inicio !== "string" || typeof hora_fin !== "string") {
    return res.status(400).json({
      mensaje: "Los datos de fecha y hora no son válidos",
    });
  }

  const formato_fecha = /^\d{4}-\d{2}-\d{2}$/;
  const formato_hora = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

  if (!formato_fecha.test(fecha_reserva) ||
    !formato_hora.test(hora_inicio) ||
    !formato_hora.test(hora_fin)) {
    return res.status(400).json({
      mensaje: "Ingrese fechas y horas válidas",
    });
  }

  const fecha_validada = new Date(fecha_reserva + "T00:00:00Z");

  if (isNaN(fecha_validada.getTime()) ||
    fecha_validada.toISOString().slice(0, 10) !== fecha_reserva) {
    return res.status(400).json({
      mensaje: "La fecha seleccionada no es válida",
    });
  }

  const fecha_actual = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Guayaquil",
  });

  if (fecha_reserva <= fecha_actual) {
    return res.status(400).json({
      mensaje: "Debe realizar la reserva con al menos un día de anticipación",
    });
  }

  if (hora_inicio >= hora_fin) {
    return res.status(400).json({
      mensaje: "La hora de inicio debe ser menor que la hora de finalización",
    });
  }

  const inicio_reserva = fecha_reserva + " " + hora_inicio + ":00";
  const fin_reserva = fecha_reserva + " " + hora_fin + ":00";

  const consulta_equipo = db.prepare(`
    SELECT EQUIPOS.equ_id, EQUIPOS.equ_estado,
           LABORATORIOS.lab_id, LABORATORIOS.lab_estado, LABORATORIOS.lab_capacidad
    FROM EQUIPOS
    INNER JOIN LABORATORIOS ON EQUIPOS.lab_id = LABORATORIOS.lab_id
    WHERE EQUIPOS.equ_id = ?
  `);

  const equipo_encontrado = consulta_equipo.get(id_equipo);

  if (!equipo_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró el equipo seleccionado",
    });
  }

  if (equipo_encontrado.equ_estado !== "Operativo" || equipo_encontrado.lab_estado !== "Disponible") {
    return res.status(409).json({
      mensaje: "El equipo o su laboratorio no está disponible",
    });
  }

  const fecha_comprobacion = new Date(fecha_reserva + "T12:00:00Z");
  const dia_semana = fecha_comprobacion.getUTCDay() || 7;

  const consulta_horario = db.prepare(`
  SELECT hor_id
  FROM HORARIOS
  WHERE lab_id = ?
    AND hor_dia = ?
    AND time(hor_inicio) <= time(?)
    AND time(hor_fin) >= time(?)
  `);

  const horario_encontrado = consulta_horario.get(equipo_encontrado.lab_id, dia_semana, hora_inicio + ":00", hora_fin + ":00");

  if (!horario_encontrado) {
    return res.status(409).json({
      mensaje: "La reserva está fuera del horario permitido del laboratorio",
    });
  }

  const consulta_bloqueos = db.prepare(`
  SELECT blo_id
  FROM BLOQUEOS
  WHERE lab_id = ?
    AND blo_inicio < ?
    AND blo_fin > ?
`);

  const bloqueo_encontrado = consulta_bloqueos.get(equipo_encontrado.lab_id, fin_reserva, inicio_reserva);

  if (bloqueo_encontrado) {
    return res.status(409).json({
      mensaje: "El laboratorio está bloqueado durante el horario solicitado",
    });
  }

  const consulta_reservas = db.prepare(`
  SELECT res_id
  FROM RESERVAS
  WHERE lab_id = ?
    AND (
      (equ_id = ? AND res_tipo = 'E'
       AND res_estado IN ('Pendiente', 'Aprobada'))
      OR
      (res_tipo = 'L' AND res_estado = 'Aprobada')
    )
    AND res_inicio < ?
    AND res_fin > ?
`);

  const reserva_encontrada = consulta_reservas.get(equipo_encontrado.lab_id, id_equipo, fin_reserva, inicio_reserva);

  if (reserva_encontrada) {
    return res.status(409).json({
      mensaje: "El equipo no está disponible en ese horario.",
      codigo: "HORARIO_OCUPADO",
    });
  }

  const consulta_capacidad = db.prepare(`
  SELECT COUNT(*) AS ocupados
  FROM RESERVAS
  WHERE lab_id = ?
    AND res_tipo = 'E'
    AND res_estado IN ('Pendiente', 'Aprobada')
    AND res_inicio < ?
    AND res_fin > ?
`);

  const resultado_capacidad = consulta_capacidad.get(equipo_encontrado.lab_id, fin_reserva, inicio_reserva);

  if (resultado_capacidad.ocupados >= equipo_encontrado.lab_capacidad) {
    return res.status(409).json({
      mensaje: "El laboratorio alcanzó su capacidad máxima en ese horario",
    });
  }

  const consulta_insertar = db.prepare(`
    INSERT INTO RESERVAS
    (usu_id, lab_id, equ_id, res_tipo, res_inicio,
     res_fin, res_motivo, res_estado)
    VALUES (?, ?, ?, 'E', ?, ?, ?, 'Aprobada')
  `);

  const id_resultado_insercion = consulta_insertar.run(id_usuario, equipo_encontrado.lab_id, id_equipo, inicio_reserva, fin_reserva, motivo_reserva.trim());

  const id_reserva = id_resultado_insercion.lastInsertRowid;

  const crear_notificacion = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, res_id, not_mensaje, not_tipo)
  VALUES (?, ?, ?, 'Reserva')
`);

  crear_notificacion.run(id_usuario, id_reserva, "Su reserva del equipo fue registrada correctamente");

  res.status(201).json({
    mensaje: "Reserva del equipo registrada correctamente",
  });
});

app.post("/reservas/consultar_horarios_disponibles", verificar_sesion_valida, (req, res) => {
  const id_equipo = req.body.equipo_id;
  const fecha_reserva = req.body.fecha;

  if (req.session.rol !== "E") {
    return res.status(403).json({
      mensaje: "Solo los estudiantes pueden consultar estos horarios",
    });
  }

  if (!Number.isInteger(id_equipo) || id_equipo <= 0 || typeof fecha_reserva !== "string") {
    return res.status(400).json({
      mensaje: "El equipo o la fecha no son válidos",
    });
  }

  const fecha_comprobacion = new Date(fecha_reserva + "T12:00:00Z");

  const consulta_equipo = db.prepare(`
    SELECT e.lab_id, e.equ_estado, l.lab_estado
    FROM EQUIPOS e
    INNER JOIN LABORATORIOS l ON e.lab_id = l.lab_id
    WHERE e.equ_id = ?
  `);

  const equipo_encontrado = consulta_equipo.get(id_equipo);

  if (!equipo_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró el equipo",
    });
  }

  if (equipo_encontrado.equ_estado !== "Operativo" || equipo_encontrado.lab_estado !== "Disponible") {
    return res.status(409).json({
      mensaje: "El equipo o su laboratorio no está disponible",
    });
  }

  const dia_semana = fecha_comprobacion.getUTCDay() || 7;

  const consulta_horarios = db.prepare(`
    SELECT hor_inicio, hor_fin
    FROM HORARIOS
    WHERE lab_id = ? AND hor_dia = ?
  `);

  const horarios_obtenidos = consulta_horarios.all(equipo_encontrado.lab_id, dia_semana);

  let horarios_disponibles = [];

  for (const horario of horarios_obtenidos) {
    horarios_disponibles.push({
      inicio: horario.hor_inicio.slice(0, 5),
      fin: horario.hor_fin.slice(0, 5),
    });
  }

  const inicio_dia = fecha_reserva + " 00:00:00";
  const fin_dia = fecha_reserva + " 23:59:59";

  const consulta_ocupado = db.prepare(`
  SELECT blo_inicio AS inicio, blo_fin AS fin
  FROM BLOQUEOS
  WHERE lab_id = ?
    AND blo_inicio <= ?
    AND blo_fin > ?

  UNION ALL

  SELECT res_inicio AS inicio, res_fin AS fin
  FROM RESERVAS
  WHERE lab_id = ?
    AND (
      (equ_id = ? AND res_tipo = 'E'
      AND res_estado IN ('Pendiente', 'Aprobada'))
      OR
      (res_tipo = 'L' AND res_estado = 'Aprobada')
    )
    AND res_inicio <= ?
    AND res_fin > ?
`);

  const esta_ocupado = consulta_ocupado.all(equipo_encontrado.lab_id, fin_dia, inicio_dia, equipo_encontrado.lab_id, id_equipo, fin_dia, inicio_dia);

  for (const ocupacion of esta_ocupado) {
    let inicio_ocupado = ocupacion.inicio.slice(11, 16);
    let fin_ocupado = ocupacion.fin.slice(11, 16);

    if (ocupacion.inicio < inicio_dia) {
      inicio_ocupado = "00:00";
    }

    if (ocupacion.fin > fin_dia) {
      fin_ocupado = "23:59";
    }

    const horarios_restantes = [];

    for (const horario of horarios_disponibles) {
      if (fin_ocupado <= horario.inicio || inicio_ocupado >= horario.fin) {
        horarios_restantes.push(horario);
      } else {
        if (inicio_ocupado > horario.inicio) {
          horarios_restantes.push({
            inicio: horario.inicio,
            fin: inicio_ocupado,
          });
        }

        if (fin_ocupado < horario.fin) {
          horarios_restantes.push({
            inicio: fin_ocupado,
            fin: horario.fin,
          });
        }
      }
    }

    horarios_disponibles = horarios_restantes;
  }

  horarios_disponibles.sort((a, b) => a.inicio.localeCompare(b.inicio));

  res.json({
    horarios_disponibles: horarios_disponibles,
  });
});

app.get("/reservas/obtener_mis_reservas", verificar_sesion_valida, (req, res) => {
  const id_usuario = req.session.usuarioId;

  if (req.session.rol !== "E") {
    return res.status(403).json({
      mensaje: "Solo los estudiantes pueden consultar sus reservas",
    });
  }

  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  const consulta_finalizar = db.prepare(`
  UPDATE RESERVAS
  SET res_estado = 'Finalizada'
  WHERE res_estado = 'Aprobada'
    AND res_fin <= ?
`);

  consulta_finalizar.run(fecha_actual);

  const consulta_reservas = db.prepare(`
    SELECT RESERVAS.res_id, EQUIPOS.equ_codigo, EQUIPOS.equ_tipo,
           LABORATORIOS.lab_nombre, RESERVAS.res_inicio,
           RESERVAS.res_fin, RESERVAS.res_motivo, RESERVAS.res_estado
    FROM RESERVAS
    INNER JOIN EQUIPOS ON RESERVAS.equ_id = EQUIPOS.equ_id
    INNER JOIN LABORATORIOS ON RESERVAS.lab_id = LABORATORIOS.lab_id
    WHERE RESERVAS.usu_id = ?
      AND RESERVAS.res_tipo = 'E'
    ORDER BY RESERVAS.res_inicio DESC
  `);

  const reservas_obtenidas = consulta_reservas.all(id_usuario);

  res.json(reservas_obtenidas);
});

app.put("/reservas/cancelar_reserva", verificar_sesion_valida, (req, res) => {
  const id_reserva = req.body.id;
  const id_usuario = req.session.usuarioId;

  if (req.session.rol !== "E") {
    return res.status(403).json({
      mensaje: "Solo los estudiantes pueden cancelar sus reservas de equipos",
    });
  }

  if (!Number.isInteger(id_reserva) || id_reserva <= 0) {
    return res.status(400).json({
      mensaje: "El ID de la reserva no es válido",
    });
  }

  const consulta_reserva = db.prepare(`
    SELECT res_id, res_inicio, res_estado
    FROM RESERVAS
    WHERE res_id = ?
      AND usu_id = ?
      AND res_tipo = 'E'
  `);

  const reserva_encontrada = consulta_reserva.get(id_reserva, id_usuario);

  if (!reserva_encontrada) {
    return res.status(404).json({
      mensaje: "No se encontró una reserva de equipo a su nombre",
    });
  }

  if (reserva_encontrada.res_estado === "Cancelada") {
    return res.status(409).json({
      mensaje: "Esta reserva ya fue cancelada",
    });
  }

  if (reserva_encontrada.res_estado === "Rechazada" || reserva_encontrada.res_estado === "Finalizada") {
    return res.status(409).json({
      mensaje: "No se puede cancelar una reserva rechazada o finalizada",
    });
  }

  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  if (reserva_encontrada.res_inicio <= fecha_actual) {
    return res.status(409).json({
      mensaje: "No se puede cancelar una reserva que ya comenzó",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE RESERVAS
    SET res_estado = 'Cancelada'
    WHERE res_id = ?
      AND usu_id = ?
      AND res_tipo = 'E'
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND res_inicio > ?
  `);

  const resultado_actualizar = consulta_actualizar.run(id_reserva, id_usuario, fecha_actual);

  if (resultado_actualizar.changes === 0) {
    return res.status(409).json({
      mensaje: "La reserva ya no cumple las condiciones para cancelarse",
    });
  }

  const crear_notificacion = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, res_id, not_mensaje, not_tipo)
  VALUES (?, ?, ?, 'Reserva')
`);

  crear_notificacion.run(id_usuario, id_reserva, "Su reserva fue cancelada correctamente");

  res.json({
    mensaje: "Reserva cancelada correctamente",
  });
});

app.get("/reservas/obtener_notificaciones", verificar_sesion_valida, (req, res) => {
  const id_usuario = req.session.usuarioId;

  const consulta_notificaciones = db.prepare(`
    SELECT not_id, not_mensaje, not_tipo, not_fecha, not_leida
    FROM NOTIFICACIONES
    WHERE usu_id = ?
    ORDER BY not_fecha DESC, not_id DESC
  `);

  const notificaciones_obtenidas = consulta_notificaciones.all(id_usuario);

  res.json(notificaciones_obtenidas);
});
app.put("/reservas/marcar_notificacion_leida", verificar_sesion_valida, (req, res) => {
  const id_notificacion = req.body.id;
  const id_usuario = req.session.usuarioId;

  if (!Number.isInteger(id_notificacion) || id_notificacion <= 0) {
    return res.status(400).json({
      mensaje: "El ID de la notificación no es válido",
    });
  }

  const consulta_notificacion = db.prepare(`
    SELECT not_id, not_leida
    FROM NOTIFICACIONES
    WHERE not_id = ?
      AND usu_id = ?
  `);

  const notificacion_encontrada = consulta_notificacion.get(id_notificacion, id_usuario);

  if (!notificacion_encontrada) {
    return res.status(404).json({
      mensaje: "No se encontró una notificación a su nombre",
    });
  }

  if (notificacion_encontrada.not_leida === 1) {
    return res.status(409).json({
      mensaje: "Esta notificación ya fue marcada como leída",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE NOTIFICACIONES
    SET not_leida = 1
    WHERE not_id = ?
      AND usu_id = ?
      AND not_leida = 0
  `);

  const resultado_actualizar = consulta_actualizar.run(id_notificacion, id_usuario);

  if (resultado_actualizar.changes === 0) {
    return res.status(409).json({
      mensaje: "La notificación ya no está pendiente",
    });
  }

  res.json({
    mensaje: "Notificación marcada como leída correctamente",
  });
});



app.get("/reservas/obtener_horarios", verificar_es_administrador, (req, res) => {

  const consulta_horarios = db.prepare(`
    SELECT hor_id, HORARIOS.lab_id, lab_nombre,
           hor_dia, hor_inicio, hor_fin
    FROM HORARIOS
    INNER JOIN LABORATORIOS
    ON HORARIOS.lab_id = LABORATORIOS.lab_id
    ORDER BY HORARIOS.lab_id, hor_dia, hor_inicio
  `);

  const horarios_obtenidos = consulta_horarios.all();

  res.json(horarios_obtenidos);

});

app.post("/reservas/crear_horarios", verificar_es_administrador, (req, res) => {
  const id_laboratorio = req.body.lab_id;
  const dia_horario = req.body.dia;
  const hora_inicio = req.body.inicio;
  const hora_fin = req.body.fin;

  if (!Number.isInteger(id_laboratorio) || !Number.isInteger(dia_horario) ||
    typeof hora_inicio !== "string" || typeof hora_fin !== "string") {
    return res.status(400).json({
      mensaje: "Ingrese correctamente los campos obligatorios",
    });
  }

  if (dia_horario < 1 || dia_horario > 7) {
    return res.status(400).json({
      mensaje: "El día seleccionado no es válido",
    });
  }

  const formato_hora = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

  if (!formato_hora.test(hora_inicio) || !formato_hora.test(hora_fin)) {
    return res.status(400).json({
      mensaje: "Ingrese horas válidas",
    });
  }

  if (hora_inicio >= hora_fin) {
    return res.status(400).json({
      mensaje: "La hora de inicio debe ser menor a la hora de finalización",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "El laboratorio no existe",
    });
  }

  const consulta_horario = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE lab_id = ?
      AND hor_dia = ?
      AND hor_inicio < ?
      AND hor_fin > ?
  `);

  const horario_encontrado = consulta_horario.get(
    id_laboratorio, dia_horario, hora_fin, hora_inicio
  );

  if (horario_encontrado) {
    return res.status(409).json({
      mensaje: "Ya existe un horario dentro de esa franja",
    });
  }

  const consulta_insertar = db.prepare(`
    INSERT INTO HORARIOS
    (lab_id, hor_dia, hor_inicio, hor_fin)
    VALUES (?, ?, ?, ?)
  `);

  consulta_insertar.run(
    id_laboratorio, dia_horario, hora_inicio, hora_fin
  );

  res.status(201).json({
    mensaje: "Horario registrado correctamente",
  });
});


app.put("/reservas/actualizar_horarios", verificar_es_administrador, (req, res) => {
  const id_horario = req.body.id;
  const id_laboratorio = req.body.lab_id;
  const dia_horario = req.body.dia;
  const hora_inicio = req.body.inicio;
  const hora_fin = req.body.fin;

  if (!Number.isInteger(id_horario) || !Number.isInteger(id_laboratorio) ||
    !Number.isInteger(dia_horario) || typeof hora_inicio !== "string" ||
    typeof hora_fin !== "string") {
    return res.status(400).json({
      mensaje: "Ingrese correctamente los campos obligatorios",
    });
  }

  if (dia_horario < 1 || dia_horario > 7) {
    return res.status(400).json({
      mensaje: "El día seleccionado no es válido",
    });
  }

  const formato_hora = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

  if (!formato_hora.test(hora_inicio) || !formato_hora.test(hora_fin)) {
    return res.status(400).json({
      mensaje: "Ingrese horas válidas",
    });
  }

  if (hora_inicio >= hora_fin) {
    return res.status(400).json({
      mensaje: "La hora de inicio debe ser menor a la hora de finalización",
    });
  }

  const consulta_horario = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE hor_id = ?
  `);

  const horario_encontrado = consulta_horario.get(id_horario);

  if (!horario_encontrado) {
    return res.status(404).json({
      mensaje: "El horario no existe",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "El laboratorio no existe",
    });
  }

  const consulta_horario_repetido = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE lab_id = ?
      AND hor_dia = ?
      AND hor_id != ?
      AND hor_inicio < ?
      AND hor_fin > ?
  `);

  const horario_repetido = consulta_horario_repetido.get(
    id_laboratorio, dia_horario, id_horario, hora_fin, hora_inicio
  );

  if (horario_repetido) {
    return res.status(409).json({
      mensaje: "Ya existe un horario dentro de esa franja",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE HORARIOS
    SET lab_id = ?, hor_dia = ?, hor_inicio = ?, hor_fin = ?
    WHERE hor_id = ?
  `);

  consulta_actualizar.run(
    id_laboratorio, dia_horario, hora_inicio, hora_fin, id_horario
  );

  res.json({
    mensaje: "Horario actualizado correctamente",
  });
});

app.delete("/reservas/eliminar_horarios", verificar_es_administrador, (req, res) => {
  const id_horario = req.body.id;

  if (!Number.isInteger(id_horario)) {
    return res.status(400).json({
      mensaje: "Seleccione un horario válido",
    });
  }

  const consulta_horario = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE hor_id = ?
  `);

  const horario_encontrado = consulta_horario.get(id_horario);

  if (!horario_encontrado) {
    return res.status(404).json({
      mensaje: "El horario no existe",
    });
  }

  const consulta_eliminar = db.prepare(`
    DELETE FROM HORARIOS
    WHERE hor_id = ?
  `);

  consulta_eliminar.run(id_horario);

  res.json({
    mensaje: "Horario eliminado correctamente",
  });
});

app.get("/reservas/obtener_bloqueos", verificar_es_administrador, (req, res) => {
  const consulta_bloqueos = db.prepare(`
    SELECT blo_id, BLOQUEOS.lab_id, lab_nombre,
           blo_inicio, blo_fin, blo_motivo
    FROM BLOQUEOS
    INNER JOIN LABORATORIOS
    ON BLOQUEOS.lab_id = LABORATORIOS.lab_id
    ORDER BY blo_inicio
  `);

  const bloqueos_obtenidos = consulta_bloqueos.all();

  res.json(bloqueos_obtenidos);
});

app.post("/reservas/crear_bloqueos", verificar_es_administrador, (req, res) => {
  const id_laboratorio = req.body.lab_id;
  const inicio_bloqueo = req.body.inicio;
  const fin_bloqueo = req.body.fin;
  const motivo_bloqueo = req.body.motivo;

  if (!Number.isInteger(id_laboratorio) ||
    typeof inicio_bloqueo !== "string" ||
    typeof fin_bloqueo !== "string" ||
    typeof motivo_bloqueo !== "string" ||
    motivo_bloqueo.trim() === "") {
    return res.status(400).json({
      mensaje: "Ingrese correctamente los campos obligatorios",
    });
  }

  const formato_fecha = /^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d:00$/;

  if (!formato_fecha.test(inicio_bloqueo) ||
    !formato_fecha.test(fin_bloqueo)) {
    return res.status(400).json({
      mensaje: "Ingrese fechas y horas válidas",
    });
  }

  const fecha_inicio = new Date(inicio_bloqueo.replace(" ", "T") + "Z");
  const fecha_fin = new Date(fin_bloqueo.replace(" ", "T") + "Z");

  if (isNaN(fecha_inicio.getTime()) ||
    isNaN(fecha_fin.getTime()) ||
    fecha_inicio.toISOString().slice(0, 19).replace("T", " ") !== inicio_bloqueo ||
    fecha_fin.toISOString().slice(0, 19).replace("T", " ") !== fin_bloqueo) {
    return res.status(400).json({
      mensaje: "Las fechas ingresadas no son válidas",
    });
  }

  if (inicio_bloqueo >= fin_bloqueo) {
    return res.status(400).json({
      mensaje: "El inicio debe ser anterior a la finalización del bloqueo",
    });
  }

  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  if (inicio_bloqueo < fecha_actual) {
    return res.status(400).json({
      mensaje: "No se pueden registrar bloqueos en fechas pasadas",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "El laboratorio no existe",
    });
  }

  const consulta_bloqueo = db.prepare(`
    SELECT blo_id
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND blo_inicio < ?
      AND blo_fin > ?
  `);

  const bloqueo_encontrado = consulta_bloqueo.get(
    id_laboratorio, fin_bloqueo, inicio_bloqueo
  );

  if (bloqueo_encontrado) {
    return res.status(409).json({
      mensaje: "Ya existe un bloqueo dentro de esa franja",
    });
  }

  const consulta_reserva = db.prepare(`
    SELECT res_id
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND res_inicio < ?
      AND res_fin > ?
  `);

  const reserva_encontrada = consulta_reserva.get(
    id_laboratorio, fin_bloqueo, inicio_bloqueo
  );

  if (reserva_encontrada) {
    return res.status(409).json({
      mensaje: "Existen reservas activas dentro de esa franja",
    });
  }

  const consulta_insertar = db.prepare(`
    INSERT INTO BLOQUEOS
    (lab_id, blo_inicio, blo_fin, blo_motivo)
    VALUES (?, ?, ?, ?)
  `);

  consulta_insertar.run(
    id_laboratorio,
    inicio_bloqueo,
    fin_bloqueo,
    motivo_bloqueo.trim()
  );

  res.status(201).json({
    mensaje: "Bloqueo registrado correctamente",
  });
});

app.put("/reservas/actualizar_bloqueos", verificar_es_administrador, (req, res) => {
  const id_bloqueo = req.body.id;
  const id_laboratorio = req.body.lab_id;
  const inicio_bloqueo = req.body.inicio;
  const fin_bloqueo = req.body.fin;
  const motivo_bloqueo = req.body.motivo;

  if (!Number.isInteger(id_bloqueo) ||
    !Number.isInteger(id_laboratorio) ||
    typeof inicio_bloqueo !== "string" ||
    typeof fin_bloqueo !== "string" ||
    typeof motivo_bloqueo !== "string" ||
    motivo_bloqueo.trim() === "") {
    return res.status(400).json({
      mensaje: "Ingrese correctamente los campos obligatorios",
    });
  }

  const formato_fecha = /^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d:00$/;

  if (!formato_fecha.test(inicio_bloqueo) ||
    !formato_fecha.test(fin_bloqueo)) {
    return res.status(400).json({
      mensaje: "Ingrese fechas y horas válidas",
    });
  }

  const fecha_inicio = new Date(inicio_bloqueo.replace(" ", "T") + "Z");
  const fecha_fin = new Date(fin_bloqueo.replace(" ", "T") + "Z");

  if (isNaN(fecha_inicio.getTime()) ||
    isNaN(fecha_fin.getTime()) ||
    fecha_inicio.toISOString().slice(0, 19).replace("T", " ") !== inicio_bloqueo ||
    fecha_fin.toISOString().slice(0, 19).replace("T", " ") !== fin_bloqueo) {
    return res.status(400).json({
      mensaje: "Las fechas ingresadas no son válidas",
    });
  }

  if (inicio_bloqueo >= fin_bloqueo) {
    return res.status(400).json({
      mensaje: "El inicio debe ser anterior a la finalización del bloqueo",
    });
  }

  const consulta_bloqueo = db.prepare(`
    SELECT *
    FROM BLOQUEOS
    WHERE blo_id = ?
  `);

  const bloqueo_encontrado = consulta_bloqueo.get(id_bloqueo);

  if (!bloqueo_encontrado) {
    return res.status(404).json({
      mensaje: "El bloqueo no existe",
    });
  }

  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  if (inicio_bloqueo < fecha_actual ||
    bloqueo_encontrado.blo_inicio <= fecha_actual) {
    return res.status(400).json({
      mensaje: "No se pueden modificar bloqueos que ya iniciaron ni usar fechas pasadas",
    });
  }

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "El laboratorio no existe",
    });
  }

  const consulta_bloqueo_repetido = db.prepare(`
    SELECT blo_id
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND blo_id != ?
      AND blo_inicio < ?
      AND blo_fin > ?
  `);

  const bloqueo_repetido = consulta_bloqueo_repetido.get(
    id_laboratorio, id_bloqueo, fin_bloqueo, inicio_bloqueo
  );

  if (bloqueo_repetido) {
    return res.status(409).json({
      mensaje: "Ya existe un bloqueo dentro de esa franja",
    });
  }

  const consulta_reserva = db.prepare(`
    SELECT res_id
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND res_inicio < ?
      AND res_fin > ?
  `);

  const reserva_encontrada = consulta_reserva.get(
    id_laboratorio, fin_bloqueo, inicio_bloqueo
  );

  if (reserva_encontrada) {
    return res.status(409).json({
      mensaje: "Existen reservas activas dentro de esa franja",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE BLOQUEOS
    SET lab_id = ?, blo_inicio = ?,
        blo_fin = ?, blo_motivo = ?
    WHERE blo_id = ?
  `);

  consulta_actualizar.run(
    id_laboratorio,
    inicio_bloqueo,
    fin_bloqueo,
    motivo_bloqueo.trim(),
    id_bloqueo
  );

  res.json({
    mensaje: "Bloqueo actualizado correctamente",
  });
});

app.delete("/reservas/eliminar_bloqueos", verificar_es_administrador, (req, res) => {
  const id_bloqueo = req.body.id;

  if (!Number.isInteger(id_bloqueo)) {
    return res.status(400).json({
      mensaje: "Seleccione un bloqueo válido",
    });
  }

  const consulta_bloqueo = db.prepare(`
    SELECT blo_id
    FROM BLOQUEOS
    WHERE blo_id = ?
  `);

  const bloqueo_encontrado = consulta_bloqueo.get(id_bloqueo);

  if (!bloqueo_encontrado) {
    return res.status(404).json({
      mensaje: "El bloqueo no existe",
    });
  }

  const consulta_eliminar = db.prepare(`
    DELETE FROM BLOQUEOS
    WHERE blo_id = ?
  `);

  consulta_eliminar.run(id_bloqueo);

  res.json({
    mensaje: "Bloqueo eliminado correctamente",
  });
});

app.get("/reservas/obtener_calendario_semanal", verificar_es_administrador, (req, res) => {
  const id_laboratorio = Number(req.query.lab_id);
  const inicio_semana = req.query.inicio;

  if (!Number.isInteger(id_laboratorio) ||
    typeof inicio_semana !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(inicio_semana)) {
    return res.status(400).json({
      mensaje: "Seleccione correctamente el laboratorio y la semana",
    });
  }

  const fecha_inicio = new Date(inicio_semana + "T00:00:00Z");

  if (isNaN(fecha_inicio.getTime()) ||
    fecha_inicio.toISOString().slice(0, 10) !== inicio_semana ||
    fecha_inicio.getUTCDay() !== 1) {
    return res.status(400).json({
      mensaje: "La semana debe comenzar en un lunes válido",
    });
  }

  const fecha_fin = new Date(fecha_inicio);
  fecha_fin.setUTCDate(fecha_fin.getUTCDate() + 7);

  const fin_semana = fecha_fin.toISOString().slice(0, 10);

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id, lab_nombre, lab_estado
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "El laboratorio no existe",
    });
  }

  const consulta_horarios = db.prepare(`
    SELECT hor_dia, hor_inicio, hor_fin
    FROM HORARIOS
    WHERE lab_id = ?
    ORDER BY hor_dia, hor_inicio
  `);

  const horarios_obtenidos = consulta_horarios.all(id_laboratorio);

  const consulta_bloqueos = db.prepare(`
    SELECT blo_id, blo_inicio, blo_fin, blo_motivo
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND datetime(blo_inicio) < datetime(?)
      AND datetime(blo_fin) > datetime(?)
    ORDER BY blo_inicio
  `);

  const bloqueos_obtenidos = consulta_bloqueos.all(
    id_laboratorio, fin_semana, inicio_semana
  );

  const consulta_reservas = db.prepare(`
    SELECT res_id, res_tipo, res_inicio, res_fin, res_estado
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_estado IN ('Pendiente', 'Aprobada', 'Finalizada')
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
    ORDER BY res_inicio
  `);

  const reservas_obtenidas = consulta_reservas.all(
    id_laboratorio, fin_semana, inicio_semana
  );

  res.json({
    laboratorio: laboratorio_encontrado,
    horarios: horarios_obtenidos,
    bloqueos: bloqueos_obtenidos,
    reservas: reservas_obtenidas,
  });
});

app.post("/reservas/consultar_disponibilidad", verificar_es_administrador, (req, res) => {
  const id_laboratorio = req.body.lab_id;
  const fecha = req.body.fecha;
  const hora_inicio = req.body.inicio;
  const hora_fin = req.body.fin;

  if (!Number.isInteger(id_laboratorio) ||
    typeof fecha !== "string" ||
    typeof hora_inicio !== "string" ||
    typeof hora_fin !== "string") {
    return res.status(400).json({
      mensaje: "Ingrese correctamente todos los campos",
    });
  }

  const formato_fecha = /^\d{4}-\d{2}-\d{2}$/;
  const formato_hora = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

  if (!formato_fecha.test(fecha) ||
    !formato_hora.test(hora_inicio) ||
    !formato_hora.test(hora_fin)) {
    return res.status(400).json({
      mensaje: "Ingrese fechas y horas válidas",
    });
  }

  const fecha_seleccionada = new Date(fecha + "T00:00:00Z");

  if (isNaN(fecha_seleccionada.getTime()) ||
    fecha_seleccionada.toISOString().slice(0, 10) !== fecha) {
    return res.status(400).json({
      mensaje: "La fecha seleccionada no es válida",
    });
  }

  if (hora_inicio >= hora_fin) {
    return res.status(400).json({
      mensaje: "La hora de inicio debe ser menor a la hora de finalización",
    });
  }

  const fecha_actual = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Guayaquil",
  });

  if (fecha <= fecha_actual) {
    return res.status(400).json({
      mensaje: "Seleccione una fecha a partir del día de mañana",
    });
  }

  let dia_semana = fecha_seleccionada.getUTCDay();

  if (dia_semana === 0) {
    dia_semana = 7;
  }

  const inicio_consulta = fecha + " " + hora_inicio + ":00";
  const fin_consulta = fecha + " " + hora_fin + ":00";

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id, lab_nombre, lab_capacidad, lab_estado
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "El laboratorio no existe",
    });
  }

  const consulta_horario = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE lab_id = ?
      AND hor_dia = ?
      AND time(hor_inicio) <= time(?)
      AND time(hor_fin) >= time(?)
  `);

  const horario_encontrado = consulta_horario.get(
    id_laboratorio,
    dia_semana,
    hora_inicio,
    hora_fin
  );

  const consulta_bloqueo = db.prepare(`
    SELECT blo_id, blo_motivo
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND datetime(blo_inicio) < datetime(?)
      AND datetime(blo_fin) > datetime(?)
  `);

  const bloqueo_encontrado = consulta_bloqueo.get(
    id_laboratorio,
    fin_consulta,
    inicio_consulta
  );

  const consulta_reserva_laboratorio = db.prepare(`
    SELECT res_id
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_tipo = 'L'
      AND res_estado = 'Aprobada'
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const reserva_laboratorio = consulta_reserva_laboratorio.get(
    id_laboratorio,
    fin_consulta,
    inicio_consulta
  );

  const consulta_equipos = db.prepare(`
    SELECT equ_id, equ_codigo, equ_tipo, equ_estado
    FROM EQUIPOS
    WHERE lab_id = ?
    ORDER BY equ_id
  `);

  const equipos_obtenidos = consulta_equipos.all(id_laboratorio);

  const consulta_reservas_equipos = db.prepare(`
    SELECT equ_id
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_tipo = 'E'
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const reservas_equipos = consulta_reservas_equipos.all(
    id_laboratorio,
    fin_consulta,
    inicio_consulta
  );

  let mensaje_disponibilidad = "Laboratorio disponible";
  let laboratorio_disponible = true;

  if (laboratorio_encontrado.lab_estado !== "Disponible") {
    laboratorio_disponible = false;
    mensaje_disponibilidad = "El laboratorio se encuentra en mantenimiento";
  } else if (!horario_encontrado) {
    laboratorio_disponible = false;
    mensaje_disponibilidad = "Fuera del horario de atención";
  } else if (bloqueo_encontrado) {
    laboratorio_disponible = false;
    mensaje_disponibilidad = "Laboratorio bloqueado: " + bloqueo_encontrado.blo_motivo;
  } else if (reserva_laboratorio) {
    laboratorio_disponible = false;
    mensaje_disponibilidad = "Existe una reserva de laboratorio completo";
  }

  let cantidad_operativos = 0;
  let cantidad_disponibles = 0;

  for (const equipo of equipos_obtenidos) {
    let equipo_reservado = false;

    for (const reserva of reservas_equipos) {
      if (reserva.equ_id === equipo.equ_id) {
        equipo_reservado = true;
        break;
      }
    }

    if (equipo.equ_estado === "Operativo") {
      cantidad_operativos++;
    }

    if (equipo.equ_estado !== "Operativo") {
      equipo.disponibilidad = equipo.equ_estado;
    } else if (equipo_reservado) {
      equipo.disponibilidad = "Reservado";
    } else if (!laboratorio_disponible) {
      equipo.disponibilidad = "No disponible";
    } else {
      equipo.disponibilidad = "Disponible";
      cantidad_disponibles++;
    }
  }

  let cupos_restantes =
    laboratorio_encontrado.lab_capacidad - reservas_equipos.length;

  if (cupos_restantes < 0 || !laboratorio_disponible) {
    cupos_restantes = 0;
  }

  const cantidad_reservable = Math.min(
    cantidad_disponibles,
    cupos_restantes
  );

  const laboratorio_completo_disponible =
    laboratorio_disponible && reservas_equipos.length === 0;

  res.json({
    laboratorio: laboratorio_encontrado,
    mensaje: mensaje_disponibilidad,
    laboratorio_disponible: laboratorio_disponible,
    laboratorio_completo_disponible: laboratorio_completo_disponible,
    cantidad_equipos: equipos_obtenidos.length,
    cantidad_operativos: cantidad_operativos,
    cantidad_disponibles: cantidad_disponibles,
    cupos_restantes: cupos_restantes,
    cantidad_reservable: cantidad_reservable,
    equipos: equipos_obtenidos,
  });
});

app.get("/reservas/obtener_laboratorios_docente", verificar_sesion_valida, (req, res) => {
  if (req.session.rol !== "D") {
    return res.status(403).json({
      mensaje: "Solo los docentes pueden consultar estos laboratorios",
    });
  }

  const consulta_laboratorios = db.prepare(`
    SELECT lab_id, lab_nombre, lab_ubicacion,
           lab_capacidad, lab_software, lab_foto
    FROM LABORATORIOS
    WHERE lab_estado = 'Disponible'
    ORDER BY lab_nombre
  `);

  const laboratorios_obtenidos = consulta_laboratorios.all();

  res.json(laboratorios_obtenidos);
});

app.post("/reservas/crear_reserva_laboratorio", verificar_sesion_valida, (req, res) => {
  const id_usuario = req.session.usuarioId;
  const rol_usuario = req.session.rol;

  const id_laboratorio = req.body.lab_id;
  const fecha_reserva = req.body.fecha;
  const hora_inicio = req.body.hora_inicio;
  const hora_fin = req.body.hora_fin;
  const asignatura_reserva = req.body.asignatura;
  const motivo_reserva = req.body.motivo;

  if (rol_usuario !== "D") {
    return res.status(403).json({
      mensaje: "Solo los docentes pueden reservar laboratorios completos",
    });
  }

  if (
    !Number.isInteger(id_laboratorio) ||
    id_laboratorio <= 0 ||
    typeof fecha_reserva !== "string" ||
    typeof hora_inicio !== "string" ||
    typeof hora_fin !== "string" ||
    typeof asignatura_reserva !== "string" ||
    typeof motivo_reserva !== "string" ||
    asignatura_reserva.trim() === "" ||
    motivo_reserva.trim() === ""
  ) {
    return res.status(400).json({
      mensaje: "Todos los campos de la reserva son obligatorios",
    });
  }

  const formato_fecha = /^\d{4}-\d{2}-\d{2}$/;
  const formato_hora = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

  if (
    !formato_fecha.test(fecha_reserva) ||
    !formato_hora.test(hora_inicio) ||
    !formato_hora.test(hora_fin)
  ) {
    return res.status(400).json({
      mensaje: "Ingrese fechas y horas válidas",
    });
  }

  const fecha_comprobacion = new Date(fecha_reserva + "T00:00:00Z");

  if (
    isNaN(fecha_comprobacion.getTime()) ||
    fecha_comprobacion.toISOString().slice(0, 10) !== fecha_reserva
  ) {
    return res.status(400).json({
      mensaje: "La fecha seleccionada no es válida",
    });
  }

  const fecha_actual = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Guayaquil",
  });

  if (fecha_reserva <= fecha_actual) {
    return res.status(400).json({
      mensaje: "Debe realizar la reserva con al menos un día de anticipación",
    });
  }

  if (hora_inicio >= hora_fin) {
    return res.status(400).json({
      mensaje: "La hora de inicio debe ser menor que la hora de finalización",
    });
  }

  const inicio_reserva = fecha_reserva + " " + hora_inicio + ":00";
  const fin_reserva = fecha_reserva + " " + hora_fin + ":00";

  const consulta_laboratorio = db.prepare(`
    SELECT lab_id, lab_nombre, lab_estado
    FROM LABORATORIOS
    WHERE lab_id = ?
  `);

  const laboratorio_encontrado = consulta_laboratorio.get(id_laboratorio);

  if (!laboratorio_encontrado) {
    return res.status(404).json({
      mensaje: "No se encontró el laboratorio seleccionado",
    });
  }

  if (laboratorio_encontrado.lab_estado !== "Disponible") {
    return res.status(409).json({
      mensaje: "El laboratorio no está disponible",
    });
  }

  const dia_semana = fecha_comprobacion.getUTCDay() || 7;

  const consulta_horario = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE lab_id = ?
      AND hor_dia = ?
      AND time(hor_inicio) <= time(?)
      AND time(hor_fin) >= time(?)
  `);

  const horario_encontrado = consulta_horario.get(
    id_laboratorio,
    dia_semana,
    hora_inicio,
    hora_fin
  );

  if (!horario_encontrado) {
    return res.status(409).json({
      mensaje: "La reserva está fuera del horario permitido del laboratorio",
    });
  }

  const consulta_bloqueos = db.prepare(`
    SELECT blo_id
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND datetime(blo_inicio) < datetime(?)
      AND datetime(blo_fin) > datetime(?)
  `);

  const bloqueo_encontrado = consulta_bloqueos.get(
    id_laboratorio,
    fin_reserva,
    inicio_reserva
  );

  if (bloqueo_encontrado) {
    return res.status(409).json({
      mensaje: "El laboratorio está bloqueado durante el horario solicitado",
    });
  }

  const consulta_reservas = db.prepare(`
    SELECT res_id
    FROM RESERVAS
    WHERE lab_id = ?
      AND (
        (res_tipo = 'L' AND res_estado = 'Aprobada')
        OR
        (res_tipo = 'E' AND res_estado IN ('Pendiente', 'Aprobada'))
      )
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const reserva_encontrada = consulta_reservas.get(
    id_laboratorio,
    fin_reserva,
    inicio_reserva
  );

  if (reserva_encontrada) {
    return res.status(409).json({
      mensaje: "Existen reservas que coinciden con el horario solicitado",
    });
  }

  const consulta_reservas_docente = db.prepare(`
    SELECT res_id
    FROM RESERVAS
    WHERE usu_id = ?
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const reserva_docente = consulta_reservas_docente.get(
    id_usuario,
    fin_reserva,
    inicio_reserva
  );

  if (reserva_docente) {
    return res.status(409).json({
      mensaje: "Ya tiene una solicitud o reserva dentro de ese horario",
    });
  }

  const registrar_reserva = db.transaction(() => {
    const consulta_insertar = db.prepare(`
      INSERT INTO RESERVAS
      (usu_id, lab_id, equ_id, res_tipo, res_inicio,
       res_fin, res_asignatura, res_motivo, res_estado)
      VALUES (?, ?, NULL, 'L', ?, ?, ?, ?, 'Pendiente')
    `);

    const resultado_insercion = consulta_insertar.run(
      id_usuario,
      id_laboratorio,
      inicio_reserva,
      fin_reserva,
      asignatura_reserva.trim(),
      motivo_reserva.trim()
    );

    const id_reserva = resultado_insercion.lastInsertRowid;

    const crear_notificacion = db.prepare(`
      INSERT INTO NOTIFICACIONES
      (usu_id, res_id, not_mensaje, not_tipo)
      SELECT usu_id, ?, ?, 'Reserva'
      FROM USUARIOS
      WHERE usu_rol = 'A'
    `);

    crear_notificacion.run(
      id_reserva,
      "Nueva solicitud de reserva del laboratorio " +
      laboratorio_encontrado.lab_nombre +
      " para la asignatura " +
      asignatura_reserva.trim()
    );
  });

  try {
    registrar_reserva();

    res.status(201).json({
      mensaje: "Solicitud registrada correctamente. Pendiente de aprobación",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "No se pudo registrar la solicitud de reserva",
    });
  }
});

app.get("/reservas/obtener_solicitudes_docentes", verificar_es_administrador, (req, res) => {
  const consulta_solicitudes = db.prepare(`
    SELECT RESERVAS.res_id, RESERVAS.usu_id,
           usu_nombre, usu_correo, lab_nombre,
           res_inicio, res_fin, res_asignatura,
           res_motivo, res_estado, res_mensaje
    FROM RESERVAS
    INNER JOIN USUARIOS
    ON RESERVAS.usu_id = USUARIOS.usu_id
    INNER JOIN LABORATORIOS
    ON RESERVAS.lab_id = LABORATORIOS.lab_id
    WHERE res_tipo = 'L'
      AND usu_rol = 'D'
    ORDER BY
      CASE WHEN res_estado = 'Pendiente' THEN 0 ELSE 1 END,
      res_inicio
  `);

  const solicitudes_obtenidas = consulta_solicitudes.all();

  res.json(solicitudes_obtenidas);
});

app.put("/reservas/aprobar_reserva_laboratorio", verificar_es_administrador, (req, res) => {
  const id_reserva = req.body.id;
  const mensaje_administrador = req.body.mensaje;

  if (!Number.isInteger(id_reserva) ||
    typeof mensaje_administrador !== "string" ||
    mensaje_administrador.trim() === "") {
    return res.status(400).json({
      mensaje: "Seleccione una reserva e ingrese un mensaje",
    });
  }

  const consulta_reserva = db.prepare(`
    SELECT RESERVAS.*, lab_nombre, lab_estado
    FROM RESERVAS
    INNER JOIN LABORATORIOS
    ON RESERVAS.lab_id = LABORATORIOS.lab_id
    INNER JOIN USUARIOS
    ON RESERVAS.usu_id = USUARIOS.usu_id
    WHERE res_id = ?
      AND res_tipo = 'L'
      AND usu_rol = 'D'
  `);

  const reserva_encontrada = consulta_reserva.get(id_reserva);

  if (!reserva_encontrada) {
    return res.status(404).json({
      mensaje: "No se encontró la solicitud de reserva",
    });
  }

  if (reserva_encontrada.res_estado !== "Pendiente") {
    return res.status(409).json({
      mensaje: "La solicitud ya no se encuentra pendiente",
    });
  }

  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  if (reserva_encontrada.res_inicio <= fecha_actual) {
    return res.status(409).json({
      mensaje: "No se puede aprobar una reserva que ya inició",
    });
  }

  if (reserva_encontrada.lab_estado !== "Disponible") {
    return res.status(409).json({
      mensaje: "El laboratorio no está disponible",
    });
  }

  const fecha_reserva = reserva_encontrada.res_inicio.slice(0, 10);
  const hora_inicio = reserva_encontrada.res_inicio.slice(11, 16);
  const hora_fin = reserva_encontrada.res_fin.slice(11, 16);

  const fecha_comprobacion = new Date(fecha_reserva + "T00:00:00Z");
  const dia_semana = fecha_comprobacion.getUTCDay() || 7;

  const consulta_horario = db.prepare(`
    SELECT hor_id
    FROM HORARIOS
    WHERE lab_id = ?
      AND hor_dia = ?
      AND time(hor_inicio) <= time(?)
      AND time(hor_fin) >= time(?)
  `);

  const horario_encontrado = consulta_horario.get(
    reserva_encontrada.lab_id,
    dia_semana,
    hora_inicio,
    hora_fin
  );

  if (!horario_encontrado) {
    return res.status(409).json({
      mensaje: "La reserva está fuera del horario de atención",
    });
  }

  const consulta_bloqueo = db.prepare(`
    SELECT blo_id
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND datetime(blo_inicio) < datetime(?)
      AND datetime(blo_fin) > datetime(?)
  `);

  const bloqueo_encontrado = consulta_bloqueo.get(
    reserva_encontrada.lab_id,
    reserva_encontrada.res_fin,
    reserva_encontrada.res_inicio
  );

  if (bloqueo_encontrado) {
    return res.status(409).json({
      mensaje: "El laboratorio está bloqueado durante el horario solicitado",
    });
  }

  const consulta_conflictos = db.prepare(`
    SELECT res_id
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_id != ?
      AND (
        (res_tipo = 'L' AND res_estado = 'Aprobada')
        OR
        (res_tipo = 'E' AND res_estado IN ('Pendiente', 'Aprobada'))
      )
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const conflicto_encontrado = consulta_conflictos.get(
    reserva_encontrada.lab_id,
    id_reserva,
    reserva_encontrada.res_fin,
    reserva_encontrada.res_inicio
  );

  if (conflicto_encontrado) {
    return res.status(409).json({
      mensaje: "Existen reservas que coinciden con el horario solicitado",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE RESERVAS
    SET res_estado = 'Aprobada',
        res_mensaje = ?
    WHERE res_id = ?
      AND res_estado = 'Pendiente'
  `);

  const crear_notificacion = db.prepare(`
    INSERT INTO NOTIFICACIONES
    (usu_id, res_id, not_mensaje, not_tipo)
    VALUES (?, ?, ?, 'Reserva')
  `);

  const aprobar_reserva = db.transaction(() => {
    const resultado = consulta_actualizar.run(
      mensaje_administrador.trim(),
      id_reserva
    );

    if (resultado.changes === 0) {
      return false;
    }

    crear_notificacion.run(
      reserva_encontrada.usu_id,
      id_reserva,
      "Su reserva del laboratorio " +
      reserva_encontrada.lab_nombre +
      " fue aprobada. Mensaje del administrador: " +
      mensaje_administrador.trim()
    );

    return true;
  });

  try {
    if (!aprobar_reserva()) {
      return res.status(409).json({
        mensaje: "La solicitud ya no se encuentra pendiente",
      });
    }

    res.json({
      mensaje: "Reserva aprobada correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "No se pudo aprobar la reserva",
    });
  }
});

app.put("/reservas/rechazar_reserva_laboratorio", verificar_es_administrador, (req, res) => {
  const id_reserva = req.body.id;
  const mensaje_administrador = req.body.mensaje;

  if (!Number.isInteger(id_reserva) ||
    typeof mensaje_administrador !== "string" ||
    mensaje_administrador.trim() === "") {
    return res.status(400).json({
      mensaje: "Seleccione una reserva e ingrese el motivo del rechazo",
    });
  }

  const consulta_reserva = db.prepare(`
    SELECT res_id, RESERVAS.usu_id,
           res_estado, lab_nombre
    FROM RESERVAS
    INNER JOIN LABORATORIOS
    ON RESERVAS.lab_id = LABORATORIOS.lab_id
    INNER JOIN USUARIOS
    ON RESERVAS.usu_id = USUARIOS.usu_id
    WHERE res_id = ?
      AND res_tipo = 'L'
      AND usu_rol = 'D'
  `);

  const reserva_encontrada = consulta_reserva.get(id_reserva);

  if (!reserva_encontrada) {
    return res.status(404).json({
      mensaje: "No se encontró la solicitud de reserva",
    });
  }

  if (reserva_encontrada.res_estado !== "Pendiente") {
    return res.status(409).json({
      mensaje: "La solicitud ya no se encuentra pendiente",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE RESERVAS
    SET res_estado = 'Rechazada',
        res_mensaje = ?
    WHERE res_id = ?
      AND res_estado = 'Pendiente'
  `);

  const crear_notificacion = db.prepare(`
    INSERT INTO NOTIFICACIONES
    (usu_id, res_id, not_mensaje, not_tipo)
    VALUES (?, ?, ?, 'Reserva')
  `);

  const rechazar_reserva = db.transaction(() => {
    const resultado = consulta_actualizar.run(
      mensaje_administrador.trim(),
      id_reserva
    );

    if (resultado.changes === 0) {
      return false;
    }

    crear_notificacion.run(
      reserva_encontrada.usu_id,
      id_reserva,
      "Su reserva del laboratorio " +
      reserva_encontrada.lab_nombre +
      " fue rechazada. Motivo: " +
      mensaje_administrador.trim()
    );

    return true;
  });

  try {
    if (!rechazar_reserva()) {
      return res.status(409).json({
        mensaje: "La solicitud ya no se encuentra pendiente",
      });
    }

    res.json({
      mensaje: "Reserva rechazada correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "No se pudo rechazar la reserva",
    });
  }
});

app.get("/reservas/obtener_mis_reservas_docente", verificar_sesion_valida, (req, res) => {
  const id_usuario = req.session.usuarioId;

  if (req.session.rol !== "D") {
    return res.status(403).json({
      mensaje: "Solo los docentes pueden consultar estas reservas",
    });
  }

  finalizar_reservas();

  const consulta_reservas = db.prepare(`
    SELECT RESERVAS.res_id, lab_nombre,
           res_inicio, res_fin, res_asignatura,
           res_motivo, res_estado, res_mensaje
    FROM RESERVAS
    INNER JOIN LABORATORIOS
    ON RESERVAS.lab_id = LABORATORIOS.lab_id
    WHERE usu_id = ?
      AND res_tipo = 'L'
    ORDER BY res_inicio DESC
  `);

  const reservas_obtenidas = consulta_reservas.all(id_usuario);

  res.json(reservas_obtenidas);
});

app.put("/reservas/cancelar_reserva_docente", verificar_sesion_valida, (req, res) => {
  const id_reserva = req.body.id;
  const id_usuario = req.session.usuarioId;

  if (req.session.rol !== "D") {
    return res.status(403).json({
      mensaje: "Solo los docentes pueden cancelar estas reservas",
    });
  }

  if (!Number.isInteger(id_reserva) || id_reserva <= 0) {
    return res.status(400).json({
      mensaje: "El ID de la reserva no es válido",
    });
  }

  const consulta_reserva = db.prepare(`
    SELECT res_id, res_inicio, res_estado, lab_nombre
    FROM RESERVAS
    INNER JOIN LABORATORIOS
    ON RESERVAS.lab_id = LABORATORIOS.lab_id
    WHERE res_id = ?
      AND usu_id = ?
      AND res_tipo = 'L'
  `);

  const reserva_encontrada = consulta_reserva.get(
    id_reserva,
    id_usuario
  );

  if (!reserva_encontrada) {
    return res.status(404).json({
      mensaje: "No se encontró una reserva a su nombre",
    });
  }

  if (reserva_encontrada.res_estado !== "Pendiente" &&
      reserva_encontrada.res_estado !== "Aprobada") {
    return res.status(409).json({
      mensaje: "Esta reserva no se puede cancelar",
    });
  }

  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  if (reserva_encontrada.res_inicio.slice(0, 16) <= fecha_actual.slice(0, 16)) {
    return res.status(409).json({
      mensaje: "No se puede cancelar una reserva que ya comenzó",
    });
  }

  const consulta_actualizar = db.prepare(`
    UPDATE RESERVAS
    SET res_estado = 'Cancelada'
    WHERE res_id = ?
      AND usu_id = ?
      AND res_tipo = 'L'
      AND res_estado IN ('Pendiente', 'Aprobada')
      AND datetime(res_inicio) > datetime(?)
  `);

  const crear_notificacion = db.prepare(`
    INSERT INTO NOTIFICACIONES
    (usu_id, res_id, not_mensaje, not_tipo)
    VALUES (?, ?, ?, 'Reserva')
  `);

  const notificar_administradores = db.prepare(`
    INSERT INTO NOTIFICACIONES
    (usu_id, res_id, not_mensaje, not_tipo)
    SELECT usu_id, ?, ?, 'Reserva'
    FROM USUARIOS
    WHERE usu_rol = 'A'
  `);

  const cancelar_reserva = db.transaction(() => {
    const resultado = consulta_actualizar.run(
      id_reserva,
      id_usuario,
      fecha_actual
    );

    if (resultado.changes === 0) {
      return false;
    }

    crear_notificacion.run(
      id_usuario,
      id_reserva,
      "Su reserva fue cancelada correctamente"
    );

    notificar_administradores.run(
      id_reserva,
      "El docente canceló una reserva del laboratorio " +
        reserva_encontrada.lab_nombre
    );

    return true;
  });

  try {
    if (!cancelar_reserva()) {
      return res.status(409).json({
        mensaje: "La reserva ya no se puede cancelar",
      });
    }

    res.json({
      mensaje: "Reserva cancelada correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "No se pudo cancelar la reserva",
    });
  }
});

function finalizar_reservas() {
  const fecha_actual = new Date().toLocaleString("sv-SE", {
    timeZone: "America/Guayaquil",
  });

  const consulta_finalizar = db.prepare(`
    UPDATE RESERVAS
    SET res_estado = 'Finalizada'
    WHERE res_estado = 'Aprobada'
      AND datetime(res_fin) <= datetime(?)
  `);

  consulta_finalizar.run(fecha_actual);
}

finalizar_reservas();

setInterval(finalizar_reservas, 60000);

function validar_fechas_reporte(fecha_inicio, fecha_fin) {
  const formato_fecha = /^\d{4}-\d{2}-\d{2}$/;

  if (typeof fecha_inicio !== "string" ||
      typeof fecha_fin !== "string" ||
      !formato_fecha.test(fecha_inicio) ||
      !formato_fecha.test(fecha_fin)) {
    return false;
  }

  const inicio = new Date(fecha_inicio + "T00:00:00Z");
  const fin = new Date(fecha_fin + "T00:00:00Z");

  if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) {
    return false;
  }

  if (inicio.toISOString().slice(0, 10) !== fecha_inicio ||
      fin.toISOString().slice(0, 10) !== fecha_fin ||
      inicio > fin) {
    return false;
  }

  const cantidad_dias =
    (fin.getTime() - inicio.getTime()) / 86400000 + 1;

  if (cantidad_dias > 366) {
    return false;
  }

  return true;
}

function calcular_ocupacion_laboratorio(
  horarios,
  bloqueos,
  reservas,
  fecha_inicio,
  fecha_fin
) {
  let minutos_disponibles = 0;
  let minutos_ocupados = 0;

  const fecha = new Date(fecha_inicio + "T00:00:00Z");
  const ultima_fecha = new Date(fecha_fin + "T00:00:00Z");

  while (fecha <= ultima_fecha) {
    const fecha_dia = fecha.toISOString().slice(0, 10);
    const dia_semana = fecha.getUTCDay() || 7;

    for (const horario of horarios) {
      if (horario.hor_dia !== dia_semana) {
        continue;
      }

      const inicio_horario = new Date(
        fecha_dia + "T" + horario.hor_inicio.slice(0, 5) + ":00Z"
      );

      const fin_horario = new Date(
        fecha_dia + "T" + horario.hor_fin.slice(0, 5) + ":00Z"
      );

      for (
        let momento = inicio_horario.getTime();
        momento < fin_horario.getTime();
        momento += 60000
      ) {
        const fecha_momento = new Date(momento)
          .toISOString()
          .slice(0, 19)
          .replace("T", " ");

        let esta_bloqueado = false;
        let esta_ocupado = false;

        for (const bloqueo of bloqueos) {
          if (bloqueo.blo_inicio <= fecha_momento &&
              bloqueo.blo_fin > fecha_momento) {
            esta_bloqueado = true;
            break;
          }
        }

        if (esta_bloqueado) {
          continue;
        }

        minutos_disponibles++;

        for (const reserva of reservas) {
          if (reserva.res_inicio <= fecha_momento &&
              reserva.res_fin > fecha_momento) {
            esta_ocupado = true;
            break;
          }
        }

        if (esta_ocupado) {
          minutos_ocupados++;
        }
      }
    }

    fecha.setUTCDate(fecha.getUTCDate() + 1);
  }

  let porcentaje_ocupacion = 0;

  if (minutos_disponibles > 0) {
    porcentaje_ocupacion =
      (minutos_ocupados / minutos_disponibles) * 100;
  }

  return {
    horas_disponibles: Number((minutos_disponibles / 60).toFixed(2)),
    horas_ocupadas: Number((minutos_ocupados / 60).toFixed(2)),
    horas_libres: Number(
      ((minutos_disponibles - minutos_ocupados) / 60).toFixed(2)
    ),
    porcentaje_ocupacion: Number(porcentaje_ocupacion.toFixed(2)),
  };
}

app.get("/reservas/obtener_reporte_ocupacion", verificar_es_administrador, (req, res) => {
  const fecha_inicio = req.query.inicio;
  const fecha_fin = req.query.fin;

  if (!validar_fechas_reporte(fecha_inicio, fecha_fin)) {
    return res.status(400).json({
      mensaje: "Seleccione un periodo válido de máximo 366 días",
    });
  }

  finalizar_reservas();

  const inicio_consulta = fecha_inicio + " 00:00:00";

  const fecha_siguiente = new Date(fecha_fin + "T00:00:00Z");
  fecha_siguiente.setUTCDate(fecha_siguiente.getUTCDate() + 1);

  const fin_consulta =
    fecha_siguiente.toISOString().slice(0, 10) + " 00:00:00";

  const consulta_laboratorios = db.prepare(`
    SELECT lab_id, lab_nombre, lab_capacidad
    FROM LABORATORIOS
    ORDER BY lab_nombre
  `);

  const laboratorios_obtenidos = consulta_laboratorios.all();

  const consulta_horarios = db.prepare(`
    SELECT hor_dia, hor_inicio, hor_fin
    FROM HORARIOS
    WHERE lab_id = ?
    ORDER BY hor_dia, hor_inicio
  `);

  const consulta_bloqueos = db.prepare(`
    SELECT datetime(blo_inicio) AS blo_inicio,
           datetime(blo_fin) AS blo_fin
    FROM BLOQUEOS
    WHERE lab_id = ?
      AND datetime(blo_inicio) < datetime(?)
      AND datetime(blo_fin) > datetime(?)
  `);

  const consulta_reservas = db.prepare(`
    SELECT res_id, res_tipo,
           datetime(res_inicio) AS res_inicio,
           datetime(res_fin) AS res_fin
    FROM RESERVAS
    WHERE lab_id = ?
      AND res_estado IN ('Aprobada', 'Finalizada')
      AND datetime(res_inicio) < datetime(?)
      AND datetime(res_fin) > datetime(?)
  `);

  const reporte_ocupacion = [];

  for (const laboratorio of laboratorios_obtenidos) {
    const horarios_obtenidos = consulta_horarios.all(
      laboratorio.lab_id
    );

    const bloqueos_obtenidos = consulta_bloqueos.all(
      laboratorio.lab_id,
      fin_consulta,
      inicio_consulta
    );

    const reservas_obtenidas = consulta_reservas.all(
      laboratorio.lab_id,
      fin_consulta,
      inicio_consulta
    );

    let reservas_equipos = 0;
    let reservas_laboratorio = 0;

    for (const reserva of reservas_obtenidas) {
      if (reserva.res_tipo === "E") {
        reservas_equipos++;
      } else if (reserva.res_tipo === "L") {
        reservas_laboratorio++;
      }
    }

    const ocupacion = calcular_ocupacion_laboratorio(
      horarios_obtenidos,
      bloqueos_obtenidos,
      reservas_obtenidas,
      fecha_inicio,
      fecha_fin
    );

    reporte_ocupacion.push({
      lab_id: laboratorio.lab_id,
      lab_nombre: laboratorio.lab_nombre,
      lab_capacidad: laboratorio.lab_capacidad,
      reservas_equipos: reservas_equipos,
      reservas_laboratorio: reservas_laboratorio,
      total_reservas: reservas_obtenidas.length,
      horas_disponibles: ocupacion.horas_disponibles,
      horas_ocupadas: ocupacion.horas_ocupadas,
      horas_libres: ocupacion.horas_libres,
      porcentaje_ocupacion: ocupacion.porcentaje_ocupacion,
    });
  }

  res.json(reporte_ocupacion);
});

app.get("/reservas/obtener_reporte_incidencias", verificar_es_administrador, (req, res) => {
  const fecha_inicio = req.query.inicio;
  const fecha_fin = req.query.fin;

  if (!validar_fechas_reporte(fecha_inicio, fecha_fin)) {
    return res.status(400).json({
      mensaje: "Seleccione un periodo válido de máximo 366 días",
    });
  }

  const consulta_incidencias = db.prepare(`
    SELECT EQUIPOS.equ_id,
           EQUIPOS.equ_codigo,
           EQUIPOS.equ_tipo,
           EQUIPOS.equ_estado,
           LABORATORIOS.lab_nombre,

           COUNT(INCIDENCIAS.inc_id) AS total_incidencias,

           SUM(
             CASE WHEN inc_estado = 'Pendiente'
             THEN 1 ELSE 0 END
           ) AS incidencias_pendientes,

           SUM(
             CASE WHEN inc_estado = 'En revisión'
             THEN 1 ELSE 0 END
           ) AS incidencias_revision,

           SUM(
             CASE WHEN inc_estado = 'Resuelta'
             THEN 1 ELSE 0 END
           ) AS incidencias_resueltas

    FROM EQUIPOS

    INNER JOIN LABORATORIOS
    ON EQUIPOS.lab_id = LABORATORIOS.lab_id

    INNER JOIN INCIDENCIAS
    ON EQUIPOS.equ_id = INCIDENCIAS.equ_id

    WHERE date(INCIDENCIAS.inc_fecha, '-5 hours')
          BETWEEN ? AND ?

    GROUP BY EQUIPOS.equ_id,
             EQUIPOS.equ_codigo,
             EQUIPOS.equ_tipo,
             EQUIPOS.equ_estado,
             LABORATORIOS.lab_nombre

    ORDER BY total_incidencias DESC,
             EQUIPOS.equ_codigo ASC
  `);

  const reporte_incidencias = consulta_incidencias.all(
    fecha_inicio,
    fecha_fin
  );

  res.json(reporte_incidencias);
});



app.listen(3000, () => {
  console.log(`Se esta ejecutando el server en http://localhost:3000`);
});

