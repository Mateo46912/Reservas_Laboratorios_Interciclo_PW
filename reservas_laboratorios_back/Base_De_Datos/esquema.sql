
-- Creamos las tablas

CREATE TABLE USUARIOS (
    usu_id INTEGER PRIMARY KEY AUTOINCREMENT,
    usu_nombre TEXT NOT NULL,
    usu_correo TEXT NOT NULL UNIQUE,
    usu_password TEXT NOT NULL,
    usu_rol TEXT NOT NULL,

    CHECK (usu_rol IN ('A', 'E', 'D'))
);


CREATE TABLE LABORATORIOS (
    lab_id INTEGER PRIMARY KEY AUTOINCREMENT,
    lab_nombre TEXT NOT NULL UNIQUE,
    lab_ubicacion TEXT NOT NULL,
    lab_capacidad INTEGER NOT NULL,
    lab_software TEXT NOT NULL,
    lab_foto TEXT NOT NULL,
    lab_estado TEXT NOT NULL DEFAULT 'Disponible',

    CHECK (lab_capacidad > 0),
    CHECK (lab_estado IN ('Disponible', 'Mantenimiento'))
);


CREATE TABLE EQUIPOS (
    equ_id INTEGER PRIMARY KEY AUTOINCREMENT,
    equ_codigo TEXT NOT NULL UNIQUE,
    equ_tipo TEXT NOT NULL,
    lab_id INTEGER NOT NULL,
    equ_estado TEXT NOT NULL DEFAULT 'Operativo',

    CHECK (equ_estado IN ('Operativo', 'Dañado', 'En reparación')),

    FOREIGN KEY (lab_id)
        REFERENCES LABORATORIOS(lab_id)
);


CREATE TABLE HORARIOS (
    hor_id INTEGER PRIMARY KEY AUTOINCREMENT,
    lab_id INTEGER NOT NULL,
    hor_dia INTEGER NOT NULL,
    hor_inicio TEXT NOT NULL,
    hor_fin TEXT NOT NULL,

    CHECK (hor_dia BETWEEN 1 AND 7),
    CHECK (hor_inicio < hor_fin),

    UNIQUE (lab_id, hor_dia, hor_inicio, hor_fin),

    FOREIGN KEY (lab_id)
        REFERENCES LABORATORIOS(lab_id)
);


CREATE TABLE BLOQUEOS (
    blo_id INTEGER PRIMARY KEY AUTOINCREMENT,
    lab_id INTEGER NOT NULL,
    blo_inicio TEXT NOT NULL,
    blo_fin TEXT NOT NULL,
    blo_motivo TEXT NOT NULL,

    CHECK (blo_inicio < blo_fin),

    FOREIGN KEY (lab_id)
        REFERENCES LABORATORIOS(lab_id)
);


CREATE TABLE RESERVAS (
    res_id INTEGER PRIMARY KEY AUTOINCREMENT,
    usu_id INTEGER NOT NULL,
    lab_id INTEGER NOT NULL,
    equ_id INTEGER,
    res_tipo TEXT NOT NULL,
    res_inicio TEXT NOT NULL,
    res_fin TEXT NOT NULL,
    res_asignatura TEXT,
    res_motivo TEXT,
    res_estado TEXT NOT NULL DEFAULT 'Pendiente',
    res_mensaje TEXT,

    CHECK (res_tipo IN ('L', 'E')),

    CHECK (res_estado IN (
        'Pendiente',
        'Aprobada',
        'Rechazada',
        'Cancelada',
        'Finalizada'
    )),

    CHECK (res_inicio < res_fin),

    CHECK (
        (res_tipo = 'L' AND equ_id IS NULL)
        OR
        (res_tipo = 'E' AND equ_id IS NOT NULL)
    ),

    CHECK (
        res_tipo = 'E'
        OR
        (
            res_asignatura IS NOT NULL
            AND TRIM(res_asignatura) <> ''
            AND res_motivo IS NOT NULL
            AND TRIM(res_motivo) <> ''
        )
    ),

    FOREIGN KEY (usu_id)
        REFERENCES USUARIOS(usu_id),

    FOREIGN KEY (lab_id)
        REFERENCES LABORATORIOS(lab_id),

    FOREIGN KEY (equ_id)
        REFERENCES EQUIPOS(equ_id)
);


CREATE TABLE INCIDENCIAS (
    inc_id INTEGER PRIMARY KEY AUTOINCREMENT,
    usu_id INTEGER NOT NULL,
    equ_id INTEGER NOT NULL,
    inc_descripcion TEXT NOT NULL,
    inc_prioridad TEXT NOT NULL,
    inc_estado TEXT NOT NULL DEFAULT 'Pendiente',
    inc_fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (inc_prioridad IN ('Baja', 'Media', 'Alta')),

    CHECK (inc_estado IN ('Pendiente', 'En revisión', 'Resuelta')),

    FOREIGN KEY (usu_id)
        REFERENCES USUARIOS(usu_id),

    FOREIGN KEY (equ_id)
        REFERENCES EQUIPOS(equ_id)
);


CREATE TABLE NOTIFICACIONES (
    not_id INTEGER PRIMARY KEY AUTOINCREMENT,
    usu_id INTEGER NOT NULL,
    res_id INTEGER,
    inc_id INTEGER,
    not_mensaje TEXT NOT NULL,
    not_tipo TEXT NOT NULL,
    not_fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    not_leida INTEGER NOT NULL DEFAULT 0,

    CHECK (not_tipo IN ('Reserva', 'Incidencia')),

    CHECK (not_leida IN (0, 1)),

    CHECK (
        (not_tipo = 'Reserva' AND res_id IS NOT NULL AND inc_id IS NULL)
        OR
        (not_tipo = 'Incidencia' AND inc_id IS NOT NULL AND res_id IS NULL)
    ),

    FOREIGN KEY (usu_id)
        REFERENCES USUARIOS(usu_id),

    FOREIGN KEY (res_id)
        REFERENCES RESERVAS(res_id),

    FOREIGN KEY (inc_id)
        REFERENCES INCIDENCIAS(inc_id)
);
