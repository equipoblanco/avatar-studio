# Mapeo de colores → tokens gamesUDONE (restyle de avatar-studio)

Referencia para restylear cualquier componente de este frontend. Fuente de verdad:
`frontend/src/styles/platform.css` (tokens `:root` + clases `.tactile-*`).

Ejemplos ya restyleados (copiar su patrón): `pages/BattlePassPage.tsx`,
`components/AdminBattlePassManager.tsx`, `App.tsx`.

## Reglas duras

1. **Cero hex en `className` de JSX.** Solo `var(--token)` vía utilidades arbitrarias.
2. **Nunca** `bg-[var(--x)]/50` — Tailwind no puede aplicar opacidad a `var()`.
   Si hace falta transparencia, usar un token derivado (`--*-soft`, `--panel-border-soft`…)
   o añadirlo a `:root` en `platform.css`.
3. **No tocar arte ni datos**: SVG `fill=`/`stroke=` de personajes, iconos, paletas de
   colores de piel/patrón, `mockDataStore.ts`, `WiiItemIcons.tsx`, `ToonixPreviewer.tsx`,
   `SkinColorPalette.tsx`, arrays `{ hex: '#...' }` de opciones de color.
4. `z-index` interno **< 100**. Sin `scrollIntoView()` (usar `container.scrollTo()`).
5. Sin `overflow: hidden` global, sin `<BrowserRouter>`, sin selectsores CSS sueltos
   (todo en `className`). No instalar librerías CSS.
6. **Bordes/esquinas asimétricas**: paneles/tarjetas `rounded-[20px_3px_20px_3px]`
   con `border-[3px]`; botones/chips `rounded-[14px_3px_14px_3px]`; badges pequeños
   `rounded-[10px_2px_10px_2px]`.
7. Botones: principal → clase `.tactile-btn-purple`; secundario → `.tactile-btn-dark`.
   Cierre de modales → `.icon-close-x-btn`. Envolver el módulo raíz en `.platform-skin`
   para que `h1..h4` usen Righteous y el resto Fredoka.

## Mapeo de colores (claro → token)

### Fondos
| Actual | Token |
|---|---|
| `bg-white` (superficie de panel/tarjeta) | `bg-[var(--panel-elevated)]` (tarjeta) o `bg-[var(--panel-base)]` (panel principal) |
| `bg-[#FAF9FD]`, `bg-[#FBFBFE]`, `bg-stone-50`, `bg-stone-100` | `bg-[var(--panel-inset-bg)]` |
| `bg-[#F7F6FB]`, `bg-[#F3EEFF]`, `bg-[#FAF5FF]`, `bg-[#EEE7FF]` (acentos lila) | `bg-[var(--panel-card-bg)]` |
| fondo raíz de página claro | `bg-[var(--bg-grad-mid)]` (o `--bg-grad-bot` si es el raíz de la app) |
| `bg-black/50` (scrim de modal) | `bg-[var(--overlay-scrim)]` |
| hover lila `hover:bg-[#E4DBFF]`, `hover:bg-[#EEE7FF]` | `hover:brightness-125` |

### Texto
| Actual | Token |
|---|---|
| `text-[#252137]`, `text-stone-800`, `text-stone-900` | `text-[var(--text-main)]` |
| `text-stone-500`, `text-stone-600`, `text-stone-700` | `text-[var(--text-soft)]` |
| `text-stone-400` | `text-[var(--text-dim)]` |
| `text-[#7446E8]`, `text-purple-*` (texto) | `text-[var(--primary-border)]` ← usar siempre `--primary-border` (claro) para texto sobre fondo oscuro; `--primary-mid` es oscuro |
| `text-[#8C6D1F]`, `text-[#975A16]` (dorados oscuros) | `text-[var(--accent-gold)]` |
| `text-[#137333]`, `text-emerald-*` | `text-[var(--accent-emerald)]` |
| `text-[#2B6CB0]`, `text-[#6B46C1]` (KPI) | `text-[var(--primary-border)]` / `text-[var(--accent-emerald)]` |
| `text-rose-*`, `text-red-*` | `text-[var(--accent-crimson)]` |
| `text-white` sobre morado | **dejar `text-white`** (así hace el propio PlatformStyles) |

### Bordes
| Actual | Token |
|---|---|
| `border-[#E5E3ED]`, `border-stone-200`, `border-stone-300`, `border-[#DEDCE7]`, `border-[#ECEAF3]` | `border-[var(--panel-border-soft)]` (o `--panel-border-faint` para divisores de 1px muy sutiles) |
| `border-2 border-[#252137]` (borde grueso oscuro de tarjeta) | `border-[3px] border-[var(--panel-border-outer)]` |
| `border-[#7446E8]`, `border-purple-*` | `border-[var(--primary-border)]` |
| `border-[#FDE68A]`, `border-amber-*` | `border-[var(--accent-gold)]` |
| `border-[#BEE3F8]`/`#B7E1C5`/`#E9D8FD` (KPI) | `border-[var(--panel-border-soft)]` |
| `border-t` / `divide-*` | `border-[var(--panel-border-faint)]` |

### Botones
| Actual | Token/clase |
|---|---|
| `bg-[#7446E8] hover:bg-[#6335D7] text-white …` | `tactile-btn-purple px-4 py-2 text-xs` (la clase ya trae hover/active/borde) |
| botón blanco/secundario `bg-white border …` | `tactile-btn-dark …` |
| `bg-[#EEE7FF] text-[#7446E8]` (botón lila suave) | `tactile-btn-dark …` con `text-[var(--primary-border)]` |
| chips/tabs seleccionados lila | `bg-[var(--primary-mid)] text-white border-[var(--primary-border)]` |

### Sombras / radios
| Actual | Token |
|---|---|
| `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-2xs` | `shadow-[var(--bevel-btn-secondary)]` (botones) o `shadow-[var(--bevel-inset)]` (campos) |
| `shadow-2xl`, `shadow-lg` (modales/paneles) | `shadow-[var(--surface-panel-shadow)]` |
| `shadow-[#7446E8]/30`, `shadow-purple-500/25` | `shadow-[var(--bevel-btn-primary)]` |
| `rounded-xl` | `rounded-[14px_3px_14px_3px]` (botón/chip) o `rounded-[10px_2px_10px_2px]` (input/badge) |
| `rounded-2xl`, `rounded-3xl` | `rounded-[20px_3px_20px_3px]` |

### Inputs / selects / búsqueda
`bg-[var(--panel-inset-bg)] border-[3px] border-[var(--panel-border-soft)]
rounded-[10px_2px_10px_2px] px-3 py-2 text-xs text-[var(--text-main)]
outline-none focus:border-[var(--primary-border)]`

Foco `focus:border-[#7446E8]` → `focus:border-[var(--primary-border)]`.
Placeholders: `placeholder:text-[var(--text-dim)]`.
Desactivados: `disabled:opacity-60 disabled:text-[var(--text-dim)]`.

### Spinners
`border-[#7446E8] border-t-transparent` → `border-[var(--primary-top)] border-t-transparent`.

### Tintes por categoría (editor)
`cardBg`/`pillBg` de `MANGO_BODY_OPTIONS` conservan la distinción:
- lila → card `bg-[var(--primary-soft)]`, pill `bg-[var(--primary-mid)]` (texto blanco)
- verde → card `bg-[var(--accent-emerald-soft)]`, pill `bg-[var(--accent-emerald)]` (texto `var(--bg-grad-bot)`)
- ámbar → card `bg-[var(--accent-gold-soft)]`, pill `bg-[var(--accent-gold)]` (texto `var(--bg-grad-bot)`)

Si falta un token derivado, añadirlo a `:root` en `platform.css` con el valor
correspondiente (definirlo ahí, nunca inline).

## Convención de módulo

```tsx
<div className="platform-skin …">   {/* tipografía + color heredado */}
  <div className="tactile-panel p-5">…</div>   {/* panel principal */}
  <button className="tactile-btn-purple px-4 py-2 text-xs">…</button>
</div>
```

Modales: el overlay `fixed inset-0 z-50` **no debe ser descendiente** de un elemento
con `backdrop-filter` (`.tactile-panel` lo tiene → crearía containing block y el modal
no cubriría la pantalla). Sacar el modal con un fragmento `<>…</>` si el módulo raíz
es un `.tactile-panel`.
