# Sistema para Gestionar Reservas de Laboratorios

Se desarrolló una aplicacion web para la gestion de reservas de laboratorios y equipos para la carrera de Computación en la Universidad Politécnica Salesiana. El sistema cuenta con tres tipos de usuarios: Administrador, Docente y Estudiante.

El proyecto fue realizado para la asignatura de Programación y Plataformas Web, utilizando Vue para el frontend, Express para el backend y SQLite como base de datos local.

## Tecnologías utilizadas

- **Frontend:** Vue 3, JavaScript, HTML, CSS y Vite.
- **Backend:** Node.js y Express.
- **Base de datos:** SQLite con `better-sqlite3`.
- **Autenticación:** `express-session` y `bcryptjs`.

## Estructura del proyecto

```text
Reservas_Laboratorios_Interciclo_PW/
├── README.md
├── reservas_laboratorios_back/
│   ├── Servidor.js
│   ├── Crear_base_datos.js
│   ├── package.json
│   └── Base_De_Datos/
│       ├── conexion.js
│       ├── esquema.sql
│       ├── Insertar_usuarios_Base.js
│       └── Insertar_datos_iniciales.js
└── reservas_laboratorios_front/
    ├── package.json
    ├── index.html
    ├── public/
    └── src/
        ├── main.js
        ├── App.vue
        ├── router/
        ├── assets/
        └── Views/
```

## Requisitos previos

Para ejecutar el proyecto es necesario tener instalado:

- Node.js 24 LTS.
- npm, incluido con Node.js.
- Git, para descargar el repositorio.
- Un navegador web.

En Windows, si PowerShell bloquea el comando `npm`, se puede utilizar `npm.cmd`.

## Instalación y ejecución

### 1. Clonar el repositorio

Abre una terminal y ejecuta:

```bash
git clone https://github.com/Mateo46912/Reservas_Laboratorios_Interciclo_PW.git
cd Reservas_Laboratorios_Interciclo_PW
```

También se puede descargar el proyecto desde GitHub y abrir la carpeta en Visual Studio Code.

### 2. Instalar las dependencias del backend

Desde la carpeta principal del proyecto, ejecute:

```bash
cd reservas_laboratorios_back
npm install
```

### 3. Crear la base de datos e insertar los datos iniciales

Dentro de la carpeta `reservas_laboratorios_back`, ejecute los siguientes comandos en orden:

```bash
node Crear_base_datos.js
node Base_De_Datos/Insertar_usuarios_Base.js
node Base_De_Datos/Insertar_datos_iniciales.js
```

Con el primer comando se crea la base de datos y sus tablas. Los otros comandos insertan los usuarios iniciales y datos iniciales para poder probar la aplicación

Estos comandos se ejecutan solamente una vez, cuando se necesita tener la base de datos inicial. No es necesario repetirlos cada vez que se inicia la aplicación.

### 4. Configurar el archivo .env

Dentro de `reservas_laboratorios_back`, crea un archivo llamado `.env` con el siguiente contenido:

```env
SESSION_SECRET=coloque_aqui_una_clave_privada
```

Reemplazar el valor por una clave propia. Este archivo no se obtiene desde el repositorio y tampoco debe subirse.

### 5. Ejecutar el backend

Desde la carpeta `reservas_laboratorios_back`, ejecute:

```bash
node --env-file=.env Servidor.js
```

El servidor se ejecutará en:

http://localhost:3000

### 6. Instalar dependencias y ejecutar el frontend

Debe abrir otra terminal y desde la carpeta principal del proyecto ejecute:

```bash
cd reservas_laboratorios_front
npm install
npm run dev
```

Con eso puede abrir el navegador en la dirección que da vite, normalmente es:

http://localhost:5173

Para utilizar la aplicación deben estar ejecutándose tanto el backend como el frontend.

## Usuarios de prueba

Una vez creada la base de datos y cargados los datos iniciales, podrá ingresar con las siguientes cuentas:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admins_test@ups.edu.ec` | `admin1234` |
| Docente | `docente_test@ups.edu.ec` | `docente1234` |
| Estudiante | `estudiante_test@ups.edu.ec` | `estudiante1234` |

Estas cuentas se utilizan solamente para pruebas locales de la aplicación.

## Cómo volver a iniciar la aplicación

Una vez realizada la instalación inicial, no es necesario volver a crear la base de datos ni insertar los datos de nuevo

Solamente se debe abrir dos terminales desde la carpeta principal del proyecto.

**Terminal 1: Backend**

```bash
cd reservas_laboratorios_back
node --env-file=.env Servidor.js
```

**Terminal 2: Frontend**

```bash
cd reservas_laboratorios_front
npm run dev
```

Después solamente abre la direccion que da vite y se podrá usar la aplicación.