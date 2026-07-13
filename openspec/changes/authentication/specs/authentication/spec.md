## ADDED Requirements

### Requirement: Cuenta de usuario mínima

El sistema MUST persistir cada cuenta mediante un `User` con identificador UUID, email único normalizado a minúsculas, credencial protegida y fechas de creación y actualización, sin agregar datos de perfil, roles ni preferencias.

#### Scenario: Persistencia de una cuenta mínima

- **DADO** un email y una contraseña válidos que no pertenecen a otra cuenta
- **CUANDO** el usuario completa el registro
- **ENTONCES** el sistema persiste una cuenta identificable por UUID con el email en minúsculas y sus fechas de creación y actualización
- **Y** no persiste nombre, avatar, roles, preferencias ni perfil

### Requirement: Registro con email y contraseña

El sistema MUST exponer `POST /auth/register` para crear de forma atómica un `User` y su primera `Session`, responder HTTP `201` y autenticar al usuario mediante una cookie de sesión.

#### Scenario: Registro exitoso

- **DADO** un email válido no registrado y una contraseña válida
- **CUANDO** el cliente envía `POST /auth/register`
- **ENTONCES** el sistema crea el usuario y una sesión dentro de una única operación atómica
- **Y** responde HTTP `201` con la representación pública del usuario y establece la cookie de sesión

#### Scenario: Fallo durante el registro

- **DADO** un registro cuya creación de usuario o sesión no puede completarse
- **CUANDO** la operación falla
- **ENTONCES** el sistema no conserva parcialmente ni el nuevo usuario ni su sesión

#### Scenario: Email ya registrado

- **DADO** un email que coincide sin distinción de mayúsculas con una cuenta existente
- **CUANDO** el cliente intenta registrarlo nuevamente
- **ENTONCES** el sistema responde HTTP `409` con el código `EMAIL_ALREADY_REGISTERED`
- **Y** no crea otro usuario ni otra sesión

### Requirement: Validación de credenciales de entrada

El sistema MUST validar el email y aceptar contraseñas Unicode de entre 12 y 128 caracteres sin recortarlas, normalizarlas ni exigir combinaciones artificiales de mayúsculas, números o símbolos.

#### Scenario: Contraseña Unicode válida

- **DADO** una contraseña Unicode o passphrase con una longitud entre 12 y 128 caracteres
- **CUANDO** se envía junto con un email válido a registro o login
- **ENTONCES** el sistema procesa exactamente la contraseña recibida sin recortarla ni normalizarla

#### Scenario: Contraseña demasiado corta

- **DADO** una contraseña de menos de 12 caracteres
- **CUANDO** el cliente intenta registrarse
- **ENTONCES** el sistema responde HTTP `400` con el código `VALIDATION_ERROR`
- **Y** no crea un usuario ni una sesión

#### Scenario: Contraseña demasiado larga

- **DADO** una contraseña de más de 128 caracteres
- **CUANDO** el cliente intenta registrarse o iniciar sesión
- **ENTONCES** el sistema responde HTTP `400` con el código `VALIDATION_ERROR`

#### Scenario: Email inválido

- **DADO** un valor que no representa un email válido
- **CUANDO** el cliente intenta registrarse o iniciar sesión
- **ENTONCES** el sistema responde HTTP `400` con el código `VALIDATION_ERROR`

### Requirement: Protección de contraseñas

El sistema MUST almacenar las contraseñas mediante un hash seguro y MUST evitar exponer o registrar tanto la contraseña recibida como su representación protegida.

#### Scenario: Contraseña persistida de forma segura

- **DADO** un registro exitoso
- **CUANDO** se inspeccionan los datos persistidos y la respuesta HTTP
- **ENTONCES** la contraseña original no está almacenada
- **Y** la respuesta no contiene la contraseña ni `passwordHash`

#### Scenario: Login para email inexistente

- **DADO** un email que no pertenece a una cuenta
- **CUANDO** el cliente intenta iniciar sesión
- **ENTONCES** el sistema realiza una verificación de credencial equivalente a la utilizada para una cuenta existente antes de rechazar la solicitud

### Requirement: Inicio de sesión

El sistema MUST exponer `POST /auth/login` para validar email y contraseña, crear una nueva `Session`, establecer la cookie y responder HTTP `200` sin revelar cuál credencial fue incorrecta.

#### Scenario: Login exitoso

- **DADO** una cuenta existente y su contraseña correcta
- **CUANDO** el cliente envía `POST /auth/login`
- **ENTONCES** el sistema crea una nueva sesión independiente
- **Y** responde HTTP `200` con la representación pública del usuario y establece la cookie de sesión

#### Scenario: Email inexistente

- **DADO** un email que no pertenece a una cuenta
- **CUANDO** el cliente intenta iniciar sesión
- **ENTONCES** el sistema responde HTTP `401` con el código `INVALID_CREDENTIALS`

#### Scenario: Contraseña incorrecta

- **DADO** una cuenta existente y una contraseña incorrecta
- **CUANDO** el cliente intenta iniciar sesión
- **ENTONCES** el sistema responde con el mismo estado, código, mensaje y estructura utilizados para un email inexistente

### Requirement: Sesiones opacas persistentes

El sistema MUST mantener sesiones opacas persistidas del lado del servidor, permitir múltiples sesiones simultáneas por usuario y aplicar una expiración absoluta de 7 días desde su creación sin extenderla por actividad.

#### Scenario: Persistencia después de recargar

- **DADO** un usuario con una sesión válida
- **CUANDO** recarga la aplicación antes de que transcurran 7 días
- **ENTONCES** continúa autenticado sin volver a ingresar sus credenciales

#### Scenario: Múltiples sesiones

- **DADO** un usuario con una sesión válida en un dispositivo
- **CUANDO** inicia sesión correctamente desde otro dispositivo
- **ENTONCES** el sistema crea una segunda sesión sin revocar la primera

#### Scenario: Expiración absoluta

- **DADO** una sesión creada hace 7 días o más
- **CUANDO** se presenta su cookie en un endpoint protegido
- **ENTONCES** el sistema rechaza la autenticación con HTTP `401` y el código `AUTHENTICATION_REQUIRED`
- **Y** no extiende la vigencia de la sesión por actividad previa

#### Scenario: Alineación del vencimiento persistido y la cookie

- **DADO** un instante controlado para crear una sesión
- **CUANDO** el sistema persiste la sesión y establece su cookie
- **ENTONCES** `Session.expiresAt` y la expiración de la cookie representan exactamente el mismo instante, 7 días después del instante de creación

### Requirement: Formato y confidencialidad del token de sesión

El sistema MUST generar el token de sesión con 32 bytes aleatorios codificados en base64url sin padding, entregarlo exclusivamente mediante una cookie `HttpOnly` y validar su formato y longitud antes de procesarlo, sin exponerlo ni registrarlo.

#### Scenario: Emisión de una sesión

- **DADO** un registro o login exitoso
- **CUANDO** el servidor emite la sesión
- **ENTONCES** el token sólo aparece en la cookie de sesión
- **Y** no aparece en el cuerpo de la respuesta ni en la URL

#### Scenario: Token con formato válido

- **DADO** la creación de una nueva sesión
- **CUANDO** el sistema genera el token
- **ENTONCES** el valor representa 32 bytes aleatorios mediante base64url sin padding

#### Scenario: Token recibido con formato inválido

- **DADO** una cookie con un token cuya longitud, alfabeto o padding no corresponde al formato esperado
- **CUANDO** el sistema intenta autenticar la solicitud
- **ENTONCES** rechaza la sesión antes de calcular SHA-256 o consultar PostgreSQL
- **Y** no registra el valor recibido

#### Scenario: Estado de autenticación en el navegador

- **DADO** una sesión activa en el navegador
- **CUANDO** el frontend conserva el estado autenticado
- **ENTONCES** no almacena el token en `localStorage`, `sessionStorage` ni estado React

### Requirement: Cierre de la sesión actual

El sistema MUST exponer `POST /auth/logout` como una operación idempotente que revoca únicamente la sesión presentada, limpia la cookie aunque la sesión no exista y responde HTTP `204`.

#### Scenario: Logout con sesión válida

- **DADO** un usuario con más de una sesión válida
- **CUANDO** ejecuta logout desde una de ellas
- **ENTONCES** el sistema revoca solamente esa sesión, limpia su cookie y responde HTTP `204`
- **Y** las demás sesiones continúan válidas

#### Scenario: Logout sin sesión persistida

- **DADO** una cookie ausente, inválida, expirada o ya revocada
- **CUANDO** el cliente envía `POST /auth/logout`
- **ENTONCES** el sistema limpia la cookie y responde HTTP `204` sin revelar si la sesión existía

### Requirement: Consulta del usuario autenticado

El sistema MUST exponer `GET /auth/me` como endpoint privado y devolver únicamente `id`, `email` y `createdAt` del usuario autenticado.

#### Scenario: Consulta autenticada

- **DADO** una sesión válida
- **CUANDO** el cliente solicita `GET /auth/me`
- **ENTONCES** el sistema responde HTTP `200` con `id`, `email` y `createdAt`
- **Y** no incluye `passwordHash`, tokens ni información interna de la sesión

#### Scenario: Consulta sin autenticación

- **DADO** una cookie ausente, inválida, expirada o revocada
- **CUANDO** el cliente solicita `GET /auth/me`
- **ENTONCES** el sistema responde HTTP `401` con el código `AUTHENTICATION_REQUIRED`

### Requirement: Protección privada por defecto

El backend MUST exigir una sesión válida para todos los endpoints por defecto y MUST mantener públicos únicamente `GET /health`, `POST /auth/register`, `POST /auth/login` y `POST /auth/logout`.

#### Scenario: Health check público

- **DADO** un cliente sin sesión
- **CUANDO** solicita `GET /health`
- **ENTONCES** recibe la respuesta pública del health check sin autenticarse

#### Scenario: Endpoint no declarado público

- **DADO** un endpoint que no posee una excepción pública explícita
- **CUANDO** un cliente sin sesión válida intenta accederlo
- **ENTONCES** el sistema responde HTTP `401` con el código `AUTHENTICATION_REQUIRED`

#### Scenario: Usuario autenticado disponible en el request

- **DADO** una sesión válida
- **CUANDO** el request alcanza un endpoint privado
- **ENTONCES** el endpoint recibe una representación tipada del usuario autenticado sin `passwordHash`

### Requirement: Protección CSRF de mutaciones

El sistema MUST aceptar mutaciones del navegador únicamente con `Content-Type: application/json`, un header fijo de protección CSRF y un `Origin` que coincida exactamente con `WEB_ORIGIN`.

#### Scenario: Mutación válida desde la web

- **DADO** una solicitud de mutación con JSON, el header CSRF requerido y el origen configurado
- **CUANDO** alcanza un endpoint de la API
- **ENTONCES** el sistema permite continuar con el procesamiento del endpoint

#### Scenario: Origen inválido

- **DADO** una solicitud de mutación con un `Origin` ausente o distinto de `WEB_ORIGIN`
- **CUANDO** alcanza la API
- **ENTONCES** el sistema responde HTTP `403` con el código `REQUEST_ORIGIN_NOT_ALLOWED`
- **Y** no ejecuta la mutación

#### Scenario: Header CSRF ausente

- **DADO** una solicitud de mutación sin el header fijo de protección CSRF
- **CUANDO** alcanza la API
- **ENTONCES** el sistema responde HTTP `403` y no ejecuta la mutación

#### Scenario: Content-Type no permitido

- **DADO** una solicitud de mutación con un content type distinto de `application/json`
- **CUANDO** alcanza la API
- **ENTONCES** el sistema responde HTTP `415` con el código `UNSUPPORTED_MEDIA_TYPE` dentro del objeto raíz `error`
- **Y** no ejecuta la mutación

#### Scenario: Método seguro sin efectos laterales

- **DADO** cualquier endpoint `GET`
- **CUANDO** un cliente lo solicita
- **ENTONCES** la operación no crea, modifica ni elimina estado persistido

### Requirement: Rate limiting de autenticación

El sistema MUST aplicar rate limiting básico y local a `POST /auth/register` y `POST /auth/login` para reducir intentos automatizados sin introducir infraestructura distribuida.

#### Scenario: Límite excedido en registro

- **DADO** una dirección IP, identificada mediante `request.ip`, que supera el límite configurado para registro
- **CUANDO** envía otro intento dentro de la misma ventana
- **ENTONCES** el sistema responde HTTP `429` con el código `TOO_MANY_AUTH_ATTEMPTS`

#### Scenario: Límite excedido en login

- **DADO** una dirección IP, identificada mediante `request.ip`, que supera el límite configurado para login
- **CUANDO** envía otro intento dentro de la misma ventana
- **ENTONCES** el sistema responde HTTP `429` con el código `TOO_MANY_AUTH_ATTEMPTS`

#### Scenario: Contadores independientes por endpoint

- **DADO** una dirección IP que agotó el límite de `POST /auth/login`
- **CUANDO** envía un intento permitido a `POST /auth/register`
- **ENTONCES** el contador de login no consume ni bloquea el límite independiente de registro

### Requirement: Contrato consistente de errores

La API MUST representar los errores de autenticación mediante un objeto raíz `error` con `code`, `message` visible en español y `details`, sin exponer excepciones ni detalles internos.

#### Scenario: Error de autenticación

- **DADO** una solicitud que produce un error controlado de autenticación
- **CUANDO** la API responde
- **ENTONCES** el cuerpo respeta `{ "error": { "code": "ERROR_CODE", "message": "Mensaje visible.", "details": null } }`
- **Y** utiliza cuando corresponda `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `AUTHENTICATION_REQUIRED`, `REQUEST_ORIGIN_NOT_ALLOWED`, `EMAIL_ALREADY_REGISTERED`, `TOO_MANY_AUTH_ATTEMPTS`, `UNSUPPORTED_MEDIA_TYPE` o `INTERNAL_ERROR`

#### Scenario: Error interno

- **DADO** una falla interna inesperada
- **CUANDO** la API construye la respuesta
- **ENTONCES** responde HTTP `500` con el código `INTERNAL_ERROR` dentro del objeto raíz `error`
- **Y** no expone stack traces, nombres de librerías, queries, hashes ni tokens

### Requirement: Flujo frontend de autenticación

El frontend MUST exponer `/register`, `/login` y `/app`, proteger `/app` mediante verificación server-side y acceder a NestJS mediante `/api` en el mismo origen del navegador.

#### Scenario: Acceso anónimo a la ruta privada

- **DADO** un visitante sin sesión válida
- **CUANDO** abre `/app`
- **ENTONCES** el servidor lo redirige a `/login` sin renderizar el contenido privado

#### Scenario: Registro desde el frontend

- **DADO** un visitante en `/register`
- **CUANDO** completa correctamente el formulario
- **ENTONCES** queda autenticado y accede a `/app`

#### Scenario: Persistencia en la ruta privada

- **DADO** un usuario autenticado en `/app`
- **CUANDO** recarga la página
- **ENTONCES** la protección server-side valida la sesión y conserva el acceso

#### Scenario: Logout desde el frontend

- **DADO** un usuario autenticado en `/app`
- **CUANDO** ejecuta logout
- **ENTONCES** la aplicación limpia su sesión, lo redirige a `/login` y vuelve a impedir el acceso a `/app`

#### Scenario: Login posterior

- **DADO** una cuenta existente sin sesión activa
- **CUANDO** inicia sesión correctamente desde `/login`
- **ENTONCES** accede nuevamente a `/app`

### Requirement: Alcance limitado de Authentication

El cambio MUST limitarse al Milestone 1 y no incorporar capacidades de identidad, autorización o infraestructura reservadas para etapas posteriores.

#### Scenario: Ausencia de funcionalidades fuera de alcance

- **DADO** el cambio Authentication implementado
- **CUANDO** se revisan modelos, endpoints, pantallas y dependencias
- **ENTONCES** no existen OAuth, recuperación o cambio de contraseña, verificación de email, MFA, magic links, perfiles, administración de sesiones, cierre global de sesiones, tokens móviles, roles de workspace, invitaciones, autorización multi-tenant, Redis ni deploy
