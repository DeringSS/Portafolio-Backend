# DESIGN.md — Sistema de Diseño (Retro Computing & Editorial · Piedra Salvia & Verde Bosque)

Base visual construida sobre **`design-taste-frontend` v2.6.0 (`Specimen`)** con acabado **Retro Computing & Editorial 80s–90s**, aplicada de forma consistente al sitio público (`/es/*`, `/en/*`, `404`), y con toque retro sobrio en login (`/admin/login`) y panel administrativo (`/admin/*`).

> **Principio rector:** Conserva intacta la paleta Piedra Salvia / Grafito / Verde Bosque / Ocre y las tipografías `Anybody` + `Figtree` + `Fira Code`. Añade marcos `2px`, sombras sólidas desplazadas sin difuminado, barras de ventana estilo workstation (`RetroWindowBar`), botones mecánicos con hundimiento táctil y micro-animaciones calibradas con respeto estricto a `prefers-reduced-motion`. El panel administrativo hereda la misma estructura nítida sin animaciones decorativas.

---

## 1. Paleta cromática (Piedra Salvia + Grafito Bosque + Verde Bosque)

| Rol | Token CSS / Tailwind | Modo Claro (default) | Modo Oscuro | Uso |
| :--- | :--- | :---: | :---: | :--- |
| Fondo principal | `--bg` / `bg-bg` | `#EEF2EE` | `#111513` | Canvas de página |
| Superficie | `--surface` / `bg-surface` | `#F7FAF7` | `#171C19` | Tarjetas, sidebar, footer, tablas |
| Superficie elevada | `--surface-elevated` / `bg-surface-elevated` | `#FFFFFF` | `#1E2420` | Inputs, selects, modales, tab activo |
| Superficie sutil | `--surface-subtle` / `bg-surface-subtle` | `#E2E8E2` | `#222925` | Chips neutrales, headers de tabla, encuadres |
| Borde | `--border` / `border-border` | `#C9D3CA` | `#2B342F` | Divisores y marcos `1px` |
| Borde fuerte | `--border-strong` / `border-border-strong` | `#9FAE9F` | `#435049` | Controles, hover, marco principal |
| Tinta primaria | `--text-primary` / `text-ink` | `#141816` | `#EDF1ED` | Titulares y lectura principal |
| Tinta secundaria | `--text-secondary` / `text-ink-secondary` | `#3E4843` | `#BAC4BE` | Párrafos y descripciones |
| Tinta atenuada | `--text-muted` / `text-ink-muted` | `#55615B` | `#8E9B94` | Metadatos, placeholders, etiquetas |
| Acento (Verde Bosque) | `--accent` / `bg-accent` | `#1D5C46` | `#4FA884` | Indicador activo, foco, acento de marca |
| Acento hover | `--accent-hover` | `#154635` | `#64BE9A` | Estado hover de acento |
| Acento texto | `--accent-text` / `text-accent-text` | `#174E3B` | `#7CD3B0` | Enlaces y badges `accent` (WCAG AA) |
| Acento suave | `--accent-soft` / `bg-accent-soft` | `#DCEAE3` | `#182A23` | Fondo de badges/filtros activos |
| CTA relleno | `--cta-bg` / `--cta-hover` / `--cta-text` | `#141816` / `#1D5C46` / `#F7FAF7` | `#EDF1ED` / `#7CD3B0` / `#111513` | Botón primario y `.ts-button` (WCAG AA >= 4.5:1) |
| Tierra/Ocre secundario | `--ochre` / `--ochre-text` / `--ochre-soft` | `#7C5318` / `#674410` / `#F2ECE0` | `#D4A154` / `#E5BC7C` / `#282216` | Categorías Freelance/Laboral y estado obtenido |
| Banda comprometida | `--band-bg` / `--band-text` / `--band-accent` | `#141816` / `#EEF2EE` / `#8CE0BD` | `#1A211D` / `#EDF1ED` / `#7CD3B0` | Bloque de cierre en `HomePage` |
| Peligro | `--danger` / `--danger-soft` / `--danger-border` | `#A8241C` / `#FBECEB` / `#E5B5B1` | `#F07167` / `rgba(240,113,103,.12)` / `rgba(240,113,103,.36)` | Errores y acciones destructivas |
| Éxito | `--success` / `--success-soft` / `--success-border` | `#166549` / `#E1F2EA` / `#A9D5C1` | `#52C193` / `rgba(82,193,147,.12)` / `rgba(82,193,147,.36)` | Confirmaciones y estado publicado/activo |

---

## 2. Tipografía (local OFL + monoespaciada de datos)

| Rol | Familia | Origen | Uso permitido |
| :--- | :--- | :--- | :--- |
| Display (`--font-display` / `.ts-title`) | **Anybody** (`720`, `font-stretch: 79%`) | Local `/fonts/anybody/latin.woff2` (`OFL.txt`) | Marca, `h1`, `h2` públicos |
| Encabezados UI / Admin (`.ts-heading-admin`) | **Anybody** (`660–680`, `font-stretch: 86%`) | Local `/fonts/anybody/latin.woff2` (`OFL.txt`) | `h3`, `h4`, títulos de modales, login, sidebar y valores KPI |
| UI / Cuerpo (`--font-sans`) | **Figtree** (`300–900`) | Local `/fonts/figtree/latin.woff2` (`OFL.txt`) | Párrafos, navegación, labels, botones, badges, tablas |
| Datos (`--font-mono`) | **Fira Code** (`400, 500`) | Google Fonts | **Solo** fechas, slugs, rutas, código y contadores (`tabular-nums`) |

- `h1, h2` usan `text-wrap: balance`; `p` usa `text-wrap: pretty`.
- Sin eyebrows en mayúsculas, sin prefijos `01 /` y sin `tracking` artificial en menús.

---

## 3. Geometría retro, botones mecánicos y movimiento

- **Geometría Retro Computing:** `rounded-[2px]`, marcos `border-2` (`--border-strong` / `--retro-border-ink`), sombras sólidas desplazadas (`4px 4px 0 var(--retro-shadow-color)` en tarjetas, `6px 6px 0 var(--retro-shadow-color)` en visor/banda, `2px 2px 0` sobrio en `/admin`). El sitio público utiliza la **grilla CAD reactiva al cursor** (`RetroBackground` con cruces `+`, foco `--mx`/`--my`, reglas laterales en `>= 1320px`, pastilla `X/Y` y `RetroWireframe3D` en el Hero); el login conserva `.retro-canvas` de puntos.
- **Botones táctiles:** `.ts-button` conserva su esquina doblada con `clip-path` y suma `drop-shadow` sólido en acento y hundimiento al clic; `.retro-btn` y `FilterButton` usan borde `2px` + sombra desplazada y hundimiento mecánico (`90ms`).
- **Pantallas y señalización:** `.retro-screen` añade scanlines horizontales muy sutiles (`pointer-events: none`), `.retro-scan-sweep` barre la imagen al cambiar proyecto, `RetroCornerBrackets` marca esquinas de registro, `.retro-led` y `.retro-cursor-blink` dan estado vivo discreto.
- **Movimiento y accesibilidad:** `<LazyMotion features={domMax} strict>` + `<MotionConfig reducedMotion="user">`. Indicadores activos deslizables con `layoutId` (`SPRING_RETRO`), barra de progreso superior (`RetroScrollProgress`), cambio direccional `RetroSlideSwap` en el visor Specimen y lightbox, ticker pausable en hover (`RetroTicker`), entrada coreografiada `RetroHeroBeat`, barras LED secuenciales en `SkillsPage` y seguimiento de cursor vía `rAF` sin re-renders. Bajo `prefers-reduced-motion: reduce`, el ticker queda estático, se ocultan las capas de seguimiento de cursor, se congelan las órbitas del wireframe 3D y se eliminan traslaciones/scan-sweep/barra de progreso.

---

## 4. Catálogo de componentes (`Frontend/src/components/ui/`)

| Archivo | Exportaciones | Uso |
| :--- | :--- | :--- |
| `Button.jsx` | `Button`, `ButtonLink`, `getButtonClasses` | Variantes `primary`, `specimen`, `specimenInverted`, `secondary`, `ghost`, `danger`, `dangerOutline` con respuesta mecánica |
| `Badge.jsx` | `Badge` | Etiquetas técnicas `border-[1.5px]` (`neutral`, `accent`, `gold`, `goldSolid`, `outline`, `success`, `danger`) |
| `Card.jsx` | `Card` | Contenedor `.retro-card` (`default`) o `.retro-card-sober` (`sober`) |
| `FormControls.jsx` | `Input`, `Select`, `Textarea`, `FormField` | Controles `border-2` con foco mecánico desplazado |
| `Alert.jsx` | `Alert` | Banners `error \| success \| info \| warning` |
| `Modal.jsx` | `Modal` | Diálogo accesible retro con encabezado diferenciado, focus trap y restauración de foco |
| `FilterButton.jsx` | `FilterButton` | Teclas de filtro mecánicas con `aria-pressed` |
| `DataTable.jsx` | `DataTable`, `DataList`, `DataRow`, `StatCard` | Tablas y KPIs retro sobrios con `.ts-heading-admin` |
| `SectionHeading.jsx` | `SectionHeading` | Encabezado `.ts-title` con marcador cuadrado `--accent` y regla `2px` |
| `ProjectCard.jsx` | `ProjectCard` | Tarjeta retro con pantalla `.retro-screen`, `RetroCornerBrackets` y etiqueta `CASO //` |
| `RetroBackground.jsx` | `RetroBackground`, `RetroWireframe3D` | Grilla CAD reactiva al cursor, reglas laterales, pastilla `X/Y` y emblema `DSS` 3D con serpientes vivas que orbitan y forman el logo |
| `RetroPrimitives.jsx` | `RetroWindowBar`, `RetroScrollProgress`, `RetroTicker`, `RetroCornerBrackets` | Primitivas visuales y de estado retro |
| `MotionPrimitives.jsx` | `RouteTransition`, `Reveal`, `StaggerContainer`, `StaggerItem`, `RetroHeroBeat`, `RetroSlideSwap`, `SPRING_RETRO` | Coreografía Framer Motion calibrada y compatible con `reducedMotion` |
| `StateViews.jsx` | `LoadingState`, `ErrorState`, `EmptyState`, `PageHeader` | Estados transversales con bloques LED y cursor retro |
