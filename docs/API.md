# API REST · Avatar Studio 2D

Documentación funcional y de referencia de todos los endpoints disponibles en el backend.

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Contrato OpenAPI (JSON):** `http://localhost:8080/v3/api-docs`
- **Base URL local:** `http://localhost:8080`
- **Desde el frontend (Vite):** se usan rutas relativas `/api/...`; Vite las redirige al puerto `8080`.

---

## 1. Convenciones generales

### 1.1 Versionado y rutas

El prefijo preferido es `/api/v1`. Algunos endpoints conservan un alias antiguo sin versión (`/api/catalog`, `/api/outfits`) para no romper clients ya desplegados. Ambas formas son equivalentes y se indican en cada apartado.

### 1.2 Autenticación y autorización

Los controladores bajo `/api/v1/admin/**` están anotados con `@PreAuthorize("hasRole('ADMIN')")`. **Estado actual del repositorio:** la aplicación excluye `SecurityAutoConfiguration` en `AvatarPlatformApplication`, por lo que esa restricción todavía no se aplica en tiempo de ejecución. La documentación la marca como `Admin` para que, al activar la autenticación, el contrato no cambie.

El parámetro `userId` de las rutas públicas identifica al jugador. Mientras no exista un sistema de login, el frontend usa el usuario demo `1`. **No es un mecanismo de seguridad**: en producción debe sustituirse por el usuario autenticado.

### 1.3 Formato de respuesta

Éxito: se devuelve el DTO correspondiente (objeto, lista o página de Spring Data).

Error de negocio / validación de servicio:

```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Conflicto de Fallback: No se puede desactivar el activo ID 1 ...",
  "timestamp": "2026-11-19T12:00:00"
}
```

Error de Bean Validation (`@NotNull`, `@NotBlank`, etc.):

```json
{
  "status": 400,
  "error": "Validation Error",
  "errors": { "zIndex": "El valor Z-Index es obligatorio" },
  "timestamp": "2026-11-19T12:00:00"
}
```

### 1.4 Códigos de estado

| Código | Significado en esta API |
|--------|-------------------------|
| `200` | Consulta o actualización correcta. |
| `201` | Recurso creado (activo, regla, inventario, outfit, copia de outfit). |
| `204` | Eliminación correcta, sin cuerpo de respuesta. |
| `400` | Parámetros o cuerpo inválidos, formato de imagen incorrecto. |
| `403` | Acceso denegado cuando se active la seguridad de administrador. |
| `404` | Entidad no encontrada (activo, categoría, regla, outfit, temporada...). |
| `409` | Conflicto de integridad: fallback protegido, regla duplicada, recompensa ya obtenida. |
| `422` | Petición bien formada pero inválida para las reglas de negocio (manifiesto de outfit, compatibility, saldo de puntos). |

### 1.5 Paginación

Los endpoints que devuelven `Page` aceptan `page` (0-based), `size` y `sort` (`sort=name,asc`). Respuesta:

```json
{
  "content": [ /* objetos */ ],
  "pageable": { "pageNumber": 0, "pageSize": 20 },
  "totalElements": 10,
  "totalPages": 1,
  "number": 0,
  "size": 20
}
```

---

## 2. Mapa de endpoints

| Método | Ruta | Acceso | Propósito |
|--------|------|--------|-----------|
| GET | `/api/catalog/assets` (`/api/v1/catalog/assets`) | Público | Explorar activos ACTIVE con filtros e inventario. |
| GET | `/api/catalog/categories` (`/api/v1/catalog/categories`) | Público | 7 categorías maestras para las pestañas del editor. |
| GET | `/api/v1/compatibility/rules` | Público | Reglas activas para el editor. |
| POST | `/api/v1/compatibility/check` | Público | Validar compatibilidad de una selección de activos. |
| GET | `/api/v1/compatibility/conflicts-for/{assetId}` | Público | Reglas que afectan a un activo. |
| GET | `/api/v1/users/{userId}/inventory` | Público | Guardarropa del usuario. |
| POST | `/api/v1/users/{userId}/inventory` | Público | Desbloquear cosmético. |
| DELETE | `/api/v1/users/{userId}/inventory/{assetId}` | Público | Retirar cosmético. |
| POST | `/api/v1/outfits` (`/api/outfits`) | Público | Guardar outfit con validación integral. |
| POST | `/api/v1/outfits/validate` | Público | Pre-validar sin persistir. |
| GET | `/api/v1/outfits` | Público | Listar guardarropa de outfits. |
| GET | `/api/v1/outfits/{id}` | Público | Detalle de un outfit propio. |
| PUT | `/api/v1/outfits/{id}` | Público | Actualizar un outfit propio. |
| DELETE | `/api/v1/outfits/{id}` | Público | Eliminar un outfit propio. |
| POST | `/api/v1/outfits/{id}/duplicate` | Público | Clonar un outfit propio. |
| GET | `/api/v1/battle-pass/seasons/current` | Público | Temporada vigente con páginas y recompensas. |
| GET | `/api/v1/battle-pass/seasons/{code}` | Público | Temporada por código. |
| GET | `/api/v1/battle-pass/seasons/{code}/progress` | Público | Progreso del jugador. |
| DELETE | `/api/v1/battle-pass/seasons/{code}/progress` | Público | Reiniciar progreso (demo). |
| POST | `/api/v1/battle-pass/rewards/{code}/unlock` | Público | Desbloquear recompensa. |
| POST | `/api/v1/battle-pass/seasons/{code}/points` | Público | Añadir puntos (demo). |
| GET | `/api/v1/battle-pass/seasons/{code}/boxes/config` | Público | Pool y nº de cajas por página (§7.8). |
| GET | `/api/v1/battle-pass/seasons/{code}/boxes` | Público | Cajas ganadas/abiertas + histórico (§7.9). |
| POST | `/api/v1/battle-pass/seasons/{code}/boxes/open` | Público | Abrir caja: sortea del pool (§7.10). |
| POST | `/api/v1/battle-pass/seasons/{code}/boxes/gift` | Público | Regalar una repetida (§7.11). |
| POST | `/api/v1/admin/assets` | Admin | Alta de activo (multipart). |
| GET | `/api/v1/admin/assets` | Admin | Buscar activos paginado. |
| GET | `/api/v1/admin/assets/{id}` | Admin | Detalle de activo. |
| PUT | `/api/v1/admin/assets/{id}` | Admin | Editar activo (multipart). |
| PATCH | `/api/v1/admin/assets/{id}/status` | Admin | Activar/desactivar (baja lógica). |
| DELETE | `/api/v1/admin/assets/{id}` | Admin | Borrado físico. |
| GET | `/api/v1/admin/categories` | Admin | Categorías con fallback. |
| GET | `/api/v1/admin/categories/{id}` | Admin | Detalle de categoría. |
| PUT | `/api/v1/admin/categories/{id}/default-asset` | Admin | Cambiar pieza predeterminada. |
| POST | `/api/v1/admin/incompatibility-rules` | Admin | Crear regla. |
| GET | `/api/v1/admin/incompatibility-rules` | Admin | Listar reglas. |
| GET | `/api/v1/admin/incompatibility-rules/page` | Admin | Listar reglas paginado. |
| DELETE | `/api/v1/admin/incompatibility-rules/{id}` | Admin | Eliminar regla. |
| POST | `/api/v1/admin/incompatibility-rules/check` | Admin | Validar compatibilidad (legado). |
| GET | `/api/v1/admin/incompatibility-rules/conflicts-for/{assetId}` | Admin | Conflictos de un activo (legado). |
| GET | `/uploads/{archivo}` | Público | Sprites/miniaturas guardados localmente. |

---

## 3. Catálogo público

### 3.1 `GET /api/catalog/assets`

Explora el catálogo que ve el editor. Solo aparecen activos con `status=ACTIVE`.

**Parámetros de consulta**

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `categoryId` | Long | No | Filtra por ID de categoría. Si se indica, tiene prioridad sobre `categoryCode`. |
| `categoryCode` | String | No | Filtra por código (`cuerpo_base`, `calzado`, `ropa_inferior`, `rostro`, `ropa_superior`, `accesorios`, `peinado`). |
| `query` | String | No | Búsqueda case-insensitive por nombre o etiquetas. |
| `userId` | Long | No | Usuario cuyo inventario se cruza con el catálogo. **Envíalo siempre** (el frontend usa `1`). |
| `availableOnly` | Boolean | No | Por defecto `true`: oculta las piezas `LOCKED`. Usa `false` para ver todo el catálogo. |

**Reglas de disponibilidad**

- `isDefault=true` → `acquisitionType=DEFAULT`, `isEquipable=true`. No requiere inventario.
- Activo en `user_inventory` → `acquisitionType=UNLOCKED`, `isEquipable=true`.
- Cualquier otro activo → `acquisitionType=LOCKED`, `isEquipable=false`.

**Ejemplo**

```bash
curl 'http://localhost:8080/api/catalog/assets?categoryCode=peinado&userId=1&query=gorra'
```

```json
[
  {
    "id": 8,
    "categoryId": 7,
    "categoryCode": "peinado",
    "categoryName": "Peinado / Cabeza",
    "name": "Gorra Toonix Urbana Negra",
    "spriteUrl": "https://cdn.plataforma.com/sprites/toonix_cap_urban_512.png",
    "thumbnailUrl": "https://cdn.plataforma.com/sprites/thumbs/toonix_cap_urban_128.png",
    "zIndex": 62,
    "tags": ["gorra", "urbano", "peinado"],
    "isDefault": false,
    "supportsTint": false,
    "isEquipable": true,
    "acquisitionType": "UNLOCKED"
  }
]
```

### 3.2 `GET /api/catalog/categories`

Devuelve las 7 categorías ordenadas por `zIndexDefault`, con los datos del fallback configurado (`defaultAssetId`, `defaultAssetName`, `defaultAssetSpriteUrl`) y `isRequired`. No acepta parámetros.

---

## 4. Compatibilidad (rutas públicas del editor)

Las mismas reglas del backoffice, pero sin exigir permisos de administrador. El editor debe usar estas rutas; las de `/admin` se conservan para el backoffice.

### 4.1 `GET /api/v1/compatibility/rules`

Devuelve `IncompatibilityRuleResponseDto[]`: `id`, datos completos de `assetA` y `assetB` (ID, nombre, categoría y sprite), `reason` y `createdAt`. El par se almacena siempre normalizado (ID menor en `assetA`), por lo que la regla es bidireccional.

### 4.2 `POST /api/v1/compatibility/check`

```json
{ "assetIds": [1, 8, 9] }
```

`assetIds` no puede estar vacío. Con 0 o 1 IDs no hay pares que comparar y se devuelve `compatible: true`.

```json
{
  "compatible": false,
  "conflicts": [
    {
      "ruleId": 3,
      "assetAId": 8,
      "assetAName": "Gorra Toonix Urbana Negra",
      "assetBId": 9,
      "assetBName": "Sudadera Hoodie Cyan",
      "message": "Conflicto visual [CA-03]: 'Gorra...' es incompatible con 'Sudadera...'. Motivo: Colisión visual"
    }
  ]
}
```

### 4.3 `GET /api/v1/compatibility/conflicts-for/{assetId}`

Lista todas las reglas en las que participa el activo, como pieza A o B.

---

## 5. Inventario del usuario

### 5.1 `GET /api/v1/users/{userId}/inventory`

Guardarropa del usuario. Devuelve `[]` si no tiene piezas desbloqueadas. Los activos `isDefault` no aparecen aquí porque son gratuitos por definición.

### 5.2 `POST /api/v1/users/{userId}/inventory`

```json
{ "assetId": 8 }
```

- `201`: devuelve el `InventoryItemResponseDto` con `unlockedAt`.
- `404`: el activo no existe.
- `409`: el usuario ya posee el activo (restricción `uk_user_asset`).

Tras esta llamada, `GET /api/catalog/assets?userId=...&availableOnly=true` empieza a devolver esa pieza como `UNLOCKED`.

### 5.3 `DELETE /api/v1/users/{userId}/inventory/{assetId}`

Quita la pertenencia, no el activo del catálogo. Devuelve `204`. Si el activo no estaba en el inventario, devuelve `404`.

---

## 6. Outfits

Un *outfit* es un manifiesto JSON con nombre, color de piel y un mapa `slots` de siete ranuras posibles. Cada clave debe ser exactamente una de:

`cuerpo_base`, `calzado`, `ropa_inferior`, `rostro`, `ropa_superior`, `accesorios`, `peinado`.

`cuerpo_base` es obligatoria. El resto puede omitirse o dejarse sin pieza.

```json
{
  "name": "mi_avatar",
  "skinColor": "#FFFFFF",
  "slots": {
    "cuerpo_base": { "assetId": 1 },
    "peinado": { "assetId": 8, "zIndex": 62 }
  }
}
```

### 6.1 `POST /api/v1/outfits?userId=1`

Valida y guarda. Devuelve `201` con `id`, `userId`, `name`, `skinColor`, `manifest` y timestamps.

**Validaciones en orden**

1. `slots` presente y con códigos oficiales → `400`.
2. `cuerpo_base` presente → `422`.
3. Cada activo existe, está `ACTIVE` y su `category.code` coincide con la clave del slot → `422`.
4. El activo es `isDefault` o está en el inventario del usuario → `422`.
5. No hay reglas de incompatibilidad entre los activos equipados → `422`.

### 6.2 `POST /api/v1/outfits/validate?userId=1`

Igual que el anterior pero **no guarda** y siempre responde `200`:

```json
{ "valid": false, "errors": ["Violación de inventario [CA-HU09.3]: ..."], "warnings": [] }
```

### 6.3 Consultas, actualización y borrado

| Método | Ruta | Resultado |
|--------|------|-----------|
| GET | `/api/v1/outfits?userId=1` | Lista ordenada por `createdAt` descendente. |
| GET | `/api/v1/outfits/{id}?userId=1` | Outfit si pertenece al usuario; si no, `404`. |
| PUT | `/api/v1/outfits/{id}?userId=1` | Actualiza nombre/color/slots y vuelve a validar. `200`. |
| DELETE | `/api/v1/outfits/{id}?userId=1` | Borra el outfit. `204`. |
| POST | `/api/v1/outfits/{id}/duplicate?userId=1` | Crea "Copia de ..." y la valida con las reglas vigentes. `201`. |

`userId` por defecto es `1` en todas las rutas de outfits.

---

## 7. Pase de batalla

Modelo Warbond: el jugador elige libremente qué recompensas compra con sus puntos. Para abrir la página *n+1* debe gastar `pointsToUnlockNext` puntos en la página *n*. La temporada semilla `temporada-01` tiene 4 páginas de 12 recompensas, vigente del `2026-11-01` al `2026-12-31`.

### 7.1 `GET /api/v1/battle-pass/seasons/current`

Devuelve la temporada vigente. Si ninguna está vigente por fechas, se devuelve la más reciente. Respuesta resumida:

```json
{
  "id": "temporada-01",
  "name": "Temporada 1 · Ascenso Toonix",
  "subtitle": "Gasta tus puntos en los cosméticos que quieras",
  "startDate": "2026-11-01T00:00:00",
  "endDate": "2026-12-31T23:59:59",
  "pages": [
    {
      "id": 1,
      "pageNumber": 1,
      "title": "Desembarco",
      "subtitle": "Primeros recursos de la temporada",
      "pointsToUnlockNext": 60,
      "rewards": [
        { "id": "p1-s0", "type": "cosmetic", "rarity": "common", "name": "Pantalón Táctico", "cost": 5, "quantity": null, "kind": "Ropa inferior", "imageUrl": "/uploads/ropa_inferior/pantalon_tactico.png" }
      ]
    }
  ]
}
```

`id` de recompensa (`p1-s0`) es el código público que se usa para desbloquearla.

**Campo `imageUrl` (vista previa del objeto, opcional):**

- URL o ruta relativa del PNG que se muestra en la cuadrícula del pase en lugar del icono genérico.
- Puede ser `null` o ausente → la UI cae al icono de tipo (camisa / moneda).
- El valor lo fija el administrador desde el panel del pase; si el backend aún no lo persiste, puede resolverse apuntando al `thumbnailUrl`/`spriteUrl` del catálogo (`GET /api/catalog/assets`).
- Requiere columna nueva en `battle_pass_rewards` (p. ej. `image_url VARCHAR(255)`) — ver issue #5 (CRUD admin del pase).

### 7.2 `GET /api/v1/battle-pass/seasons/{code}`

Igual que la anterior pero para una temporada concreta (`temporada-01`). `404` si el código no existe.

### 7.3 `GET /api/v1/battle-pass/seasons/{code}/progress?userId=1`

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

La primera llamada no crea registros: devuelve el saldo inicial de 100 puntos. Las páginas desbloqueadas se calculan a partir de los puntos gastados, no se almacenan.

### 7.4 `POST /api/v1/battle-pass/rewards/{code}/unlock?userId=1`

Ejemplo: desbloquear `p1-s0`. No necesita cuerpo.

- `200`: descuenta 5 puntos, marca la recompensa como obtenida y devuelve el progreso actualizado.
- `404`: código de recompensa desconocido.
- `409`: la recompensa ya estaba desbloqueada.
- `422`: la página está bloqueada o el saldo es insuficiente.

### 7.5 `POST /api/v1/battle-pass/seasons/{code}/points?userId=1`

Acción de demostración "ganar puntos":

```json
{ "points": 50 }
```

`points` debe estar entre 1 y 1000. Devuelve el progreso actualizado.

### 7.6 `DELETE /api/v1/battle-pass/seasons/{code}/progress?userId=1`

Reinicia la demo: borra recompensas obtenidas y saldo acumulado, y devuelve el progreso inicial (100 puntos). También debe limpiar el histórico de cajas del usuario en esa temporada.

### 7.7 Mystery box navideña (cajas por página completada)

**Reglas de negocio:**

- Cada página **completada** otorga `boxesPerPage` cajitas (2 de momento, configurable).
- **Página completada** = gastados los `pointsToUnlockNext` puntos (páginas 1..n-1); la **última página** (`pointsToUnlockNext = 0`) se considera completada cuando todas sus recompensas están poseídas.
- Las cajas se **consumen al abrirlas**; el saldo total por temporada es `2 × nº de páginas` como máximo.
- Al abrir se sortea un ítem del **pool ponderado**: el `weight` de cada ítem es directamente su % de aparición (la suma del pool de ejemplo = 100).
- Si el ítem sorteado ya estaba poseído → **repetida**, disponible para **regalar** a otro usuario (`giftedTo`).

**Esquema del pool (mock de ejemplo — el backend lo sustituirá por el real):**

```json
{ "id": "nav-gorro-noel", "name": "Gorro de Papá Noel", "kind": "Accesorio",
  "rarity": "common", "weight": 22, "imageUrl": null }
```

### 7.8 `GET /api/v1/battle-pass/seasons/{code}/boxes/config`

Configuración de las cajas (sin `userId`: es global de la temporada).

```json
{
  "seasonId": "temporada-01",
  "boxesPerPage": 2,
  "pool": [ { "id": "nav-gorro-noel", "name": "Gorro de Papá Noel", "kind": "Accesorio",
             "rarity": "common", "weight": 22, "imageUrl": null } ]
}
```

**Administración del pool** (los endpoints admin se engloban en el CRUD admin del pase, issue #5):

| Método | Ruta | Descripción |
|--------|------|-------------|
| PUT | `/api/v1/admin/battle-pass/boxes/config` | `{ "boxesPerPage": 2 }` (0..10). |
| POST | `/api/v1/admin/battle-pass/boxes/pool` | Alta de prenda: `{ "name", "kind", "rarity", "weight", "imageUrl" }`. `weight` 1..100. |
| PUT | `/api/v1/battle-pass/boxes/pool/{itemId}` | Edición parcial del mismo esquema. |
| DELETE | `/api/v1/battle-pass/boxes/pool/{itemId}` | Baja. `409` si es la última prenda del pool. |

Notas de negocio:

- El **sorteo es proporcional**: `weight / suma(total weights)` — no hace falta que sumen 100,
  pero si suman 100 el peso es directamente el % (así está pensado el pool de ejemplo).
- El frontend admin muestra la suma y avisa si ≠ 100.
- El admin local (mock) muta `mysteryBoxStore`; al conectar el backend se sustituye por estas rutas
  con el patrón API-first + fallback ya usado en `battlePassApi.ts`.

### 7.9 `GET /api/v1/battle-pass/seasons/{code}/boxes?userId=1`

```json
{
  "seasonId": "temporada-01",
  "boxesEarned": 4,
  "boxesOpened": 1,
  "history": [
    { "id": "box-1", "itemId": "nav-bufanda", "itemName": "Bufanda Festiva",
      "rarity": "common", "duplicate": false, "giftedTo": null,
      "openedAt": "2026-12-16T18:22:10" }
  ]
}
```

- `boxesEarned` se **deriva** del progreso (2 × páginas completadas), no se almacena.
- Restantes = `boxesEarned − boxesOpened`.
- `history` ordenado del más reciente al más antiguo.

### 7.10 `POST /api/v1/battle-pass/seasons/{code}/boxes/open?userId=1`

Sin cuerpo. Consume 1 caja y sortea del pool. **409** si no quedan cajas.

```json
{
  "state": { "seasonId": "temporada-01", "boxesEarned": 4, "boxesOpened": 2, "history": ["…"] },
  "drawn": { "id": "box-2", "itemId": "nav-estrella", "itemName": "Estrella de Belén",
             "rarity": "legendary", "duplicate": true, "giftedTo": null,
             "openedAt": "2026-12-16T18:25:00" }
}
```

### 7.11 `POST /api/v1/battle-pass/seasons/{code}/boxes/gift?userId=1`

Regala una repetida del histórico. **409** si el ítem no existe, no es repetida o ya fue regalado.

```json
{ "historyId": "box-2", "toUserId": 3 }
```

Devuelve el `MysteryBoxState` actualizado.

---

## 8. Administración del catálogo

### 8.1 Gestión de activos

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/v1/admin/assets` | Alta con `multipart/form-data`. |
| GET | `/api/v1/admin/assets` | Búsqueda paginada (`categoryId`, `status`, `query`, `page`, `size`, `sort`). |
| GET | `/api/v1/admin/assets/{id}` | Detalle del activo. |
| PUT | `/api/v1/admin/assets/{id}` | Edición con `multipart/form-data`; el archivo es opcional. |
| PATCH | `/api/v1/admin/assets/{id}/status` | Cambio de estado. |
| DELETE | `/api/v1/admin/assets/{id}` | Borrado físico. |

**Campos multipart del alta y la edición**

| Campo | Tipo | Obligatorio | Detalle |
|-------|------|-------------|---------|
| `file` | archivo | Sí en alta, no en edición | PNG/WebP, **exactamente 512×512 px**, con canal alfa y ≤ 500 KB. Se genera una miniatura 128×128. |
| `categoryId` | Long | Sí | Debe existir. |
| `name` | String | Sí | Máximo 150 caracteres. |
| `zIndex` | Integer | Sí | ≥ 0; si se omite en alta se usa el de la categoría. |
| `tags` | String repetido | No | Cada valor se envía como un campo `tags` independiente. |
| `isDefault` | Boolean | No | Marca el activo como fallback de su categoría. |
| `supportsTint` | Boolean | No | Permite teñir la pieza. |
| `obtainable` | Boolean | No | Por defecto `true`. |

```bash
curl -X POST http://localhost:8080/api/v1/admin/assets \
  -F 'file=@sprite.png' \
  -F 'categoryId=7' \
  -F 'name=Gorra Negra' \
  -F 'zIndex=62' \
  -F 'tags=gorra' -F 'tags=negra' \
  -F 'isDefault=false' -F 'supportsTint=false' -F 'obtainable=true'
```

**Cambio de estado**

```json
{ "status": "INACTIVE" }
```

No se puede desactivar el fallback de una categoría: devuelve `409`. Hay que asignar primero otro default con `PUT /api/v1/admin/categories/{id}/default-asset`.

**Borrado físico**

- `409` si el activo pertenece a una categoría obligatoria (`cuerpo_base`, `rostro`).
- Si era el fallback de una categoría opcional, se limpia la referencia y el frontend podrá mostrar "Ninguno".
- Las reglas de incompatibilidad asociadas se eliminan en cascada.

### 8.2 Categorías

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/v1/admin/categories` | Las 7 categorías con su fallback actual. |
| GET | `/api/v1/admin/categories/{id}` | Detalle de una categoría. |
| PUT | `/api/v1/admin/categories/{id}/default-asset` | Cambiar el fallback. |

Cuerpo del cambio de fallback:

```json
{ "defaultAssetId": 8 }
```

El activo debe existir, pertenecer a esa categoría y estar `ACTIVE`. La pieza anterior se desmarca automáticamente.

### 8.3 Reglas de incompatibilidad

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/v1/admin/incompatibility-rules` | Crear regla. |
| GET | `/api/v1/admin/incompatibility-rules` | Todas las reglas. |
| GET | `/api/v1/admin/incompatibility-rules/page` | Paginado. |
| DELETE | `/api/v1/admin/incompatibility-rules/{id}` | Eliminar regla. |
| POST | `/api/v1/admin/incompatibility-rules/check` | Validar compatibilidad (usa mejor la ruta pública). |
| GET | `/api/v1/admin/incompatibility-rules/conflicts-for/{assetId}` | Conflictos de un activo (usa mejor la ruta pública). |

```json
{ "assetAId": 8, "assetBId": 9, "reason": "Colisión visual entre gorra y capucha" }
```

- El par se normaliza: el menor ID siempre se guarda como `assetA`, por lo que enviar `(8,9)` o `(9,8)` crea la misma regla.
- `400` si ambos IDs son iguales; `409` si el par ya existe; `404` si algún activo no existe.
- Al eliminar una regla, la compatibilidad se restaura de inmediato en el editor y en el guardado de outfits.

---

## 9. Flujos completos recomendados

### 9.1 Alta y publicación de una pieza

1. `POST /api/v1/admin/assets` con sprite 512×512 → `201`.
2. Si debe ser gratuita por defecto: `PUT /api/v1/admin/categories/{categoryId}/default-asset`.
3. Si debe estar disponible solo para ciertos usuarios: `POST /api/v1/users/{userId}/inventory`.
4. `GET /api/catalog/assets?userId={userId}` → la pieza aparece como `DEFAULT` o `UNLOCKED`.

### 9.2 Cambiar el fallback de una categoría

1. `GET /api/v1/admin/assets?categoryId=7&status=ACTIVE` → elegir nuevo ID.
2. `PUT /api/v1/admin/categories/7/default-asset` con `{ "defaultAssetId": 8 }`.
3. Ahora `PATCH /api/v1/admin/assets/1/status` con `INACTIVE` ya es posible.

### 9.3 Equipar y guardar un avatar

1. `GET /api/catalog/categories` → pestañas.
2. `GET /api/catalog/assets?userId=1&availableOnly=true` → piezas equipables.
3. `GET /api/v1/compatibility/rules` → deshabilitar combinaciones inválidas en la UI.
4. `POST /api/v1/compatibility/check` → validación instantánea al seleccionar piezas.
5. `POST /api/v1/outfits/validate?userId=1` → pre-validación del manifiesto completo.
6. `POST /api/v1/outfits?userId=1` → persistencia definitiva.

### 9.4 Desbloquear una recompensa del pase

1. `GET /api/v1/battle-pass/seasons/current` → temporada y recompensas.
2. `GET /api/v1/battle-pass/seasons/temporada-01/progress?userId=1` → saldo y páginas abiertas.
3. `POST /api/v1/battle-pass/rewards/p1-s0/unlock?userId=1` → descuenta puntos.
4. Repetir hasta gastar 60 puntos en la página 1; entonces `unlockedPageNumbers` incluirá la página 2.

---

## 10. Migraciones relacionadas

| Migración | Contenido |
|-----------|-----------|
| `V1__create_categories_and_assets.sql` | Categorías, activos, 7 fallbacks iniciales. |
| `V2__create_incompatibility_rules.sql` | Reglas con par canónico y unicidad bidireccional. |
| `V3__catalog_search_indexes_and_inventory.sql` | Índices de búsqueda e inventario de usuario. |
| `V4__create_outfits_table.sql` | Manifiestos JSON de outfits. |
| `V5__create_battle_pass.sql` | Temporadas, páginas, recompensas y progreso del pase de batalla. |
