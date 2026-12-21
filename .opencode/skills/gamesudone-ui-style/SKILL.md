---
name: gamesudone-ui-style
description: Guía de diseño y reglas técnicas para crear interfaces y módulos en gamesUDONE manteniendo coherencia visual y compatibilidad con la plataforma base.
---

# Skill: Diseño de Interfaces para gamesUDONE

Usa estas instrucciones cada vez que diseñes o programes un módulo, vista o componente para **gamesUDONE**.

## 1. Identidad Visual (Estética de la Plataforma)
* **Estilo:** Interfaz gaming táctil, con paneles oscuros translúcidos, bordes gruesos (`3px`), sombras con relieve inferior tipo botón físico y esquinas asimétricas características (`20px 3px 20px 3px` en paneles y `14px 3px 14px 3px` en botones).
* **Paleta:** Morado institucional oscuro como base. **Nunca hardcodees colores fijos** para fondos, bordes o botones principales; usa siempre las variables CSS globales para que tu módulo también se adapte automáticamente a los temas festivos.
* **Tipografía:**
  * Texto y controles: `var(--font-main)` (`Fredoka`)
  * Títulos (`h1`, `h2`, `h3`): `var(--font-display)` (`Righteous`)

## 2. Variables CSS Globales Disponibles
Consume estas variables directamente desde `PlatformStyles.css` (ya están cargadas en `:root`):

* **Superficies y bordes:**
  * `--panel-elevated`: fondo superior de paneles
  * `--panel-base`: fondo base de paneles
  * `--panel-inset-bg`: fondos hundidos (inputs, contenedores internos, barras)
  * `--panel-card-bg`: tarjetas secundarias o filas de lista
  * `--panel-border-outer`: color de borde principal (`3px solid var(--panel-border-outer)`)
  * `--border-thick`: `3px`
* **Colores de acción y acentos:**
  * `--primary-top`, `--primary-mid`, `--primary-bot`, `--primary-border`: degradado y borde principal
  * `--secondary-btn-top`, `--secondary-btn-bot`: degradado de botones secundarios
  * `--accent-gold`: destacados, XP, favoritos, etiquetas importantes
  * `--accent-crimson`: acciones destructivas o botones de cierre
  * `--accent-emerald`: confirmaciones o estados positivos
* **Texto:**
  * `--text-main`: texto principal
  * `--text-soft`: subtítulos y descripciones
  * `--text-dim`: metadatos y texto secundario
* **Relieves y animaciones:**
  * `--bevel-btn-primary`, `--bevel-btn-secondary`, `--bevel-inset`
  * `--ease-squish`: curva elástica para botones y popups (`cubic-bezier(0.34, 1.56, 0.64, 1)`)
  * `--ease-smooth-push`: curva suave para paneles laterales

## 3. Clases Utilitarias Listas para Usar
Reutiliza estas clases antes de crear estilos nuevos:
* **`.tactile-panel`**: contenedor principal con fondo degradado, borde grueso, sombra y esquinas asimétricas (`20px 3px 20px 3px`).
* **`.tactile-btn-purple`**: botón de acción principal con efecto hover/active elástico.
* **`.tactile-btn-dark`**: botón secundario; agrega `.active-state` para marcarlo como seleccionado.
* **`.icon-close-x-btn`**: botón cuadrado rojo para cerrar modales o paneles (`34x34px`).

## 4. Feedback de Audio (Opcional pero Recomendado)
Importa `soundManager` desde `../../data/audioConfig` para mantener consistencia sonora (respeta automáticamente el switch de SFX del usuario):
* `soundManager.playClick()` al pulsar botones o filtros.
* `soundManager.playHover()` al pasar el mouse por elementos interactivos clave.
* `soundManager.playOpen()` / `soundManager.playClose()` al abrir o cerrar paneles/modales.

## 5. Reglas Estrictas de Integración (No Romper la App)

2. **Cero CSS global:** Nunca escribas selectores sueltos (`html`, `body`, `button`, `input`, `:root`). Prefija todas tus clases con un nombre único de tu módulo (ej. `.foro-card`, `.kaik-panel`) o usa CSS Modules (`*.module.css`).
3. **Layout adaptable:** Tu contenedor raíz debe usar `width: 100%; height: 100%;` (o crecer naturalmente dentro de `<Outlet />`). No uses `100vw` ni alturas fijas que rompan el contenedor padre.
4. **Scroll seguro:** Prohibido usar `element.scrollIntoView()` dentro de paneles o cajones laterales (desplaza el viewport global). Usa `containerRef.current.scrollTop = containerRef.current.scrollHeight`.
5. **Tope de `z-index`:** Mantén tus `z-index` internos por debajo de `100` (la sidebar, el chat y los modales globales ocupan `1200`–`1700`).
6. **Sin `<BrowserRouter>` ni resets externos:** La app ya provee el router principal. No instales librerías CSS invasivas (como Bootstrap o MUI) que alteren estilos globales.
7. **Datos compartidos por `props`:** Recibe datos globales (como el usuario autenticado o URLs de API) por `props` para facilitar la conexión con el backend.

---

## Contexto en este repo (avatar-studio / Toonix)

> ⚠️ **Sección añadida localmente para revisión — no forma parte del skill original.**

Al integrar avatar-studio como módulo de gamesUDONE, ten en cuenta el estado actual:

- **No existe `PlatformStyles.css`** en este repo, ni las variables `--panel-*`/`--primary-*`, ni las clases `.tactile-panel` / `.tactile-btn-purple` / `.tactile-btn-dark` / `.icon-close-x-btn`, ni `soundManager`. Hay que portar los tokens desde la plataforma base **o** que se sirvan desde ahí.
- **Conflicto de paleta:** el pase de batalla y el admin usan hoy los colores fijos de avatar-studio (`#252137`, `#FAF9FD`, acento `#FACC15`, morado admin `#7446E8`) porque así se acordó al construirlos. La regla 1 de este skill prohíbe hardcodear y exige la paleta morada de gamesUDONE → **decisión pendiente**.
- **Cumplimiento actual (revisar antes de migrar):**
  - `z-index`: los modales usan `z-50` y los overlays `z-10` → **por debajo de 100** ✅
  - Scroll: se usa `container.scrollTo(...)`, no `scrollIntoView()` ✅
  - CSS global: no hay selectores sueltos; todo es Tailwind con utilidades ✅
  - Router: no se monta `<BrowserRouter>` en los módulos ✅
  - Datos por props: `AdminCatalogPage` ya recibe `onNavigateToEditor` / `onNavigateToBattlePass` ✅
