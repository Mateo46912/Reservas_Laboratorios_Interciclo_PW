# UNIVERSIDAD POLITÉCNICA SALESIANA

**Carrera de Computación**

**Asignatura:** Programación y Plataformas Web

---

# INFORME DEL PROYECTO INTEGRADOR

## Sistema para Gestionar Reservas de Laboratorios

**Integrantes:**

- Mateo Cordero
- Ariel Badillo

**Docente:** Ing. Cristian Timbi Sisalima

**Sede:** Cuenca

**Fecha:** Diciembre de 2026

---

# 1. Introducción

En el desarrollo del proyecto integrador de la asignatura de Programación y Plataformas Web se desarrolló una aplicación web para gestionar las reservas de laboratorios y equipos de la carrera de Computación de la Universidad Politécnica Salesiana.

El sistema cuenta con tres tipos de usuarios: Administrador, Docente y Estudiante. Cada uno tiene diferentes funciones, como gestionar laboratorios y equipos, consultar horarios disponibles, realizar reservas y reportar incidencias.

Para desarrollar la aplicación utilizamos Vue 3 en el frontend, Node.js con Express en el backend y SQLite para almacenar la información de manera local. También utilizamos GitHub y un tablero Kanban para dividir las tareas, organizar el trabajo y registrar los avances de cada integrante.

# 2. Objetivos

## 2.1. Objetivo general

Desarrollar una aplicación web para gestionar las reservas de laboratorios y equipos de la carrera de Computación, utilizando diferentes roles de usuario y una base de datos local para almacenar la información.

## 2.2. Objetivos específicos

- Implementar un sistema de inicio de sesión con diferentes permisos para Administrador, Docente y Estudiante.
- Permitir la gestión de laboratorios, equipos, usuarios y horarios disponibles.
- Desarrollar las funcionalidades de reserva de laboratorios y equipos, evitando conflictos de horarios.
- Implementar el registro de incidencias y las notificaciones dentro de la aplicación.
- Utilizar Vue, Express y SQLite para desarrollar el sistema y almacenar sus datos.
- Organizar las tareas y registrar los avances de cada integrante mediante GitHub Projects.

# 3. Proceso de desarrollo

Para comenzar el proyecto, revisamos los requisitos de la guía y definimos las tecnologías que utilizaríamos. Decidimos trabajar con Vue 3 para el frontend, Node.js con Express para el backend y SQLite como base de datos local.

Primero creamos el repositorio en GitHub y organizamos las tareas mediante Issues y un tablero Kanban. Dividimos las funcionalidades entre nosotros dos para que cada uno pudiera trabajar tanto en las vistas de Vue como en las operaciones del servidor y la base de datos. A medida que terminábamos las tareas, realizábamos commits para registrar los cambios.

Después diseñamos la base de datos con las tablas necesarias para almacenar usuarios, laboratorios, equipos, horarios, bloqueos, reservas, incidencias y notificaciones. También creamos los scripts para generar las tablas e insertar los datos iniciales que utilizamos durante las pruebas.

Con la base de datos preparada, comenzamos a desarrollar las funcionalidades de la aplicación. Implementamos el inicio de sesión y los permisos según el rol de cada usuario. Luego trabajamos en la gestión de usuarios, laboratorios y equipos, la administración de horarios y bloqueos, las reservas de docentes y estudiantes, las incidencias, las notificaciones y los reportes administrativos.

Finalmente, agregamos los estilos CSS para mejorar la presentación de las vistas y adaptar la interfaz a diferentes tamaños de pantalla. También integramos los cambios desarrollados por cada integrante y realizamos pruebas para comprobar el funcionamiento del sistema y corregir los errores encontrados.

# 4. Arquitectura del sistema

## 4.1. Arquitectura utilizada

Para desarrollar el sistema elegimos la **opción A: Backend ligero + SQLite**, propuesta en la guía del proyecto. Esta arquitectura nos permitió separar la interfaz de usuario, las operaciones del servidor y el almacenamiento de los datos.

Utilizamos las siguientes tecnologías:

- **Vue 3:** Se utilizó para desarrollar las vistas de la aplicación y permitir la interacción con el usuario.
- **Node.js y Express:** Se utilizaron para crear el servidor y las rutas de la API REST que procesan las solicitudes del frontend.
- **SQLite:** Se utilizó para almacenar la información de usuarios, laboratorios, equipos, horarios, reservas, incidencias y notificaciones.
- **Vue Router:** Se utilizó para organizar la navegación entre las diferentes vistas según el rol del usuario.

## 4.2. Funcionamiento de la arquitectura

El frontend, fue desarrollado con Vue 3, este permite que los usuarios realicen acciones como iniciar sesión, consultar laboratorios o registrar reservas.

Cuando se realiza una acción que necesita consultar o guardar información, el frontend envía una petición HTTP al backend mediante `fetch`.

El servidor Express recibe la petición, realiza las validaciones necesarias y consulta o modifica los datos almacenados en SQLite. Después devuelve una respuesta al frontend para mostrar el resultado al usuario.

De esta manera, las operaciones de la base de datos se realizan desde el servidor y no directamente desde las vistas de Vue.

## 4.3. Justificación de la arquitectura

Decidimos elegir esta arquitectura porque nos pareció que las diferentes partes del programa estarían mejor organizadas. Además, SQLite nos resultó familiar porque anteriormente habíamos trabajado con bases de datos utilizando Oracle SQL Developer. Por eso consideramos más sencillo utilizar una base de datos local conectada al servidor que manejar el almacenamiento directamente desde el navegador.

Además, SQLite es una base de datos local que no necesita instalar ni configurar un servidor de base de datos independiente. Esto facilita la ejecución del proyecto desde cualquier computadora, siguiendo las instrucciones del README.

Por estas razones, consideramos que la opción 'A' era la mas adecuada en nuestro caso, para desarrollar el sistema de reservas y cumplir con los requisitos establecidos en la guía.


**Figura 1. Arquitectura general del sistema de reservas.**

```mermaid
flowchart TD
    A["Usuarios"]
    B["Vue 3"]
    C["Node.js y Express"]
    D[("SQLite")]

    A <-->|Interaccion| B
    B <-->|API REST| C
    C <-->|Consultas SQL| D
```

# 5. Base de datos

## 5.1. Organización de la base de datos

Para almacenar la información del sistema utilizamos SQLite. La base de datos está organizada en ocho tablas, que permiten guardar los datos de los usuarios, laboratorios, equipos, horarios, reservas y demás funcionalidades de la aplicación.

Las tablas utilizadas son:

| Tabla | Descripción |
|---|---|
| USUARIOS | Almacena los datos de los usuarios y el rol que tienen dentro del sistema. |
| LABORATORIOS | Guarda la información de los laboratorios, como nombre, ubicación, capacidad y estado. |
| EQUIPOS | Registra los equipos disponibles y el laboratorio al que pertenecen. |
| HORARIOS | Almacena los horarios de atención establecidos para cada laboratorio. |
| BLOQUEOS | Registra los períodos en los que un laboratorio no está disponible. |
| RESERVAS | Guarda las reservas realizadas por docentes y estudiantes, incluyendo su fecha, horario y estado. |
| INCIDENCIAS | Almacena los reportes de problemas o daños en los equipos. |
| NOTIFICACIONES | Registra los avisos que reciben los usuarios sobre reservas e incidencias. |

## 5.2. Creación y datos iniciales

Para crear la base de datos utilizamos el archivo `Crear_base_datos.js`, que ejecuta el esquema SQL con las tablas necesarias.

También desarrollamos los scripts `Insertar_usuarios_Base.js` e `Insertar_datos_iniciales.js`, que permiten registrar usuarios de prueba y otros datos iniciales para utilizar la aplicación.

De esta manera, al ejecutar los scripts indicados en el README, se puede tener la base de datos local sin necesidad de ingresar todos los registros manualmente.

## 5.3. Diagrama entidad-relación

El diagrama entidad-relación muestra las tablas de la base de datos y las relaciones que existen entre ellas. Este diagrama permite comprender cómo se organiza la información que utiliza el sistema.

**Figura 2. Diagrama entidad-relación de la base de datos.**

![Diagrama entidad-relación](Imagenes/Diagrama_E-R.png)

# 6. Funcionalidades del sistema

El sistema cuenta con diferentes funcionalidades según el rol del usuario. Cada uno tiene su propio panel, desde el cual puede acceder a las opciones que le corresponden.

## 6.1. Inicio de sesión

Para ingresar al sistema, los usuarios deben introducir su correo electrónico y contraseña. El servidor verifica los datos y permite el acceso según el rol registrado en la base de datos.

Después de iniciar sesión, el usuario es dirigido al panel correspondiente: Administrador, Docente o Estudiante.

**Figura 3. Pantalla de inicio de sesión.**

![Pantalla de inicio de sesión](Imagenes/Captura_Inicio_Sesion.png)

## 6.2. Funcionalidades del Administrador

El Administrador es el encargado de gestionar los recursos y controlar las reservas del sistema.

Desde su panel puede realizar las siguientes acciones:

- Registrar, consultar, editar y eliminar usuarios, laboratorios y equipos.
- Administrar los horarios de atención y los bloqueos de los laboratorios.
- Consultar la disponibilidad y el calendario semanal.
- Aprobar o rechazar las solicitudes de reserva de los docentes.
- Revisar las incidencias reportadas y actualizar sus estados.
- Consultar las notificaciones y los reportes de ocupación e incidencias.

**Figura 4. Panel principal del Administrador.**

![Panel del Administrador](Imagenes/Captura_Funcionalidades_administrador.png)

## 6.3. Funcionalidades del Docente

El Docente puede solicitar la reserva de un laboratorio completo.

Para registrar una solicitud debe seleccionar el laboratorio, indicar la fecha y el horario, además de completar los datos de la actividad. La reserva queda pendiente hasta que el Administrador la apruebe o rechace.

También puede consultar su historial de reservas, cancelar aquellas que todavía no hayan comenzado, reportar incidencias y revisar sus notificaciones.

**Figura 5. Panel principal del Docente.**

![Panel del Docente](Imagenes/Captura_Funcionalidades_docente.png)

## 6.4. Funcionalidades del Estudiante

El Estudiante puede realizar reservas de equipos disponibles dentro de los laboratorios.

Antes de registrar una reserva, el sistema comprueba que el equipo esté disponible, que el horario sea válido y que no se supere la capacidad del laboratorio. Si se cumplen estas condiciones, la reserva se confirma automáticamente.

También puede consultar su historial de reservas, cancelar las que todavía no hayan comenzado, reportar incidencias y revisar sus notificaciones.

**Figura 6. Panel principal del Estudiante.**

![Panel del Estudiante](Imagenes/Captura_Funcionalidades_estudiante.png)

## 6.5. Notificaciones y validaciones

El sistema cuenta con una bandeja de notificaciones para informar a los usuarios sobre las solicitudes de reserva, sus aprobaciones o rechazos y los cambios relacionados con las incidencias.

Además, se implementaron validaciones para evitar reservas en fechas pasadas, horarios bloqueados, equipos ocupados o laboratorios que ya tienen una reserva completa aprobada por un docente.

Estas comprobaciones permiten controlar la disponibilidad de los recursos y evitar conflictos entre las reservas de los usuarios.

# 7. Guía de usuario

En esta sección se explica cómo utilizar las principales funciones del sistema según el tipo de usuario. Para acceder a ellas, primero debemos iniciar sesión con el correo y la contraseña de una cuenta registrada.

Una vez que ingresamos, el sistema nos lleva al panel correspondiente según nuestro rol.

## 7.1. Acceso al sistema

Para ingresar a la aplicación, abrimos el navegador y accedemos a `http://localhost:5173`, siempre que el frontend y el backend estén ejecutándose.

En la pantalla de inicio de sesión escribimos nuestro correo electrónico y contraseña, y presionamos el botón **Iniciar Sesion**.

Si los datos son correctos, ingresamos al panel correspondiente. Esta pantalla ya se mostró en la Figura 3.

## 7.2. Guía del Administrador

El Administrador puede gestionar los usuarios, laboratorios, equipos, horarios y reservas. Todas estas opciones se encuentran en su panel principal, mostrado anteriormente en la Figura 4.

### 7.2.1. Gestión de usuarios

Desde el panel del Administrador, seleccionamos **Gestionar usuarios**. Aquí podemos consultar los usuarios registrados, junto con su correo electrónico y el rol que tienen en el sistema.

Para agregar uno nuevo, presionamos **Registrar usuario** y completamos los datos solicitados. También podemos utilizar los botones **Actualizar** y **Eliminar** para modificar o quitar un usuario existente.

**Figura 7. Gestión de usuarios.**

![Gestión de usuarios](Imagenes/captura_Admin_Gestion_usuarios.png)

### 7.2.2. Gestión de laboratorios

Para administrar los laboratorios, ingresamos a **Gestionar laboratorios** desde el panel principal.

En esta sección podemos consultar la información de los laboratorios registrados, como su nombre, ubicación, capacidad, software instalado, fotografía y estado.

También podemos registrar nuevos laboratorios, actualizar sus datos o eliminarlos utilizando los botones correspondientes.

**Figura 8. Gestión de laboratorios.**

![Gestión de laboratorios](Imagenes/captura_Admin_Gestion_laboratorios.png)

### 7.2.3. Gestión de equipos

Al seleccionar **Gestionar equipos**, se muestra una tabla con los equipos registrados, su código, tipo, laboratorio al que pertenecen y estado actual.

Para agregar un equipo utilizamos **Registrar equipo** y completamos los campos del formulario. Si necesitamos modificar sus datos o su estado, presionamos **Actualizar**. También contamos con la opción **Eliminar**.

**Figura 9. Gestión de equipos.**

![Gestión de equipos](Imagenes/captura_Admin_Gestion_equipos.png)

### 7.2.4. Gestión de horarios

Para establecer los horarios de funcionamiento de los laboratorios, ingresamos a **Gestionar horarios**.

Aquí podemos consultar los horarios registrados para cada laboratorio, indicando los días de atención y las horas de inicio y finalización.

Si necesitamos agregar un horario, seleccionamos **Registrar horario** y completamos la información. Los horarios existentes también se pueden actualizar o eliminar.

**Figura 10. Gestión de horarios.**

![Gestión de horarios](Imagenes/captura_Admin_Gestion_horarios.png)

### 7.2.5. Gestión de bloqueos

Desde la opción **Gestionar bloqueos**, podemos registrar los períodos en los que un laboratorio no estará disponible, por ejemplo, cuando se realice mantenimiento o exista alguna actividad programada.

Para hacerlo, seleccionamos **Registrar bloqueo**, indicamos el laboratorio, las fechas y horas correspondientes y el motivo del bloqueo.

También podemos actualizar o eliminar los bloqueos que ya se encuentran registrados.

**Figura 11. Gestión de bloqueos.**

![Gestión de bloqueos](Imagenes/captura_Admin_Gestion_bloqueos.png)

### 7.2.6. Gestión de solicitudes docentes

Cuando un docente solicita la reserva de un laboratorio completo, el Administrador puede revisarla desde **Gestionar solicitudes docentes**.

En esta pantalla se muestran los datos de cada solicitud, como el docente, laboratorio, horario, asignatura, motivo y estado de la reserva.

Si una solicitud está pendiente, podemos presionar **Aprobar** o **Rechazar**, según corresponda. Una vez revisada, su estado se actualiza y el docente puede consultarlo desde su historial.

**Figura 12. Gestión de solicitudes docentes.**

![Gestión de solicitudes docentes](Imagenes/captura_Admin_Gestion_solicitudes_docente.png)

### 7.2.7. Reportes y estadísticas

Para consultar información sobre el uso de los laboratorios, ingresamos a **Ver reportes y estadísticas**.

En esta sección seleccionamos una fecha de inicio y una de finalización, y presionamos **Consultar reportes**.

El sistema muestra estadísticas generales, información de ocupación por laboratorio y una tabla de los equipos con más incidencias. Esto nos permite revisar las reservas y los problemas registrados durante el período seleccionado.

**Figura 13. Reportes y estadísticas.**

![Reportes y estadísticas](Imagenes/captura_Admin_Gestion_reportes_estadisticas.png)

### 7.2.8. Otras opciones del Administrador

El panel también incluye las opciones **Ver calendario semanal** y **Consultar disponibilidad**, que permiten revisar los horarios y conocer cuándo se pueden utilizar los laboratorios.

Además, desde **Gestionar incidencias**, el Administrador puede revisar los problemas reportados por docentes y estudiantes, actualizar su estado y controlar la situación de los equipos.

## 7.3. Guía del Docente

El Docente puede solicitar laboratorios completos, consultar sus reservas, reportar incidencias y revisar notificaciones. Estas opciones se encuentran en su panel principal, mostrado en la Figura 5.

### 7.3.1. Solicitar una reserva de laboratorio

Desde el panel del Docente, seleccionamos **Reservar laboratorios**.

Se mostrará una lista de los laboratorios habilitados, junto con su ubicación, capacidad y software instalado.

Buscamos el laboratorio que necesitamos y presionamos **Solicitar reserva**. Después completamos los datos de la solicitud, incluyendo el horario, la asignatura y el motivo de la actividad.

Al registrar la solicitud, esta queda pendiente de revisión por parte del Administrador.

**Figura 14. Solicitud de reserva de laboratorio.**

![Reserva de laboratorio](Imagenes/captura_docente_reservar_lab.png)

### 7.3.2. Consultar el historial de reservas

Para consultar las solicitudes realizadas, seleccionamos **Historial de reservas**.

Aquí podemos revisar el laboratorio solicitado, las fechas, el motivo y el estado de cada reserva, que puede aparecer como pendiente, aprobada, rechazada, cancelada o finalizada.

También podemos revisar los mensajes del Administrador y utilizar **Cancelar reserva** cuando la solicitud todavía pueda cancelarse.

**Figura 15. Historial de reservas del Docente.**

![Historial de reservas del Docente](Imagenes/captura_docente_historial_reservas.png)

## 7.4. Guía del Estudiante

El Estudiante puede reservar equipos, consultar sus reservas, reportar incidencias y revisar las notificaciones recibidas. Estas opciones se encuentran en su panel principal, mostrado en la Figura 6.

### 7.4.1. Reservar un equipo

Desde el panel del Estudiante, seleccionamos **Reservar equipo**.

Se mostrará una lista de los equipos disponibles, indicando su código, tipo, laboratorio y estado.

Para realizar una reserva, buscamos el equipo que necesitamos y presionamos **Reservar**. Luego ingresamos los datos solicitados, como la fecha, el horario y el motivo de la reserva.

Al enviar la solicitud, el sistema comprueba que el equipo esté disponible y que no existan conflictos con otros horarios o reservas.

Si se cumplen las condiciones, la reserva se registra automáticamente.

**Figura 16. Reserva de equipos del Estudiante.**

![Reserva de equipos](Imagenes/captura_estudiante_reservar_equipo.png)

### 7.4.2. Consultar el historial de reservas

Para revisar nuestras reservas, ingresamos a **Mis reservas**.

En esta pantalla podemos consultar el equipo reservado, el laboratorio, el horario, el motivo y el estado de cada reserva.

Si una reserva todavía no ha comenzado y se permite su cancelación, podemos utilizar el botón **Cancelar reserva**.

**Figura 17. Historial de reservas del Estudiante.**

![Historial de reservas del Estudiante](Imagenes/captura_estudiante_historial_reservas.png)

## 7.5. Incidencias y notificaciones

Estas funcionalidades están disponibles para los usuarios según los permisos de cada rol.

### 7.5.1. Reportar una incidencia

Cuando un docente o estudiante encuentra un problema con un equipo, puede seleccionar **Reportar incidencia** desde su panel.

Se abrirá un formulario en el que debemos ingresar el código del equipo, escribir una descripción del problema y seleccionar su prioridad: baja, media o alta.

Después presionamos **Enviar reporte** para registrar la incidencia. El Administrador podrá revisarla y actualizar su estado.

**Figura 18. Formulario para reportar una incidencia.**

![Formulario de incidencias](Imagenes/captura_reportar_incidencia.png)

### 7.5.2. Consultar notificaciones

Para revisar los avisos del sistema, seleccionamos **Ver Notificaciones** desde nuestro panel.

Aquí podemos consultar los mensajes recibidos relacionados con reservas e incidencias, junto con su tipo y fecha.

Cuando leemos una notificación, podemos presionar **Marcar como leída**. De esta manera, podemos distinguir los mensajes que ya revisamos de los que todavía están pendientes.

**Figura 19. Bandeja de notificaciones.**

![Bandeja de notificaciones](Imagenes/captura_notificaciones.png)

Con todas estas opciones, cada usuario puede consultar y realizar las acciones que le corresponden dentro del sistema.


# 8. Distribución del trabajo en GitHub

Para organizar el desarrollo del proyecto utilizamos GitHub como herramienta de control de versiones y seguimiento de tareas. Mediante GitHub Projects fuimos registrando las actividades, asignando responsables y revisando los avances de cada integrante.

Las tareas se organizaron mediante Issues y un tablero Kanban con tres columnas: **To Do**, **In Progress** y **Done**. A medida que terminábamos las funcionalidades, realizábamos commits para guardar los cambios y movíamos las tareas a la columna correspondiente.

## 8.1. Organización mediante GitHub Projects

En las siguientes capturas se muestra el tablero Kanban y la distribución de las tareas entre los integrantes.

**Figura 20. Tablero Kanban del proyecto.**

![Tablero Kanban](Imagenes/tablero_kanban.png)

**Figura 21. Tareas registradas en GitHub Projects (parte 1).**

![Tareas de GitHub parte 1](Imagenes/tabla_tareas_done_1.png)

**Figura 22. Tareas registradas en GitHub Projects (parte 2).**

![Tareas de GitHub parte 2](Imagenes/tabla_tareas_done_2.png)

## 8.2. Distribución de tareas

En las siguientes tablas se presentan los Issues cerrados por cada integrante, junto con sus respectivas fechas de cierre.

**Tabla 1. Tareas desarrolladas por Mateo Cordero.**

| Issue | Tarea | Responsable | Fecha y hora de cierre |
|---|---|---|---|
| #1 | Configuración inicial del proyecto | Mateo Cordero | 22/11/2026 11:54 |
| #2 | Inicio de sesión y roles | Mateo Cordero | 24/11/2026 21:26 |
| #4 | CRUD de usuarios | Mateo Cordero | 25/11/2026 15:14 |
| #5 | CRUD de equipos | Mateo Cordero | 25/11/2026 18:20 |
| #6 | Gestión de incidencias | Mateo Cordero | 25/11/2026 21:34 |
| #7 | Gestión de laboratorios (CRUD) | Mateo Cordero | 26/11/2026 15:52 |
| #8 | Reservas de equipos para estudiantes | Mateo Cordero | 26/11/2026 17:46 |
| #9 | Historial y cancelación de reservas | Mateo Cordero | 26/11/2026 19:13 |
| #10 | Implementación de notificaciones internas | Mateo Cordero | 26/11/2026 21:22 |
| #11 | Correcciones y mejoras de funcionalidades | Mateo Cordero | 27/11/2026 19:03 |
| #12 | Diseño CSS responsive y mejoras de interfaz | Mateo Cordero | 27/11/2026 20:27 |
| #19 | README con documentación e instalación | Mateo Cordero | 01/12/2026 16:40 |
| #22 |	Elaboración del informe técnico final	| Mateo Cordero | 01/12/2026 22:23 |

**Tabla 2. Tareas desarrolladas por Ariel Badillo.**

| Issue | Tarea | Responsable | Fecha y hora de cierre |
|---|---|---|---|
| #13 | Gestión de horarios de laboratorios | Ariel Badillo | 30/11/2026 10:53 |
| #14 | Gestión de bloqueos de laboratorios | Ariel Badillo | 30/11/2026 21:50 |
| #15 | Calendario semanal de reservas | Ariel Badillo | 01/12/2026 00:05 |
| #16 | Consulta y gestión de disponibilidad | Ariel Badillo | 01/12/2026 06:06 |
| #17 | Reservas de laboratorios completos por docentes | Ariel Badillo | 01/12/2026 10:38 |
| #18 | Aprobación y rechazo de reservas docentes | Ariel Badillo | 01/12/2026 12:57 |
| #20 | Validación de conflictos entre reservas | Ariel Badillo | 01/12/2026 16:00 |
| #21 | Reportes de ocupación y estadísticas | Ariel Badillo | 01/12/2026 18:04 |
| #23 | Correcciones finales | Ariel Badillo | 01/12/2026 20:06 |

*Las fechas y horas de cierre se obtuvieron de GitHub Issues y se presentan en horario de Ecuador (UTC-5).*

## 8.3. Aportes adicionales al proyecto

Además de las tareas registradas en GitHub, también realizamos otras actividades relacionadas con la documentación y presentación del proyecto.

**Ariel Badillo** se encargó de elaborar el prototipo navegable de la aplicación, tomando como referencia las pantallas y funcionalidades del sistema.

**Enlace al prototipo navegable:**

[Ver prototipo del sistema en Figma](https://www.figma.com/proto/6QdWnVHexSbPZaE2sDOaiP/Sistema-de-Reservas-de-Laboratorios-%E2%80%94-Prototipo?node-id=4-4)

El **diagrama entidad-relación** fue realizado por **Ariel Badillo**, basandose en la estructura definida por el grupo.

La elaboración del informe técnico final corresponde al **Issue #22**, asignado a **Mateo Cordero**, quien se encargó principalmente de organizar y redactar el documento. **Ariel Badillo** aportó su declaración de uso de IA, su retrospectiva individual y el enlace al prototipo navegable.

## 8.4. Enlaces del proyecto

**Repositorio de GitHub:**

https://github.com/Mateo46912/Reservas_Laboratorios_Interciclo_PW

**Tablero Kanban:**

https://github.com/users/Mateo46912/projects/1/views/1

En general, GitHub nos permitió mantener organizadas las tareas y trabajar de manera colaborativa, registrando los cambios realizados durante el desarrollo del proyecto.



# 9. Pruebas del sistema

Durante el desarrollo del proyecto realizamos diferentes pruebas para comprobar el funcionamiento de la aplicación. Para ello utilizamos las cuentas de Administrador, Docente y Estudiante, revisando las principales opciones disponibles para cada rol.

También probamos las validaciones de reservas, para comprobar que el sistema no permita utilizar equipos o laboratorios cuando existan conflictos de horarios o bloqueos.

## 9.1. Pruebas realizadas

En la siguiente tabla se presentan las pruebas que realizamos y los resultados obtenidos.

**Tabla 3. Pruebas de funcionamiento del sistema.**

| Funcionalidad | Prueba realizada | Resultado obtenido |
|---|---|---|
| Inicio de sesión | Ingresamos con las cuentas de los tres roles y comprobamos el acceso a sus paneles. | Correcto |
| Gestión de usuarios, laboratorios y equipos | Probamos las opciones para registrar, actualizar y eliminar registros. | Correcto |
| Horarios y bloqueos | Registramos un bloqueo e intentamos realizar una reserva durante ese horario. | Correcto, se impidió la reserva. |
| Reservas docentes | Solicitamos un laboratorio para una fecha y horario disponibles. | Correcto, la solicitud quedó pendiente. |
| Aprobación de solicitudes | Aprobamos una reserva desde el panel del Administrador. | Correcto, el estado cambió a Aprobada. |
| Reservas estudiantiles | Realizamos una reserva de un equipo disponible. | Correcto, la reserva se registró. |
| Conflictos entre reservas | Intentamos reservar un equipo durante una reserva completa de laboratorio aprobada. | Correcto, el sistema rechazó la reserva. |
| Cancelación e historial | Cancelamos una reserva y comprobamos su información en el historial. | Correcto |
| Incidencias y notificaciones | Registramos una incidencia y verificamos que el Administrador recibiera la notificación. | Correcto |
| Reportes administrativos | Consultamos los reportes de ocupación e incidencias seleccionando un período de fechas. | Correcto |

## 9.2. Evidencias de las pruebas

Para comprobar algunas de las validaciones más importantes, tomamos capturas de los resultados obtenidos durante las pruebas.

### 9.2.1. Validación de bloqueos

Primero intentamos solicitar un laboratorio en un horario que tenía un bloqueo registrado.

El sistema mostró un mensaje indicando que el laboratorio estaba bloqueado durante el horario solicitado, por lo que no permitió continuar con la reserva.

**Figura 23. Validación de reserva durante un bloqueo.**

![Validación de bloqueo](Imagenes/verificacion_bloqueo.png)

### 9.2.2. Registro de una solicitud docente

Después realizamos una solicitud de laboratorio desde la cuenta de Docente, seleccionando una fecha y un horario disponibles.

Al revisar el historial, comprobamos que la solicitud se registró correctamente con el estado **Pendiente**, hasta que el Administrador la revisara.

**Figura 24. Solicitud de laboratorio registrada como pendiente.**

![Solicitud docente pendiente](Imagenes/verificacion_reserva_lab.png)

### 9.2.3. Aprobación de una reserva

Para comprobar el proceso de aprobación, ingresamos con la cuenta de Administrador y aprobamos una solicitud de laboratorio.

Luego regresamos al historial del Docente y verificamos que el estado había cambiado a **Aprobada**. También se mostró el mensaje registrado por el Administrador.

**Figura 25. Reserva de laboratorio aprobada.**

![Reserva docente aprobada](Imagenes/evidencia_reserva_aprobada.png)

### 9.2.4. Validación de conflictos entre reservas

También comprobamos que no fuera posible reservar un equipo cuando el laboratorio ya tenía una reserva completa aprobada para el mismo horario.

Al intentar realizar la reserva, el sistema mostró el mensaje **"El equipo no está disponible en ese horario"**, evitando que se registrara una reserva que entrara en conflicto con la del Docente.

**Figura 26. Validación de conflicto entre reservas de laboratorio y equipo.**

![Conflicto entre reservas](Imagenes/Evidencia_no_reservar_lab_docente.png)

### 9.2.5. Registro de incidencias y notificaciones

Para esta prueba ingresamos con una cuenta de Estudiante y registramos una incidencia relacionada con un equipo, indicando la descripción del problema y su prioridad.

Después ingresamos al panel del Administrador y comprobamos que la incidencia aparecía registrada. También verificamos que se había generado una notificación informando sobre el nuevo reporte.

**Figura 27. Registro de incidencia y notificación al Administrador.**

![Incidencia y notificación](Imagenes/prueba_recibe_noti_incidencia_admin.png)

## 9.3. Resultados generales

Las diez pruebas realizadas dieron los resultados esperados. Pudimos comprobar el funcionamiento de las principales opciones de los tres roles y las validaciones que controlan la disponibilidad de laboratorios y equipos.

Durante el desarrollo también realizamos correcciones para mejorar el cálculo de capacidad de las reservas estudiantiles y solucionar problemas encontrados al integrar las funcionalidades.

Estas pruebas nos permitieron comprobar que las operaciones principales del sistema funcionan correctamente en los casos evaluados.


# 10. Declaración de uso de herramientas de IA

## 10.1. Mateo Cordero

Durante el desarrollo del proyecto utilicé ChatGPT como herramienta de apoyo para resolver dudas, comprender errores y recibir ayuda con la programación de las diferentes funcionalidades.

Principalmente me ayudó en el desarrollo del **backend con Node.js, Express y SQLite**, tanto para comprender cómo funcionaba la comunicación entre el servidor y la base de datos como para entender, revisar y corregir el código. También me ayudó a entender las rutas de la API REST, las consultas SQL, las validaciones y la forma de conectar estas operaciones con las vistas de Vue.

Además, utilicé ChatGPT durante la implementación de funcionalidades como el inicio de sesión, la gestión de usuarios, laboratorios y equipos, las reservas estudiantiles, las incidencias y las notificaciones. Me permitió comprender mejor cómo desarrollar estas funciones y solucionar los errores que aparecían.

También me sirvió para realizar mejoras en el CSS, resolver dudas sobre Git y GitHub, comprobar el funcionamiento del sistema y organizar la documentación del proyecto, incluyendo el apoyo en la redacción de este informe.

En general, ChatGPT fue una herramienta de apoyo importante durante el desarrollo, especialmente en la parte del backend, donde me ayudó tanto a entender y en algunas partes a realizar el código y a comprender su funcionamiento. Revisé las soluciones propuestas, realicé los cambios necesarios y comprobé su funcionamiento mediante pruebas en la aplicación.

## 10.2. Ariel Badillo

Durante el desarrollo del proyecto utilicé como herramienta de apoyo ChatGPT, para poder resolver dudas de programación, entender algunas funciones, identificar errores y soluciones en Frontend y Backend.

Me ayudó aclarando principalmente las validaciones de horarios, los conflictos entre reservas, cálculo de capacidad en los laboratorios y consultas a la base de datos SQLite, revisando fragmentos de código y solucionando algunos errores también lo use para generar las imágenes ilustrativas de los laboratorios, apoyo en la comprension de la base de datos y para crear el prototipo navegable en Figma tomando como referencia las pantallas de nuestra aplicación ademas también con el fin de entender, adaptar el código propuesto a la estructura que teníamos y manteniendo las funcionalidades de mi compañero.


# 11. Retrospectivas individuales

## 11.1. Mateo Cordero

Durante el desarrollo del proyecto me encargué de implementar varias funcionalidades del sistema, como el inicio de sesión y los roles de usuario, la gestión de usuarios, laboratorios y equipos, las reservas estudiantiles, las incidencias y las notificaciones. También trabajé en parte de los estilos CSS para mejorar la presentación de la aplicación y en la elaboración del README y parte del informe tecnico.

Una de las partes en las que más aprendí fue en el backend, especialmente en el manejo de sesiones, ya que era un tema que no conocía muy bien antes de comenzar el proyecto. También pude comprender mejor cómo funciona un servidor con Node.js y Express y cómo se conecta con una base de datos SQLite.

Lo que más me gustó fue aprender a configurar los endpoints de la API REST y realizar las consultas SQL necesarias para guardar, consultar y actualizar la información. Me pareció interesante ver cómo las acciones realizadas desde las vistas de Vue se comunicaban con el servidor y producían cambios en la base de datos. Además, aprendí a trabajar con los elementos `dialog` de Vue y la lógica necesaria para abrir formularios, ingresar datos y procesar las acciones de los usuarios.

También fue una buena experiencia trabajar de manera colaborativa utilizando GitHub, los Issues y el tablero Kanban para organizar las tareas y registrar los avances de cada integrante.

Si tuviera que volver a hacer el proyecto, dedicaría más tiempo a planificar las funcionalidades y realizar pruebas desde el inicio, especialmente en las validaciones de las reservas. También intentaría organizar mejor algunas partes del código para facilitar los cambios y evitar problemas al integrar las funcionalidades.

En general, este proyecto me permitió aplicar los conocimientos de la asignatura y aprender cosas nuevas sobre el desarrollo de aplicaciones web, principalmente en la conexión entre el frontend, el servidor y la base de datos.

## 11.2. Ariel Badillo


En el desarrollo de las funcionalidades del sistema me encargué de la gestión de horarios y bloqueos de laboratorios, calendario semanal y consulta de disponibilidad.

También hice las reservas de los laboratorios completos por parte de los docentes, aprobaciones y rechazos de reservas, consulta de historial de reservas, validación de conflictos de horarios y reportes de ocupación y estadísticas.

Para la última parte del proyecto corregi cosas sobre la capacidad de los laboratorios y agregué las imágenes de laboratorios además también hice el prototipo navegable y hice el diagrama entidad relación.

Durante el desarrollo pude aprender a relacionar mejor el frontend con el backend con vue3, express, sqlite también aprendí más sobre como realizar consultas SQL, crear rutas y validar antes de guardarlo en una base de datos

Una de las partes que más me ayudo fue en la validacion de reservas porque tuve que ver como se comparaban horarios y tenian en cuenta la capacidad de los laboratorios para no generar conflictos

Si volviera a hacer este proyecto mejoraría organizando mejor mi tiempo y haría más tests después de cada funcionalidad para poder ver los errores antes de llegar a la etapa final.

También mejoraría algunos aspectos del diseño de la interfaz, sobre todo lo de la visualización ára el celular, y haría el prototipo algo mejor para tener una referencia visual mientras se desarrolla el proyecto.

Por último dedicaría más tiempo a entender y planificar las validaciones antes de implementarlas para que no haya que volver a ellas más tarde y que el código sea más fácil de entender.


# 12. Conclusiones

Durante el desarrollo del proyecto logramos implementar un sistema web para gestionar las reservas de laboratorios y equipos, con funcionalidades diferentes para Administradores, Docentes y Estudiantes. La aplicación permite organizar los recursos disponibles, realizar reservas, controlar los horarios y registrar incidencias.

La utilización de Vue, Node.js, Express y SQLite nos permitió comprender mejor cómo se relacionan el frontend, el backend y la base de datos dentro de una aplicación web. También pudimos aplicar conocimientos de programación, consultas SQL, validaciones y comunicación mediante una API REST.

El trabajo colaborativo mediante GitHub, Issues y el tablero Kanban nos ayudó a distribuir las tareas, registrar los avances y organizar el desarrollo del proyecto. Además, la integración de las funcionalidades nos permitió identificar y corregir errores durante el proceso.

Finalmente, las pruebas realizadas nos permitieron comprobar el funcionamiento de las principales características del sistema, especialmente las validaciones de disponibilidad y los conflictos entre reservas. En general, el proyecto fue una experiencia que nos ayudó a reforzar nuestros conocimientos y comprender mejor el proceso de desarrollo de una aplicación web completa.
