
const db = require('./conexion')

const insert_labs_1 = db.prepare(`
  INSERT INTO LABORATORIOS
  (lab_id, lab_nombre, lab_ubicacion, lab_capacidad, lab_software, lab_foto, lab_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

insert_labs_1.run(
  1,
  'Laboratorio 1',
  'UPS Cuenca - Campus El Vecino, edificio Cornelio Merchán',
  30,
  'Visual Studio Code, Python, Java',
  'laboratorio_1.png',
  'Disponible'
)

const insert_labs_2 = db.prepare(`
  INSERT INTO LABORATORIOS
  (lab_id, lab_nombre, lab_ubicacion, lab_capacidad, lab_software, lab_foto, lab_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

insert_labs_2.run(
  2,
  'Laboratorio 2',
  'UPS Cuenca - Campus El Vecino, edificio Guillermo Mensi',
  25,
  'Packet Tracer, Wireshark, VirtualBox',
  'laboratorio_2.png',
  'Disponible'
)

const insert_labs_3 = db.prepare(`
  INSERT INTO LABORATORIOS
  (lab_id, lab_nombre, lab_ubicacion, lab_capacidad, lab_software, lab_foto, lab_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`)

insert_labs_3.run(
  3,
  'Laboratorio 3',
  'UPS Cuenca - Campus El Vecino, edificio Mario Rizzini',
  20,
  'Oracle SQL Developer, MySQL, Node.js',
  'laboratorio_3.png',
  'Disponible'
)

console.log('Laboratorios insertados correctamente')

const insert_equipos_1 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_1.run(1, 'PC-LAB1-001', 'Computadora', 1, 'Operativo')

const insert_equipos_2 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_2.run(2, 'PC-LAB1-002', 'Computadora', 1, 'Dañado')

const insert_equipos_3 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_3.run(3, 'PC-LAB1-003', 'Computadora', 1, 'Operativo')

const insert_equipos_4 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_4.run(4, 'PC-LAB1-004', 'Computadora', 1, 'Operativo')

const insert_equipos_5 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_5.run(5, 'PROY-LAB1-001', 'Proyector', 1, 'Operativo')

const insert_equipos_6 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_6.run(6, 'PC-LAB2-001', 'Computadora', 2, 'Operativo')

const insert_equipos_7 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_7.run(7, 'PC-LAB2-002', 'Computadora', 2, 'Operativo')

const insert_equipos_8 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_8.run(8, 'PC-LAB2-003', 'Computadora', 2, 'En reparación')

const insert_equipos_9 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_9.run(9, 'PC-LAB2-004', 'Computadora', 2, 'Operativo')

const insert_equipos_10 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_10.run(10, 'PROY-LAB2-001', 'Proyector', 2, 'Operativo')

const insert_equipos_11 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_11.run(11, 'PC-LAB3-001', 'Computadora', 3, 'Operativo')

const insert_equipos_12 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_12.run(12, 'PC-LAB3-002', 'Computadora', 3, 'Operativo')

const insert_equipos_13 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_13.run(13, 'PC-LAB3-003', 'Computadora', 3, 'Operativo')

const insert_equipos_14 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_14.run(14, 'PC-LAB3-004', 'Computadora', 3, 'Operativo')

const insert_equipos_15 = db.prepare(`
  INSERT INTO EQUIPOS
  (equ_id, equ_codigo, equ_tipo, lab_id, equ_estado)
  VALUES (?, ?, ?, ?, ?)
`)

insert_equipos_15.run(15, 'PROY-LAB3-001', 'Proyector', 3, 'Operativo')

console.log('Equipos insertados correctamente')

const insert_horarios_1 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_1.run(1, 1, '08:00', '18:00')

const insert_horarios_2 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_2.run(1, 2, '08:00', '18:00')

const insert_horarios_3 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_3.run(1, 3, '08:00', '18:00')

const insert_horarios_4 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_4.run(1, 4, '08:00', '18:00')

const insert_horarios_5 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_5.run(1, 5, '08:00', '18:00')

const insert_horarios_6 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_6.run(2, 1, '08:00', '18:00')

const insert_horarios_7 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_7.run(2, 2, '08:00', '18:00')

const insert_horarios_8 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_8.run(2, 3, '08:00', '18:00')

const insert_horarios_9 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_9.run(2, 4, '08:00', '18:00')

const insert_horarios_10 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_10.run(2, 5, '08:00', '18:00')

const insert_horarios_11 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_11.run(3, 1, '08:00', '18:00')

const insert_horarios_12 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_12.run(3, 2, '08:00', '18:00')

const insert_horarios_13 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_13.run(3, 3, '08:00', '18:00')

const insert_horarios_14 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_14.run(3, 4, '08:00', '18:00')

const insert_horarios_15 = db.prepare(`
  INSERT INTO HORARIOS (lab_id, hor_dia, hor_inicio, hor_fin)
  VALUES (?, ?, ?, ?)
`)
insert_horarios_15.run(3, 5, '08:00', '18:00')

console.log('Horarios insertados correctamente')

const insert_bloqueos_1 = db.prepare(`
  INSERT INTO BLOQUEOS
  (lab_id, blo_inicio, blo_fin, blo_motivo)
  VALUES (?, ?, ?, ?)
`)

insert_bloqueos_1.run(
  1,
  '2026-12-08 11:00',
  '2026-12-08 13:00',
  'Mantenimiento preventivo de computadoras'
)

const insert_bloqueos_2 = db.prepare(`
  INSERT INTO BLOQUEOS
  (lab_id, blo_inicio, blo_fin, blo_motivo)
  VALUES (?, ?, ?, ?)
`)

insert_bloqueos_2.run(
  2,
  '2026-12-10 11:00',
  '2026-12-10 13:00',
  'Clase programada de Redes'
)

console.log('Bloqueos insertados correctamente')

const insert_reservas_1 = db.prepare(`
  INSERT INTO RESERVAS
  (res_id, usu_id, lab_id, equ_id, res_tipo, res_inicio, res_fin,
   res_asignatura, res_motivo, res_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`)

insert_reservas_1.run(
  1,
  2,
  1,
  null,
  'L',
  '2026-12-07 10:00',
  '2026-12-07 12:00',
  'Programación Web',
  'Práctica de desarrollo de aplicaciones',
  'Pendiente'
)

const insert_reservas_2 = db.prepare(`
  INSERT INTO RESERVAS
  (res_id, usu_id, lab_id, equ_id, res_tipo, res_inicio, res_fin,
   res_asignatura, res_motivo, res_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`)

insert_reservas_2.run(
  2,
  2,
  2,
  null,
  'L',
  '2026-12-09 14:00',
  '2026-12-09 16:00',
  'Redes II',
  'Configuración de routers y switches',
  'Aprobada'
)

const insert_reservas_3 = db.prepare(`
  INSERT INTO RESERVAS
  (res_id, usu_id, lab_id, equ_id, res_tipo, res_inicio, res_fin, res_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`)

insert_reservas_3.run(
  3,
  3,
  1,
  1,
  'E',
  '2026-12-08 08:00',
  '2026-12-08 09:00',
  'Aprobada'
)

const insert_reservas_4 = db.prepare(`
  INSERT INTO RESERVAS
  (res_id, usu_id, lab_id, equ_id, res_tipo, res_inicio, res_fin, res_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`)

insert_reservas_4.run(
  4,
  3,
  2,
  6,
  'E',
  '2026-12-10 09:00',
  '2026-12-10 10:00',
  'Aprobada'
)

const insert_reservas_5 = db.prepare(`
  INSERT INTO RESERVAS
  (res_id, usu_id, lab_id, equ_id, res_tipo, res_inicio, res_fin, res_estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`)

insert_reservas_5.run(
  5,
  3,
  3,
  11,
  'E',
  '2026-12-11 15:00',
  '2026-12-11 16:00',
  'Cancelada'
)

console.log('Reservas insertadas correctamente')

const insert_incidencias_1 = db.prepare(`
  INSERT INTO INCIDENCIAS
  (inc_id, usu_id, equ_id, inc_descripcion, inc_prioridad, inc_estado)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_incidencias_1.run(
  1,
  3,
  2,
  'La computadora no enciende',
  'Alta',
  'Pendiente'
)

const insert_incidencias_2 = db.prepare(`
  INSERT INTO INCIDENCIAS
  (inc_id, usu_id, equ_id, inc_descripcion, inc_prioridad, inc_estado)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_incidencias_2.run(
  2,
  2,
  8,
  'La computadora presenta fallos de conexión a la red',
  'Media',
  'En revisión'
)

const insert_incidencias_3 = db.prepare(`
  INSERT INTO INCIDENCIAS
  (inc_id, usu_id, equ_id, inc_descripcion, inc_prioridad, inc_estado)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_incidencias_3.run(
  3,
  2,
  15,
  'El proyector presentaba problemas de imagen',
  'Baja',
  'Resuelta'
)

console.log('Incidencias insertadas correctamente')

const insert_notificaciones_1 = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, res_id, inc_id, not_mensaje, not_tipo, not_leida)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_notificaciones_1.run(
  1,
  1,
  null,
  'Nueva solicitud de reserva del Laboratorio 1',
  'Reserva',
  0
)

const insert_notificaciones_2 = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, res_id, inc_id, not_mensaje, not_tipo, not_leida)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_notificaciones_2.run(
  2,
  2,
  null,
  'Su reserva del Laboratorio 2 fue aprobada',
  'Reserva',
  0
)

const insert_notificaciones_3 = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, res_id, inc_id, not_mensaje, not_tipo, not_leida)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_notificaciones_3.run(
  1,
  null,
  1,
  'Se reportó una incidencia de prioridad alta en PC-LAB1-002',
  'Incidencia',
  0
)

const insert_notificaciones_4 = db.prepare(`
  INSERT INTO NOTIFICACIONES
  (usu_id, res_id, inc_id, not_mensaje, not_tipo, not_leida)
  VALUES (?, ?, ?, ?, ?, ?)
`)

insert_notificaciones_4.run(
  2,
  null,
  3,
  'La incidencia del proyector PROY-LAB3-001 fue resuelta',
  'Incidencia',
  0
)

console.log('Notificaciones insertadas correctamente')

console.log('Todos los datos iniciales fueron insertados correctamente')
