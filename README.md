# Avatar Studio 2D

Plataforma modular de identidad digital y fidelización: editor de avatares 2D por capas, catálogo maestro con reglas de compatibilidad, guardarropa de outfits y pase de batalla estilo Warbond.

- **Backend:** Spring Boot 3.5.6 / Java 25 / MySQL 8 / Flyway.
- **Frontend:** React 18 + TypeScript + Vite + Tailwind.
- **Documentación completa de la API:** [docs/API.md](docs/API.md).
- **Documentación interactiva:** `http://localhost:8080/swagger-ui.html` (JSON en `/v3/api-docs`).

## Puesta en marcha

```bash
# 1. Base de datos
docker compose up -d

# 2. Backend (requiere JDK 25 y Maven)
cd backend
mvn spring-boot:run

# 3. Frontend (en otra terminal)
cd frontend
npm ci
npm run dev
```

La aplicación estará en `http://localhost:5173` y el API en `http://localhost:8080`. Vite redirige automáticamente las peticiones `/api/**` al backend.

## Pruebas

```bash
cd backend && mvn test
cd frontend && npm run build
```

## Resumen de la API

| Bloque | Rutas base | Descripción |
|--------|------------|-------------|
| Catálogo público | `/api/catalog`, `/api/v1/catalog` | Categorías y activos equipables. |
| Compatibilidad | `/api/v1/compatibility` | Reglas y validación para el editor. |
| Inventario | `/api/v1/users/{userId}/inventory` | Cosméticos desbloqueados. |
| Outfits | `/api/v1/outfits` | Guardado, validación, edición y duplicado. |
| Pase de batalla | `/api/v1/battle-pass` | Temporada, progreso y recompensas. |
| Backoffice | `/api/v1/admin/**` | Gestión de activos, categorías y reglas. |

Consulta [docs/API.md](docs/API.md) para parámetros, cuerpos, reglas de negocio, códigos de error y ejemplos `curl` de cada endpoint.

## Nota sobre seguridad

Los controladores de administración declaran `@PreAuthorize("hasRole('ADMIN')")`, pero el proyecto arranca con `SecurityAutoConfiguration` desactivado para facilitar el desarrollo local. Al habilitar la autenticación, las rutas `/api/v1/admin/**` quedarán protegidas sin cambios en su contrato. El parámetro `userId` de las rutas públicas es un identificador de demo (`1`) y debe sustituirse por el usuario autenticado en producción.
