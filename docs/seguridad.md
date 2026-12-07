# Revisión de seguridad (H11.3)

Revisión de ArcadeRank contra el OWASP Top 10 (2021). La historia completa corresponde al Sprint 6;
en el Sprint 2 ya están resueltos los riesgos que toca la base de datos y la API. Lo que depende de
autenticación o despliegue queda marcado como pendiente con su plan.

| Riesgo OWASP | Qué revisé | Evidencia | ¿OK? |
| --- | --- | --- | --- |
| A03 · Inyección SQL | Todas las consultas usan placeholders `$1`, `$2`… y los valores viajan separados del SQL | `src/*/*.repository.ts`; pruebas de inyección en `tests/integration/rankings.api.test.ts` | ✅ |
| A03 · XSS | Las pantallas crean nodos y usan `textContent`; nunca `innerHTML` con datos del usuario | `src/shared/dom.ts`, `src/*/*.view.ts`; alias con espacios rechazado en `tests/e2e/ranking.spec.ts` | ✅ |
| A02 · Secretos expuestos | `.env` está en `.gitignore`; el repositorio solo tiene `.env.example` con valores de desarrollo | `.gitignore`, `.env.example` | ✅ |
| A01 · Control de acceso | Todavía no hay inicio de sesión ni roles aplicados; el rol `admin` existe en la tabla pero no protege rutas | `players.role` en `db/migrations/002_rankings.sql` | ⏳ Sprint 6 |
| A02 · Contraseñas | El modelo actual no guarda contraseñas; cuando se agregue autenticación se usará hash (argon2/bcrypt) | No hay columna de contraseña | ⏳ Sprint 6 |
| A03 · Validación de entrada | Toda entrada a la API pasa por el esquema Zod de su `*.model.ts` | `src/*/*.routes.ts`, `tests/unit/models.test.ts` | ✅ |
| A04 · Diseño inseguro | La base impone `NOT NULL`, `UNIQUE`, `CHECK` y claves foráneas; los errores de PostgreSQL se traducen a 400/409 | `db/migrations/002_rankings.sql`, `src/app/create-app.ts` | ✅ |
| A05 · Configuración | `x-powered-by` desactivado, JSON limitado a 100 kB, `DEBUG` apagado en producción | `src/app/create-app.ts`, `src/shared/logger.ts` | ✅ |
| A06 · Dependencias | `npm audit --omit=dev` sin vulnerabilidades después de actualizar `body-parser` | `package-lock.json`; `npm audit --omit=dev` → `found 0 vulnerabilities` | ✅ |
| A07 · Autenticación | Pendiente de la épica de seguridad; no hay sesiones todavía | — | ⏳ Sprint 6 |
| A08 · Integridad de datos | Los datos se validan en la API y otra vez en PostgreSQL; las migraciones son versionadas | `*.model.ts`, `db/migrations/` | ✅ |
| A09 · Registro y monitoreo | El logger registra errores y peticiones en desarrollo; falta un destino centralizado en producción | `src/shared/logger.ts` | ⏳ Sprint 6 |
| A10 · SSRF | La API no descarga URLs ni acepta destinos externos | No hay `fetch` en el backend | ✅ |

## Detalle de las pruebas clave

### Inyección SQL

`tests/integration/rankings.api.test.ts` envía `'; DROP TABLE scores; --` como filtro y comprueba que
la tabla sigue existiendo. El repositorio arma la consulta con `$1` y el driver `pg` escapa el valor;
el texto nunca se concatena dentro del SQL. Lo mismo se prueba contra la búsqueda del catálogo.

### XSS

Los alias se dibujan con `textContent`, no con `innerHTML`. Además, `PlayerInput` solo acepta letras,
números, guion y guion bajo, así que un alias como `<script>alert(1)</script>` se rechaza con 400 antes
de llegar a la base. La prueba E2E confirma que un alias con espacios muestra el mensaje de Zod y no
ejecuta nada.

### Secretos

`.env` y `.env.*` están en `.gitignore` (con la excepción de `.env.example`). Las credenciales de
`docker-compose.yml` (`app:app`) son solo para desarrollo local; en producción deben venir de un
gestor de secretos y no del repositorio.

## Pendiente para Sprint 6

1. Añadir registro/inicio de sesión y aplicar el rol `admin` con middleware de autorización.
2. Guardar contraseñas con `argon2` o `bcrypt` y nunca devolverlas en la API.
3. Enviar los logs a un destino centralizado y no registrar datos personales.
4. Configurar HTTPS, cabeceras de seguridad (Helmet) y límites de tasa en el despliegue.
