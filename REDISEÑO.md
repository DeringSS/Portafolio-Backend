# Inventario y Seguimiento de Rediseño — Portafolio

Fecha de actualización: 2026-12-23 (Fase 4 completada en rama **`rediseno-completo`** — **28/28 vistas verificadas**)  
Commit base previo: `63fc92d` en `mejora-diseno`  
Sistema de referencia: [DESIGN.md](./DESIGN.md) (**Taller Editorial / Swiss-Industrial**, Modo Claro `#F2F0EA` default + Modo Oscuro grafito mate `#131518`).

---

## 1. Rutas públicas (`/es` y `/en`), redirecciones y 404

Verificadas en Fase 4 con Playwright MCP en escritorio (`1440×900`) y móvil (`390×844`): **0 errores JS/React**, **0 overflow horizontal**, 3 fuentes cargadas (`Bricolage Grotesque`, `Source Sans 3`, `Fira Code`), foco de teclado visible (`2px solid`), `prefers-reduced-motion` OK (`allVisible: true`). *(En la corrida rápida aparecieron `429 Too Many Requests` del rate limiter en memoria del backend, sin errores de aplicación.)*

| Ruta | Vista / Archivo | Estado | Captura antes | Captura después (Fase 4) |
| :--- | :--- | :---: | :--- | :--- |
| `/es` | `HomePage.jsx` | **rediseñada** | `inv-es-home-*.png` | `final-es-home-desktop.png`, `final-es-home-mobile.png`, `final-es-home-dark.png` |
| `/en` | `HomePage.jsx` | **rediseñada** | `inv-en-home-*.png` | `final-en-home-desktop.png`, `final-en-home-mobile.png` |
| `/es/proyectos` | `ProjectsPage.jsx` | **rediseñada** | `inv-es-projects-*.png` | `final-es-projects-desktop.png`, `final-es-projects-mobile.png` |
| `/en/projects` | `ProjectsPage.jsx` | **rediseñada** | `inv-en-projects-*.png` | *(mismo componente que `/es/proyectos`)* |
| `/es/proyectos/:slug` | `ProjectDetailPage.jsx` | **rediseñada** | `inv-es-project-detail-*.png` | `final-es-project-detail-desktop.png`, `final-es-project-detail-mobile.png` |
| `/en/projects/:slug` | `ProjectDetailPage.jsx` | **rediseñada** | `inv-en-project-detail-*.png` | *(mismo componente)* |
| `/es/habilidades` | `SkillsPage.jsx` | **rediseñada** | `inv-es-skills-*.png` | `final-es-skills-desktop.png`, `final-es-skills-mobile.png` |
| `/en/skills` | `SkillsPage.jsx` | **rediseñada** | `inv-en-skills-*.png` | *(mismo componente)* |
| `/es/experiencia` | `ExperiencePage.jsx` | **rediseñada** | `inv-es-experience-*.png` | `final-es-experience-desktop.png`, `final-es-experience-mobile.png` |
| `/en/experience` | `ExperiencePage.jsx` | **rediseñada** | `inv-en-experience-*.png` | *(mismo componente)* |
| `/es/educacion` | `EducationPage.jsx` | **rediseñada** | `inv-es-education-*.png` | `final-es-education-desktop.png`, `final-es-education-mobile.png` |
| `/en/education` | `EducationPage.jsx` | **rediseñada** | `inv-en-education-*.png` | *(mismo componente)* |
| `/es/sobre-mi` | `AboutPage.jsx` | **rediseñada** | `inv-es-about-*.png` | `final-es-about-desktop.png`, `final-es-about-mobile.png` |
| `/en/about` | `AboutPage.jsx` | **rediseñada** | `inv-en-about-*.png` | *(mismo componente)* |
| `/es/contacto` | `ContactPage.jsx` | **rediseñada** | `inv-es-contact-*.png` | `final-es-contact-desktop.png`, `final-es-contact-mobile.png` |
| `/en/contact` | `ContactPage.jsx` | **rediseñada** | `inv-en-contact-*.png` | *(mismo componente)* |
| `/es/*` (404) | `NotFoundPage.jsx` | **rediseñada** | `inv-es-404-*.png` | `final-es-404-desktop.png`, `final-es-404-mobile.png` |
| `/en/*` (404) | `NotFoundPage.jsx` | **rediseñada** | `inv-en-404-*.png` | *(mismo componente)* |
| `/` y legacy | `RootRedirect` / `LegacyRedirect` | N/A | — | Solo redirecciones sin UI propia |

---

## 2. Login y Panel Administrativo (10 rutas, 100% i18n ES/EN)

| Ruta | Vista / Archivo | Estado | Captura | Notas |
| :--- | :--- | :---: | :--- | :--- |
| `/admin/login` | `AdminLoginPage.jsx` | **rediseñada** | `final-admin-login-desktop.png`, `final-admin-login-mobile.png`, `final-admin-login-dark.png` | Bug de botón invisible corregido (`cta-primary-glow` → `Button variant="primary"`). Incluye `ES/EN` y toggle tema. |
| `/admin` | `AdminDashboardPage.jsx` | **rediseñada** | `final_step_55.png` | Verificada en solo lectura (`1440×900` y `390×844` + drawer móvil sin blur). `StatCard` sobrios, 0 errores, 0 overflow. |
| `/admin/perfil` | `AdminPerfilPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: `Card` + `FormField` + `Input` + `Textarea` + `FileUploadField`, botón `Guardar cambios` legible, 0 errores, 0 overflow. |
| `/admin/proyectos` | `AdminProyectosPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900` y `390×844`: `+ Nuevo proyecto` alto contraste, badges ocre `Destacado`, 4 proyectos visibles, 0 errores, 0 overflow. |
| `/admin/tecnologias` | `AdminTecnologiasPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: 20 tecnologías, `+ Agregar tecnología` y acciones editar/eliminar visibles, 0 errores, 0 overflow. |
| `/admin/experiencia` | `AdminExperienciaPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: 3 experiencias y 20 chips de stack, botones visibles, 0 errores, 0 overflow. |
| `/admin/habilidades` | `AdminHabilidadesPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: 12 habilidades en grilla 3 columnas, botones visibles, 0 errores, 0 overflow. |
| `/admin/educacion` | `AdminEducacionPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: 4 registros educativos, botones y badges visibles, 0 errores, 0 overflow. |
| `/admin/cv` | `AdminCvPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: estado vacío `Sin CVs registrados`, `+ Registrar CV` y `Subir PDF` visibles, 0 errores, 0 overflow. |
| `/admin/mensajes` | `AdminMensajesPage.jsx` | **rediseñada** | *Auditada en vivo (solo lectura)* | Verificada `1440×900`: 4 mensajes, filtros y acciones de bandeja alto contraste, 0 errores, 0 overflow. |

---

## 3. Layouts y componentes compartidos

| Archivo | Estado |
| :--- | :---: |
| `src/components/layout/PublicLayout.jsx` | **rediseñada** |
| `src/components/layout/Navbar.jsx` | **rediseñada** |
| `src/components/layout/Footer.jsx` | **rediseñada** |
| `src/components/admin/AdminLayout.jsx` | **rediseñada** (sidebar plano, indicador `2px` `--accent`, `ES/EN`, tema, drawer sin blur, 100% i18n) |
| `src/components/admin/ProtectedRoute.jsx` | **rediseñada** (`t('admin.checkingSession')`) |
| `src/components/admin/AdminUi.jsx` | **rediseñada** (delega a `ui/*`, 100% i18n) |
| `src/components/ui/Button.jsx` | **rediseñada** |
| `src/components/ui/Badge.jsx` | **rediseñada** |
| `src/components/ui/Card.jsx` | **rediseñada** |
| `src/components/ui/FormControls.jsx` | **rediseñada** |
| `src/components/ui/Alert.jsx` | **rediseñada** |
| `src/components/ui/Modal.jsx` | **rediseñada** |
| `src/components/ui/FilterButton.jsx` | **rediseñada** |
| `src/components/ui/DataTable.jsx` | **rediseñada** |
| `src/components/ui/SectionHeading.jsx` | **rediseñada** |
| `src/components/ui/ProjectCard.jsx` | **rediseñada** |
| `src/components/ui/StateViews.jsx` | **rediseñada** |
| `src/components/ui/MotionPrimitives.jsx` | **rediseñada** |
| `src/components/ui/Container.jsx` | **rediseñada** |
| `src/components/Logo.jsx` | **rediseñada** |

---

## 4. Modales, formularios, listas y estados transversales

- **Modales / Drawers:** Menú móvil público (`Navbar`), Lightbox de proyecto (`ProjectDetailPage`), Drawer móvil admin (`AdminLayout`), `ConfirmDeleteModal` (`AdminUi` → `Modal`), Modal de galería (`AdminProyectosPage` → `Modal`) — **todos `rediseñada`**.
- **Formularios:** Contacto, Login, Perfil, Proyectos, Galería, Tecnologías, Experiencia, Habilidades, Educación, CV — **todos `rediseñada`**.
- **Listas / Grillas / Bandejas:** Proyectos públicos, Proyectos admin, Tecnologías, Experiencia, Habilidades, Educación, CV, Mensajes — **todos `rediseñada`**.
- **Estados transversales:** Carga (`LoadingState`, skeletons Home, `ProtectedRoute`, `Suspense`), Error (`ErrorState`, `Alert` / `FeedbackBanner`, inline Login/Contacto), Vacío (`EmptyState`, sin coincidencias, galería/bandeja vacía) — **todos `rediseñada`**.

---

## 5. Resultados de Fase 4 (Verificación)

- **Build de producción (`npm.cmd run build`):** OK (exit 0, `5.15s`, CSS `42.32 kB`, `vendor-motion` `82.46 kB`).
- **Escaneo de residuos legacy (`Select-String` en `Frontend/src`):** **0 coincidencias** para `cta-primary-glow|card-elevated|card-evidence-glow|card-interactive-glow|page-atmosphere|gold-glow|backdrop-blur|transition-all|text-glow-gold|project-cover-gold|project-cover-cobalt`.
- **Fuentes cargadas:** `Bricolage Grotesque`, `Source Sans 3`, `Fira Code`.
- **Overflow horizontal:** **0/11** rutas públicas + login tanto en escritorio (`1440×900`) como en móvil (`390×844`).
- **Contraste WCAG 2.2 AA:**
  - **Modo claro (9/9 PASS):** `text-primary/bg 15.6:1`, `text-secondary/bg 7.67:1`, `text-muted/bg 5.2:1`, `accent-text/bg 7.94:1`, `cta-text/cta-bg 7.76:1`, `text-primary/surface 16.87:1`, `text-secondary/surface 8.3:1`, `ochre-text/bg 6.57:1`, `band-text/band-bg 15.6:1`.
  - **Modo oscuro (9/9 PASS tras corrección):** se detectó `--cta-bg: #4b74e8` con `4.02:1` frente a `#faf9f5`; se ajustó a `#3860d4` (`5.26:1` default, hover `#426be0` = `4.52:1`, contraste no textual vs `#131518` = `3.30:1`). El resto: `text-primary/bg 15.64:1`, `text-secondary/bg 9.64:1`, `text-muted/bg 6.26:1`, `accent-text/bg 7.98:1`, `text-primary/surface 14.45:1`, `text-secondary/surface 8.91:1`, `ochre-text/bg 9.82:1`, `band-text/band-bg 13.65:1`.
- **Teclado (`Tab` ×6 en `/es` y `/es/contacto`):** foco visible (`focusVisible: true`, `outline: 2px solid`) en los 6 saltos.
- **`prefers-reduced-motion: reduce`:** OK (`prefersReduced: true`, 3/3 `<section>` con `opacity: 1`).
- **Errores de consola:** 0 errores JS/React (`pageErrors: []`). Solo respuestas HTTP `429 Too Many Requests` del rate limiter en memoria del backend al recorrer las 22 cargas rápidas consecutivas.
- **Panel administrativo autenticado (9/9 vistas en modo solo lectura):**
  - **Escritorio (`1440×900`):** `/admin`, `/admin/perfil`, `/admin/proyectos`, `/admin/tecnologias`, `/admin/experiencia`, `/admin/habilidades`, `/admin/educacion`, `/admin/cv` y `/admin/mensajes` cargaron limpiamente sin redirecciones, con **0 errores de consola**, **0 respuestas HTTP `>= 400` / `429`** *(solo cancelaciones `ERR_ABORTED` por doble montaje de React StrictMode)*, **0 overflow horizontal**, **0 clases legacy** (`cta-primary-glow`, `backdrop-blur`, `bg-gradient`), botones primarios ultramarino de alto contraste e indicador activo `2px` en sidebar. Captura verificada: `final_step_55.png` (`/admin` en modo oscuro grafito mate, respetando el tema activo de la sesión del usuario).
  - **Móvil (`390×844`):** `/admin` (incluyendo apertura y cierre del drawer móvil sin `backdrop-blur`) y `/admin/proyectos` con **0 overflow horizontal** (`382px` útiles dentro de `390px`).
  - **Datos reales:** intactos (estricto solo lectura; no se creó, editó, borró ni cerró sesión).
- **Estado final:** **28/28 vistas marcadas como `rediseñada`** en rama local `rediseno-completo` (sin commit final, push ni despliegue).
