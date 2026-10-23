## Solución de error de autenticación PostgreSQL con Docker

### Problema

Al ejecutar el backend de EduConnect, el inicio de sesión podía devolver:

```text
Error interno del servidor en inicio de sesión.
```

En la consola del backend aparecía:

```text
error: la autentificación password falló para el usuario "educonnect_user"
code: '28P01'
routine: 'auth_failed'
```

Aunque las credenciales configuradas en `.env` eran correctas:

```env
DB_HOST=3.147.239.181
DB_PORT=5432
DB_USER=educonnect_user
DB_PASSWORD=educonnect_pass
DB_NAME=educonnect_db
```

### Causa

El equipo tenía **dos instalaciones de PostgreSQL**:

1. PostgreSQL instalado directamente en Windows.
2. PostgreSQL ejecutándose dentro del contenedor Docker `educonnect_postgres`.

Ambos estaban relacionados con el puerto `5432`, provocando que la conexión realizada desde Node.js no utilizara correctamente la instancia de PostgreSQL del proyecto.

Para verificar si existía una instalación de PostgreSQL en Windows se ejecutó:

```powershell
Get-Service | Where-Object {$_.Name -like "*postgres*" -or $_.DisplayName -like "*PostgreSQL*"}
```

En el equipo afectado apareció:

```text
Running  postgresql-x64-18  postgresql-x64-18 - PostgreSQL Server 18
```

También se verificó el puerto:

```powershell
netstat -ano | findstr :5432
```

Inicialmente aparecían dos procesos utilizando el puerto `5432`, uno correspondiente a Docker y otro a `postgres.exe` de Windows.

### Solución

Se detuvo temporalmente el servicio PostgreSQL instalado en Windows:

> **Importante:** abrir PowerShell como administrador.

```powershell
Stop-Service -Name "postgresql-x64-18"
```

Luego se verificó:

```powershell
Get-Service -Name "postgresql-x64-18"
```

El resultado esperado es:

```text
Status   Name
------   ----
Stopped  postgresql-x64-18
```

Posteriormente se comprobó nuevamente el puerto:

```powershell
netstat -ano | findstr :5432
```

Debe quedar únicamente el proceso correspondiente a Docker, por ejemplo:

```text
TCP    0.0.0.0:5432    0.0.0.0:0    LISTENING    16944
TCP    [::]:5432       [::]:0       LISTENING    16944
```

El PID puede variar entre equipos.

### Reiniciar PostgreSQL de Docker

Después de detener el servicio de Windows:

```powershell
docker restart educonnect_postgres
```

Se puede comprobar que el contenedor esté funcionando mediante:

```powershell
docker ps
```

El contenedor `educonnect_postgres` debe aparecer ejecutándose y, si tiene healthcheck configurado, como `healthy`.

### Verificar la conexión desde Node.js

Desde la carpeta `backend`:

```powershell
cd backend
```

Se puede comprobar directamente la conexión con PostgreSQL mediante:

```powershell
node -e "const {Client}=require('pg'); const c=new Client({host:'3.147.239.181',port:5432,user:'educonnect_user',password:'educonnect_pass',database:'educonnect_db'}); c.connect().then(()=>{console.log('CONEXION OK'); return c.end()}).catch(e=>{console.error('ERROR:',e.message); c.end()})"
```

Si aparece:

```text
CONEXION OK
```

la conexión entre Node.js y PostgreSQL Docker funciona correctamente.

Finalmente, iniciar el backend:

```powershell
npm run dev
```

### Verificación del login

Se puede probar el endpoint:

```powershell
Invoke-RestMethod -Uri "http://3.147.239.181:4000/api/auth/login" -Method Post -ContentType "application/json" -Body '{"correo":"ana.martinez@estudiante.edu","contrasena":"Test1234!"}'
```

Una respuesta correcta tendrá una estructura similar a:

```text
message                   token
-------                   -----
Inicio de sesión exitoso. eyJhbGciOiJIUzI1Ni...
```

### Nota para otros integrantes

Este problema **no requiere modificar el método `login()` ni las consultas del backend**. El código `28P01` corresponde a un error de autenticación de PostgreSQL durante la conexión.

Si otro integrante presenta el mismo problema, primero debe comprobar si tiene un PostgreSQL instalado y ejecutándose directamente en Windows:

```powershell
Get-Service | Where-Object {$_.Name -like "*postgres*" -or $_.DisplayName -like "*PostgreSQL*"}
```

Si utiliza PostgreSQL únicamente mediante Docker para este proyecto, puede detener el servicio local de Windows para liberar el puerto `5432`.

Si el integrante necesita mantener su PostgreSQL de Windows activo para otros proyectos, **no debe detenerlo permanentemente**. En ese caso se recomienda cambiar el puerto publicado por el contenedor Docker (por ejemplo, `5433`) y actualizar `DB_PORT` en el `.env`.
