# DESIGN.md — Sistema de Diseño (Taste `Specimen` · Piedra Salvia & Verde Bosque)

Base visual única generada con **`design-taste-frontend` v2.6.0 (`Specimen`)**, aplicada de forma consistente al sitio público (`/es/*`, `/en/*`, `404`), login (`/admin/login`) y panel administrativo (`/admin/*`).

> **Principio rector:** Las superficies públicas priorizan la obra real desde el primer pantallazo, tipografía condensada de carácter (`Anybody`) y lectura directa (`Figtree`). El panel administrativo hereda la misma paleta, tipografía calibrada (`font-stretch: 86%` en `.ts-heading-admin`) y geometría nítida `rounded-[2px]`, sin animaciones pesadas ni efectos decorativos.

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

## 3. Geometría, botón interactivo y movimiento

- **Geometría plana:** `rounded-[2px]` (`--radius-editorial`, `--radius-chip`), bordes `1px solid var(--border)` y contraste por superficie. Sin `backdrop-blur`, gradientes de color ni halos.
- **Botón `Specimen` (`.ts-button` / `.ts-button--inverted`):** esquina inferior derecha doblada con `clip-path` y triángulo `::after` mezclado con `color-mix()`. Hover solo en `@media (hover: hover) and (pointer: fine)` (`230ms cubic-bezier(.23,1,.32,1)`), `:active` `90ms`, respeto a `prefers-reduced-motion: reduce`, `forced-colors: active` y `print`.
- **Movimiento:** `<MotionConfig reducedMotion="user">`, `RouteTransition` (`160ms`), `Reveal` (`320ms`) solo en público; en admin solo transiciones cortas de `150ms`.

---

## 4. Catálogo de componentes (`Frontend/src/components/ui/`)

| Archivo | Exportaciones | Uso |
| :--- | :--- | :--- |
| `Button.jsx` | `Button`, `ButtonLink`, `getButtonClasses` | Variantes `primary`, `specimen`, `specimenInverted`, `secondary`, `ghost`, `danger`, `dangerOutline` |
| `Badge.jsx` | `Badge` | Variantes `neutral`, `accent`, `gold`, `goldSolid`, `outline`, `success`, `danger` |
| `Card.jsx` | `Card` | Contenedor base `rounded-[2px]` |
| `FormControls.jsx` | `Input`, `Select`, `Textarea`, `FormField` | Controles de formulario consistentes con foco visible |
| `Alert.jsx` | `Alert` | Banners `error \| success \| info \| warning` |
| `Modal.jsx` | `Modal` | Diálogo accesible con focus trap y restauración de foco |
| `FilterButton.jsx` | `FilterButton` | Botones de filtro con `aria-pressed` |
| `DataTable.jsx` | `DataTable`, `DataList`, `DataRow`, `StatCard` | Tablas y KPIs sobrios con `.ts-heading-admin` |
| `SectionHeading.jsx` | `SectionHeading` | Encabezado `.ts-title` sin prefijos `01 /` ni eyebrows uppercase |
| `ProjectCard.jsx` | `ProjectCard` | Tarjeta estándar y `featured` horizontal |
| `StateViews.jsx` | `LoadingState`, `ErrorState`, `EmptyState`, `PageHeader` | Estados transversales unificados |
