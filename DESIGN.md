# DESIGN.md — Sistema de Diseño (Taller Editorial / Swiss-Industrial)

Base visual única extraída de **`HomePage`**, aplicada de manera consistente al sitio público (`/es/*`, `/en/*`, `404`), login (`/admin/login`) y panel administrativo (`/admin/*`).

> **Principio rector:** El sitio público y el panel admin comparten la misma identidad tipográfica, cromática y de geometría plana. En el panel admin se prioriza la **lectura rápida de datos** y la **sobriedad**: sin animaciones de entrada, sin gradientes decorativos, sin halos ni `backdrop-blur`.

---

## 1. Paleta cromática (armonía complementaria dividida)

| Rol | Token CSS / Tailwind | Modo Claro (default) | Modo Oscuro (grafito mate) | Uso |
| :--- | :--- | :---: | :---: | :--- |
| Fondo principal | `--bg` / `bg-bg` | `#F2F0EA` | `#131518` | Canvas de página |
| Superficie | `--surface` / `bg-surface` | `#FAF9F5` | `#1A1D22` | Tarjetas, sidebar, footer, tablas |
| Superficie elevada | `--surface-elevated` / `bg-surface-elevated` | `#FFFFFF` | `#20242A` | Inputs, selects, modales |
| Superficie sutil | `--surface-subtle` / `bg-surface-subtle` | `#E8E5DC` | `#242830` | Chips neutrales, headers de tabla, encuadres |
| Borde | `--border` / `border-border` | `#D6D2C7` | `#2E333D` | Divisores y marcos `1px` |
| Borde fuerte | `--border-strong` / `border-border-strong` | `#B8B3A6` | `#454C59` | Controles, hover, botones secundarios |
| Tinta primaria | `--text-primary` / `text-ink` | `#16181C` | `#F0EDE6` | Titulares y lectura principal |
| Tinta secundaria | `--text-secondary` / `text-ink-secondary` | `#474B54` | `#BFBCB4` | Párrafos y descripciones |
| Tinta atenuada | `--text-muted` / `text-ink-muted` | `#5F6470` | `#9397A1` | Metadatos, placeholders, etiquetas |
| Primario (Ultramarino) | `--accent` / `bg-accent` | `#1C44B8` | `#5C85F2` | Acción principal, indicador activo, foco |
| Primario hover | `--accent-hover` / `bg-cta-hover` | `#153594` | `#7599F6` | Estado hover de acento |
| CTA relleno | `--cta-bg` / `--cta-hover` / `--cta-text` | `#1C44B8` / `#153594` / `#FAF9F5` | `#3860D4` / `#426BE0` / `#FAF9F5` | Botón primario (WCAG AA: `7.76:1` claro, `5.26:1` / `4.52:1` oscuro) |
| Primario texto | `--accent-text` / `text-accent-text` | `#1A3FA8` | `#88A9FF` | Enlaces y badges `accent` (WCAG AA) |
| Primario suave | `--accent-soft` / `bg-accent-soft` | `#E5EBF9` | `#1E2842` | Fondo de badges/filtros activos |
| Complemento (Ocre) | `--ochre` / `bg-ochre` | `#9A5B13` | `#D99B43` | Categorías Freelance/Laboral, estado obtenido |
| Ocre texto | `--ochre-text` / `text-ochre-text` | `#7D480B` | `#E6B66C` | Texto de badges/íconos ocre |
| Ocre suave | `--ochre-soft` / `bg-ochre-soft` | `#F4EADB` | `#2C2418` | Fondo de badge ocre |
| Ocre borde | `--ochre-border` / `border-ochre-border` | `#D9BEA0` | `#59462B` | Borde de badge ocre |
| Banda comprometida | `--band-bg` / `bg-band` | `#16181C` | `#1E2229` | Bloque de cierre en `HomePage` |
| Peligro | `--danger` / `--danger-soft` / `--danger-border` | `#B42318` / `#FBEDEB` / `#E6B8B3` | `#F07167` / `rgba(240,113,103,.12)` / `rgba(240,113,103,.36)` | Errores y acciones destructivas |
| Éxito | `--success` / `--success-soft` / `--success-border` | `#0E6F4F` / `#E6F4EF` / `#ADD6C6` | `#4DB890` / `rgba(77,184,144,.12)` / `rgba(77,184,144,.36)` | Confirmaciones y estado publicado/activo |

> **Regla:** Prohibido usar `cta-primary-glow`, `card-elevated`, `card-evidence-glow`, `page-atmosphere`, `--gold-glow`, gradientes decorativos de color o `backdrop-blur` en componentes nuevos o migrados.

---

## 2. Tipografía

| Rol | Familia | Uso permitido |
| :--- | :--- | :--- |
| Display (`--font-display` / `font-display`) | **Bricolage Grotesque** (`500, 600, 700`) | Marca, `h1`, `h2`, `h3`, títulos de modales y valores KPI |
| UI / Cuerpo (`--font-sans` / `font-sans`) | **Source Sans 3** (`400, 500, 600, 700`) | Párrafos, navegación, labels, botones, badges, tablas |
| Datos (`--font-mono` / `font-mono`) | **Fira Code** (`400, 500`) | **Solo** fechas, slugs, rutas, código y contadores (`tabular-nums`) |

- `h1, h2` llevan `text-wrap: balance`; `p` lleva `text-wrap: pretty`.
- `text-[11px]` o `text-xs` en etiquetas `uppercase` con `tracking-[0.06em]` y fuente **sans** (no mono).
- Medida de lectura para prosa: `max-w-[65ch]`.

---

## 3. Geometría, espaciado y elevación

- **Contenedores y controles:** `rounded-[4px]` (`--radius-editorial`).
- **Badges, chips internos y marcos de imagen:** `rounded-[3px]` (`--radius-chip`).
- **Segmentos de nivel:** `rounded-[1px]`.
- **Elevación plana:** solo bordes `1px solid var(--border)` y cambios de superficie (`--bg` → `--surface` → `--surface-elevated`). Sin sombras difusas ni halos de color.
- **Contenedor público:** `max-w-6xl px-5 sm:px-8 lg:px-10`.
- **Ritmo vertical:** `space-y-16 lg:space-y-24` entre grandes secciones de Home; `space-y-8` dentro de páginas interiores y formularios; `p-6 sm:p-8` en tarjetas principales; `p-4` en filas/cards compactas de admin.
- **Targets táctiles:** mínimo `min-h-9` (`36px`) en filtros/links de acción y `h-9 w-9` (`36×36px`) o `h-10 w-10` en móvil para botones de ícono.

---

## 4. Movimiento y accesibilidad

- **Curva estándar:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (`EASE_EDITORIAL`).
- **Sitio público:** `RouteTransition` (`160ms`), `Reveal` (`320ms`), hover solo en `@media (hover: hover) and (pointer: fine)`, feedback táctil `active:scale-[0.97]` (`150ms`).
- **Panel administrativo:** **sin** `Reveal` ni `StaggerContainer`; solo transiciones cortas de `150ms` en controles, cambio de estado y opacidad de modales/drawers.
- **`prefers-reduced-motion`:** respetado vía `<MotionConfig reducedMotion="user">` y `useReducedMotion()`.
- **Foco visible:** `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]` en enlaces/botones y `focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/30` en inputs/selects/textareas.
- **i18n:** cero textos fijos nuevos; todo label/estado/botón visible proviene de `src/i18n/locales/es.json` y `en.json`.

---

## 5. Catálogo de componentes compartidos (`Frontend/src/components/ui/`)

| Archivo | Exportaciones | Uso |
| :--- | :--- | :--- |
| `Button.jsx` | `Button`, `ButtonLink`, `getButtonClasses` | Variantes `primary`, `secondary`, `ghost`, `danger`, `dangerOutline`; tamaños `sm`, `md`, `lg`, `icon` |
| `Badge.jsx` | `Badge` | Variantes `neutral`, `accent`, `gold` (ocre suave), `goldSolid`, `outline`, `success`, `danger` |
| `Card.jsx` | `Card` | Contenedor base `rounded-[4px]` con padding `none \| sm \| md \| lg` y `interactive` |
| `FormControls.jsx` | `Input`, `Select`, `Textarea`, `FormField`, `inputBaseClass`, `selectBaseClass`, `textareaBaseClass` | Controles de formulario consistentes con foco visible, error y contador |
| `Alert.jsx` | `Alert` | Banners `error \| success \| info \| warning` con cierre accesible |
| `Modal.jsx` | `Modal` | Diálogo accesible con focus trap (`Tab`/`Shift+Tab`), `Escape`, restauración de foco y fondo plano sin blur |
| `FilterButton.jsx` | `FilterButton` | Botones de filtro con `aria-pressed`, `min-h-9` y `active:scale-[0.97]` |
| `DataTable.jsx` | `DataTable`, `DataList`, `DataRow`, `StatCard` | Tablas responsivas, listas divisorias y tarjetas KPI sobrias para el panel admin |
| `SectionHeading.jsx` | `SectionHeading` | Encabezado de sección sin `01 /` ni gradientes |
| `ProjectCard.jsx` | `ProjectCard` | Tarjeta estándar y `featured` horizontal |
| `StateViews.jsx` | `LoadingState`, `ErrorState`, `EmptyState`, `PageHeader` | Estados transversales unificados |
| `MotionPrimitives.jsx` | `RouteTransition`, `Reveal`, `StaggerContainer`, `StaggerItem`, `DURATION`, `EASE_EDITORIAL` | Movimiento editorial acotado |
| `Container.jsx` | `Container` | Wrapper de ancho máximo |
