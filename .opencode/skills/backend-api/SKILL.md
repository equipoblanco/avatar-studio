---
name: Backend API
description: Contrato REST del backend de Avatar Studio (Spring Boot) - endpoints, formatos de respuesta, codigos de error y convenciones. Usar al conectar el frontend al backend, al crear o revisar endpoints, o cuando se hable de la API REST, el pase de batalla o los endpoints del backend.
---

# Backend API · Avatar Studio 2D

Referencia del contrato REST que esta implementando el equipo de backend.

- **Documentacion completa:** `../../../docs/API.md` (relativo a este fichero)
- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **Backend local:** `http://localhost:8080`
- **Desde el frontend:** rutas relativas `/api/...` — Vite las redirige al 8080.

> Si necesitas el detalle completo (parametros, cuerpos, ejemplos `curl`, flujos),
> lee `docs/API.md` desde la raiz del proyecto. Este fichero es el resumen rapido.

## 1. Convenciones

| Aspecto | Regla |
|---|---|
| Prefijo | `/api/v1` (alias sin version en `/api/catalog` y `/api/outfits`) |
| Usuario | Parametro `userId` en la ruta/consulta. **Usuario demo: `1`** (sin login todavia) |
| Exito | Devuelve el DTO directamente (objeto, array o `Page`) |
| `Page` | `{ content, pageable, totalElements, totalPages, number, size }` |

**Errores de negocio:**

```json
{ "status": 409, "error": "Conflict", "message": "...", "timestamp": "..." }
```

**Errores de validacion (`@NotNull`, etc.):**

```json
{ "status": 400, "error": "Validation Error", "errors": { "zIndex": "..." }, "timestamp": "..." }
```

**Codigos:** `200` ok · `201` creado · `204` borrado · `400` invalido · `403` admin (inactivo hoy) · `404` no existe · `409` conflicto/integridad · `422` regla de negocio incumplida.

> Los controladores `/api/v1/admin/**` declara `@PreAuthorize("hasRole('ADMIN')")`, pero la app arranca con `SecurityAutoConfiguration` desactivado, asi que hoy no aplica. El contrato no cambia al activarlo.

## 2. Mapa de endpoints

| Bloque | Rutas base |
|---|---|
| Catalogo publico | `GET /api/catalog/assets`, `GET /api/catalog/categories` |
| Compatibilidad | `GET /api/v1/compatibility/rules` · `POST /api/v1/compatibility/check` · `GET /api/v1/compatibility/conflicts-for/{assetId}` |
| Inventario | `GET/POST /api/v1/users/{userId}/inventory` · `DELETE .../inventory/{assetId}` |
| Outfits | `POST /api/v1/outfits` · `POST /api/v1/outfits/validate` · `GET/PUT/DELETE /api/v1/outfits/{id}` · `POST /api/v1/outfits/{id}/duplicate` |
| **Pase de batalla** | `GET /api/v1/battle-pass/seasons/current` y demas (ver §3) |
| Backoffice | `/api/v1/admin/**` — assets, categories, incompatibility-rules |

## 3. Pase de batalla (Warbond)

Modelo: el jugador elige libremente que recompensa compra con puntos. Para abrir la
pagina *n+1* debe gastar `pointsToUnlockNext` en la pagina *n*. Temporada semilla
`temporada-01`: 4 paginas x 12 recompensas, vigente `2026-11-01` → `2026-12-31`.

| Metodo | Ruta | Notas |
|---|---|---|
| GET | `/api/v1/battle-pass/seasons/current` | Temporada vigente con paginas y recompensas |
| GET | `/api/v1/battle-pass/seasons/{code}` | `404` si el codigo no existe |
| GET | `/api/v1/battle-pass/seasons/{code}/progress?userId=1` | Saldo, obtenidas, paginas abiertas |
| POST | `/api/v1/battle-pass/rewards/{code}/unlock?userId=1` | Sin cuerpo. `200`/`404`/`409`/`422` |
| POST | `/api/v1/battle-pass/seasons/{code}/points?userId=1` | `{ "points": 50 }` (1..1000), demo |
| DELETE | `/api/v1/battle-pass/seasons/{code}/progress?userId=1` | Reinicia a 100 pts + limpia cajas, demo |
| GET | `/api/v1/battle-pass/seasons/{code}/boxes/config` | Pool navideño + `boxesPerPage` (§3.x) |
| GET | `/api/v1/battle-pass/seasons/{code}/boxes?userId=1` | `boxesEarned`/`boxesOpened`/`history` |
| POST | `/api/v1/battle-pass/seasons/{code}/boxes/open?userId=1` | Sin cuerpo. Sortea del pool. `409` si no quedan |
| POST | `/api/v1/battle-pass/seasons/{code}/boxes/gift?userId=1` | `{ "historyId", "toUserId" }`. `409` si no es repetida |
| PUT | `/api/v1/admin/battle-pass/boxes/config` | `{ "boxesPerPage": 0..10 }`, admin |
| POST | `/api/v1/admin/battle-pass/boxes/pool` | Alta de prenda del pool, admin |
| PUT | `/api/v1/battle-pass/boxes/pool/{itemId}` | Edicion de prenda, admin |
| DELETE | `/api/v1/battle-pass/boxes/pool/{itemId}` | Baja. `409` si es la ultima, admin |

**Temporada (respuesta resumida):**

```json
{
  "id": "temporada-01",
  "name": "Temporada 1 · Ascenso Toonix",
  "subtitle": "...",
  "startDate": "2026-11-01T00:00:00",
  "endDate": "2026-12-31T23:59:59",
  "pages": [
    { "id": 1, "pageNumber": 1, "title": "Desembarco", "subtitle": "...",
      "pointsToUnlockNext": 60,
      "rewards": [
        { "id": "p1-s0", "type": "cosmetic", "rarity": "common",
          "name": "Pantalón Táctico", "cost": 5, "quantity": null, "kind": "Ropa inferior",
          "imageUrl": "/uploads/ropa_inferior/pantalon_tactico.png" }
      ] }
  ]
}
```

`id` de recompensa (`p1-s0`) es el codigo publico que se pasa a `unlock`.

`imageUrl` (opcional) es la vista previa PNG que muestra el pase; `null` = icono
generico. Lo fija el admin; requiere columna `image_url` en la tabla de recompensas.

**Progreso:**

```json
{
  "userId": 1,
  "seasonId": "temporada-01",
  "points": 100,
  "ownedRewardIds": [],
  "unlockedPageNumbers": [1],
  "spentByPage": { "1": 0, "2": 0, "3": 0, "4": 0 }
}
```

Notas clave:

- La primera llamada de progreso **no crea registros**: devuelve el saldo inicial de **100 puntos**.
- `unlockedPageNumbers` **se calcula** a partir de `spentByPage`, no se almacena.
- `unlock`: `404` codigo desconocido · `409` ya desbloqueada · `422` pagina bloqueada o saldo insuficiente.
- Tras un `unlock` de cosmético, el asset debe quedar en `user_inventory` para poder equiparlo en el editor.

**Flujo tipico:**

1. `GET /seasons/current` → temporada
2. `GET /seasons/temporada-01/progress?userId=1` → saldo y paginas
3. `POST /rewards/p1-s0/unlock?userId=1` → descuenta
4. Repetir hasta gastar 60 en la pagina 1 → se abre la 2

**Mystery box navideña (cajas):**

- 2 cajitas (`boxesPerPage`) por cada **pagina completada**; completada = gastados
  los `pointsToUnlockNext` pts (la ultima pagina: todas sus recompensas poseidas).
- `boxesEarned` **se deriva** del progreso (no se almacena); restantes = `earned - opened`.
- Al abrir: sorteo **ponderado** — `weight` del item = su % de aparicion (pool de
  ejemplo en `battlePassMock.ts`, suma 100; el backend lo sustituye por el real).
- Item ya poseido → `duplicate: true` → se puede **regalar** (`boxes/gift`); una vez
  regalado `giftedTo` deja de ser `null` y no se puede regalar otra vez.
- El sorteo es **proporcional**: `weight / suma(total)`. No hace falta que sumen 100,
  pero si suman 100 el peso es el % directo (pool de ejemplo: suma 100).
- El admin del pase gestiona `boxesPerPage` y el pool (CRUD, ver rutas admin de arriba);
  en mock lo muta `mysteryBoxStore` (`battlePassMock.ts`).
- `DELETE .../progress` debe limpiar tambien el historico de cajas.
- Contrato completo: `docs/API.md` §7.7–§7.11.

## 4. Estado del backend en local

Los endpoints del pase **aun no estan en `main`** (2026-12-08): `backend/src` no
contiene `BattlePass*` y `GET /seasons/current` devuelve `404`. Mientras tanto el
frontend usa `battlePassStore` (mock) con la misma forma que este contrato.

⚠️ El `docs/API.md` menciona `V5__create_battle_pass.sql`, pero en `main` la **V5 ya
esta ocupada** (`V5__add_mango_and_local_cosmetics.sql`; ademas existen V6 y V7).
La migracion del pase debe entrar como **V8** — ver issue #2.

⚠️ Tampoco existen endpoints **admin** de CRUD de temporada/paginas/recompensas
(ver issue #5): el panel `AdminBattlePassManager` sigue en mock.

## 5. Al conectar el frontend

1. Crear `frontend/src/services/battlePassApi.ts` con las rutas de §3.
2. Mantener `frontend/src/types/battlePass.ts` como contrato — ajustar tipos si difieren, **no tocar la UI**.
3. Seguir el patron de `adminCatalogApi.ts`: `try { fetch } catch { fallback mock }`.
4. Tras cada `unlock`, refrescar el progreso.
5. Verificar: `npm run build` (tsc) y `mvn test` en verde.
