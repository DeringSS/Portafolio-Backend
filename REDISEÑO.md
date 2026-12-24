# Inventario de Rediseño — Portafolio

Fecha: 2026-12-23  
Rama actual: `mejora-diseno` (pendiente pasar a `rediseno-completo` en Fase 3, guardando el estado actual sin secretos).

> **Referencia de diseño (base única):** **`HomePage`** — Sistema **Taller Editorial (Swiss-Industrial)**
> - **Modo Claro por defecto:** papel piedra `#F2F0EA`, superficie `#FAF9F5`, elevado `#FFFFFF`, sutil `#E8E5DC`, borde `#D6D2C7`, borde fuerte `#B8B3A6`, tinta `#16181C`, secundario `#474B54`, muted `#5F6470`.
> - **Modo Oscuro (toggle):** grafito mineral mate `#131518`, superficie `#1A1D22`, elevado `#20242A`, sutil `#242830`, borde `#2E333D`, borde fuerte `#454C59`, tinta `#F0EDE6`, secundario `#BFBCB4`, muted `#9397A1`.
> - **Acentos (armonía complementaria dividida):** Azul Ultramarino (`#1C44B8` claro / `#5C85F2` oscuro) + Ocre técnico (`#9A5B13` claro / `#D99B43` oscuro).
> - **Banda comprometida:** `#16181C` / `#1E2229` con tinta `#F2F0EA`.
> - **Tipografía:** `Bricolage Grotesque` (títulos y marca), `Source Sans 3` (cuerpo e interfaz), `Fira Code` (fechas, slugs, código y contadores).
> - **Radios y elevación:** `rounded-[4px]` en contenedores/botones/inputs, `rounded-[3px]` en badges/thumbs, sin sombras neón, sin gradientes decorativos, sin halos ni grillas de fondo futuristas.
> - **Animaciones:** sobrias, `ease-out` (`[0.23, 1, 0.32, 1]`), `<= 160–240ms`, composite-only (`transform`/`opacity`), respetando `prefers-reduced-motion`.

Estados posibles:
- **`rediseñada`** — Alineada visual, tipográfica y estructuralmente con `HomePage`.
- **`parcial`** — Usa tokens nuevos, pero aún conserva detalles del diseño anterior (radios `rounded-md`/`lg`, `font-mono` en labels que no son datos, alertas/estilos hardcodeados o falta de refinamiento con el sistema compartido).
- **`diseño anterior`** — Mantiene clases/estilos eliminados (`cta-primary-glow`, `card-elevated`, `page-atmosphere`, `--gold-glow`, gradientes dorados), `backdrop-blur`, textos fijos sin i18n o estructura previa.

---

## 1. Rutas públicas (`/es` y `/en`), redirecciones y 404

Capturas base tomadas en `http://localhost:3000` (escritorio `1440×900` y móvil `390×844`, `data-theme="light"`, `0` overflow horizontal en las 38 capturas).

| Ruta | Vista / Archivo | Estado | Capturas (`C:\Users\derin\AppData\Local\Programs\antigravity\`) | Observaciones / Hallazgos |
| :--- | :--- | :---: | :--- | :--- |
| `/es` | `HomePage.jsx` | **rediseñada** | `inv-es-home-desktop.png`, `inv-es-home-mobile.png` | Referencia visual base. Verificar contraste/foco en modo oscuro al auditar en Fase 4. |
| `/en` | `HomePage.jsx` | **rediseñada** | `inv-en-home-desktop.png`, `inv-en-home-mobile.png` | Misma referencia en inglés. *Nota:* el contenido proveniente de BD (ej. títulos/roles/descripciones) solo está en ES. En captura rápida, `scroll-behavior: smooth` + navbar sticky superpuso el H1 a mitad de scroll. |
| `/es/proyectos` | `ProjectsPage.jsx` | **parcial** | `inv-es-projects-desktop.png`, `inv-es-projects-mobile.png` | Grilla 2×2 y cards alineadas, pero el panel desplegable de filtros y chips activos conservan `rounded-md` y `font-mono` en etiquetas de UI (`Categoría`, `Tecnologías`, `Activos`, filtros de tecnología). |
| `/en/projects` | `ProjectsPage.jsx` | **parcial** | `inv-en-projects-desktop.png`, `inv-en-projects-mobile.png` | Mismos hallazgos que `/es/proyectos`. |
| `/es/proyectos/:slug` | `ProjectDetailPage.jsx` | **parcial** | `inv-es-project-detail-desktop.png`, `inv-es-project-detail-mobile.png` | Tipografía y encabezados alineados, pero conserva `rounded-md`/`rounded-lg`, `font-mono` en labels (`Cliente`, `Rol`, `Stack`, `Volver`), y el **lightbox** usa colores hardcodeados (`bg-black/85`, `border-white/20`, `text-slate-200`/`300`) sin `rounded-[4px]`. |
| `/en/projects/:slug` | `ProjectDetailPage.jsx` | **parcial** | `inv-en-project-detail-desktop.png`, `inv-en-project-detail-mobile.png` | Mismos hallazgos que `/es/proyectos/:slug`. |
| `/es/habilidades` | `SkillsPage.jsx` | **parcial** | `inv-es-skills-desktop.png`, `inv-es-skills-mobile.png` | Encabezados y barras rectangulares alineadas, pero los botones de filtro conservan `rounded-md` y `font-mono` en etiquetas (`Área`, `Tipo`, `Nivel`). |
| `/en/skills` | `SkillsPage.jsx` | **parcial** | `inv-en-skills-desktop.png`, `inv-en-skills-mobile.png` | Mismos hallazgos que `/es/habilidades`. |
| `/es/experiencia` | `ExperiencePage.jsx` | **rediseñada** | `inv-es-experience-desktop.png`, `inv-es-experience-mobile.png` | Lista editorial suiza en 2 columnas con filetes `1px`, `rounded-[4px]`, `font-display`, filtros con `aria-pressed` y badges ocre/ultramarino. |
| `/en/experience` | `ExperiencePage.jsx` | **rediseñada** | `inv-en-experience-desktop.png`, `inv-en-experience-mobile.png` | Misma estructura alineada con `HomePage`. |
| `/es/educacion` | `EducationPage.jsx` | **parcial** | `inv-es-education-desktop.png`, `inv-es-education-mobile.png` | Tarjetas limpias, pero botones de filtro y `rounded-md` en logos/enlaces conservan el estilo anterior; `nota_estado` usa `font-mono` para prosa y el texto `"Verificar credencial"` usa `font-mono`. |
| `/en/education` | `EducationPage.jsx` | **parcial** | `inv-en-education-desktop.png`, `inv-en-education-mobile.png` | Mismos hallazgos que `/es/educacion`. |
| `/es/sobre-mi` | `AboutPage.jsx` | **parcial** | `inv-es-about-desktop.png`, `inv-es-about-mobile.png` | Conserva `border-l-2` en `blockquote`, `rounded-md`/`rounded-lg` en avatar y botones laterales, y `font-mono` en etiquetas (`Canales directos`, `Descargar CV`). |
| `/en/about` | `AboutPage.jsx` | **parcial** | `inv-en-about-desktop.png`, `inv-en-about-mobile.png` | Mismos hallazgos que `/es/sobre-mi`. |
| `/es/contacto` | `ContactPage.jsx` | **parcial** | `inv-es-contact-desktop.png`, `inv-es-contact-mobile.png` | Inputs con `rounded-[4px]` y foco visible, pero banners de error/éxito y contenedor lateral aún usan `rounded-md` y `font-mono` en `Canales directos`. |
| `/en/contact` | `ContactPage.jsx` | **parcial** | `inv-en-contact-desktop.png`, `inv-en-contact-mobile.png` | Mismos hallazgos que `/es/contacto`. |
| `/es/*` (404) | `NotFoundPage.jsx` | **parcial** | `inv-es-404-desktop.png`, `inv-es-404-mobile.png` | Usa `Card` y `font-display`, pero el diseño del 404 puede alinearse aún más a la composición editorial (sin tarjeta genérica centrada si se desea, o unificada con `StateViews`). |
| `/en/*` (404) | `NotFoundPage.jsx` | **parcial** | `inv-en-404-desktop.png`, `inv-en-404-mobile.png` | Mismos hallazgos que `/es/*`. |
| `/` y legacy (`/sobre-mi`, `/about`, `/proyectos`, `/projects`, `/proyectos/:slug`, `/projects/:slug`, `/experiencia`, `/experience`, `/habilidades`, `/skills`, `/educacion`, `/education`, `/contacto`, `/contact`) | `RootRedirect` / `LegacyRedirect` en `App.jsx` | N/A | — | Solo redirecciones sin UI propia. |

> **Nota técnica de captura:** Al recorrer 38 cargas seguidas en ~1 min, el rate limiter del backend devolvió `429 Too Many Requests` en las últimas rutas de la pasada móvil. Esto **no** es un bug visual del frontend (confirma que el rate limit funciona), pero en la verificación de Fase 4 conviene espaciar las peticiones o recargar en lotes.

---

## 2. Login y Panel Administrativo (10 rutas)

| Ruta | Vista / Archivo | Estado | Capturas | Observaciones / Hallazgos |
| :--- | :--- | :---: | :--- | :--- |
| `/admin/login` | `AdminLoginPage.jsx` | **diseño anterior** | `inv-admin-login-desktop.png`, `inv-admin-login-mobile.png` | **Defecto crítico visible:** el botón `"Iniciar sesión"` quedó **invisible (texto blanco sobre fondo casi blanco)** porque usa la clase eliminada `.cta-primary-glow`. Conserva `.page-atmosphere`, `.card-elevated`, `.card-evidence-glow`, barra superior gradiente dorado→ultramarino, `rounded-lg`/`rounded-md`, `font-mono` en labels y textos fijos en español (sin i18n). |
| `/admin` | `AdminDashboardPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `card-interactive-glow`, barras gradientes doradas/rojas/azules, `rounded-lg`, `font-mono` en labels, textos fijos en español (sin i18n). |
| `/admin/perfil` | `AdminPerfilPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `adminPrimaryBtnClass` (`.cta-primary-glow` rota), `rounded-lg`, textos fijos en español (sin i18n). |
| `/admin/proyectos` | `AdminProyectosPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | 943 líneas. Usa `cta-primary-glow`, `card-elevated`, `card-interactive-glow`, `rounded-lg`/`rounded-md`, `backdrop-blur` en modal de galería, `font-mono` en filtros/labels y textos fijos en español (sin i18n). |
| `/admin/tecnologias` | `AdminTecnologiasPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `card-interactive-glow`, `adminPrimaryBtnClass` rota, `rounded-lg`/`rounded-md`, textos fijos sin i18n. |
| `/admin/experiencia` | `AdminExperienciaPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `card-interactive-glow`, `adminPrimaryBtnClass` rota, `rounded-lg`/`rounded-md`, textos fijos sin i18n. |
| `/admin/habilidades` | `AdminHabilidadesPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `card-interactive-glow`, `adminPrimaryBtnClass` rota, `rounded-lg`/`rounded-md`, textos fijos sin i18n. |
| `/admin/educacion` | `AdminEducacionPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `card-interactive-glow`, `adminPrimaryBtnClass` rota, `rounded-lg`/`rounded-md`, textos fijos sin i18n. |
| `/admin/cv` | `AdminCvPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `card-elevated`, `card-interactive-glow`, `adminPrimaryBtnClass` rota, `rounded-lg`/`rounded-md`, textos fijos sin i18n. |
| `/admin/mensajes` | `AdminMensajesPage.jsx` | **diseño anterior** | *Pendiente de inicio de sesión del usuario* | Usa `cta-primary-glow` (invisible), `card-elevated`, `--gold-glow`, puntito brillante de no leído, `rounded-lg`/`rounded-md`, textos fijos sin i18n. |

---

## 3. Layouts y componentes compartidos

| Archivo | Rol | Estado | Hallazgos |
| :--- | :--- | :---: | :--- |
| `src/components/layout/PublicLayout.jsx` | Layout público (`/es`, `/en`, 404) | **rediseñada** | Fondo sólido `--bg`, skip-link accesible, `RouteTransition` rápido. |
| `src/components/layout/Navbar.jsx` | Header sticky + menú móvil | **rediseñada** | `rounded-[4px]`, indicador activo sólido ultramarino, controles táctiles ampliados. |
| `src/components/layout/Footer.jsx` | Pie de página con fallback | **rediseñada** | Fondo `--surface`, encabezados sans sobrios, fallback a Contacto si no hay perfil. |
| `src/components/admin/AdminLayout.jsx` | Sidebar desktop + header móvil + drawer | **diseño anterior** | `.page-atmosphere`, `.card-elevated`, barra superior gradiente dorado, `--gold-glow`, `backdrop-blur-md`/`xs`, `rounded-md`, textos fijos sin i18n. |
| `src/components/admin/ProtectedRoute.jsx` | Guardia de autenticación | **parcial** | Usa `LoadingState` rediseñado, pero el mensaje `"Verificando sesión administrativa..."` está fijo sin i18n. |
| `src/components/admin/AdminUi.jsx` | `inputClass`, `selectClass`, `textareaClass`, `adminPrimaryBtnClass`, `adminSecondaryBtnClass`, `FormField`, `FeedbackBanner`, `ConfirmDeleteModal`, `FileUploadField` | **diseño anterior** | `adminPrimaryBtnClass` usa `.cta-primary-glow` eliminada (botones invisibles en light mode). `ConfirmDeleteModal` usa `.card-elevated`, gradiente `danger→gold` y `backdrop-blur-xs`. Todos los inputs usan `rounded-md` y focus dorado en lugar de ultramarino. Textos fijos sin i18n. |
| `src/components/ui/Button.jsx` | Botones y `ButtonLink` | **rediseñada** | `rounded-[4px]`, plano, `active:scale-[0.97]`, propiedades de transición explícitas. |
| `src/components/ui/Badge.jsx` | Etiquetas y categorías | **rediseñada** | `rounded-[3px]`, sans limpio, ultramarino/ocre/neutral. |
| `src/components/ui/Card.jsx` | Contenedor base | **rediseñada** | `rounded-[4px]`, `bg-[var(--surface)]`, hover solo en puntero fino. |
| `src/components/ui/SectionHeading.jsx` | Encabezado de sección | **rediseñada** | `font-display`, sin `01 /`, sin gradiente. |
| `src/components/ui/ProjectCard.jsx` | Tarjeta estándar y `featured` | **rediseñada** | Encuadre `object-contain` sin recortes, badge fuera de portada, `.cover-architectural` cuando no hay imagen. |
| `src/components/ui/Container.jsx` | Ancho máximo (`max-w-6xl`) | **rediseñada** | Sin residuos visuales. |
| `src/components/ui/MotionPrimitives.jsx` | `RouteTransition`, `Reveal`, `StaggerContainer`, `StaggerItem` | **rediseñada** | Easing `[0.23, 1, 0.32, 1]`, duraciones `150–320ms`. |
| `src/components/ui/StateViews.jsx` | `LoadingState`, `ErrorState`, `EmptyState`, `PageHeader` | **rediseñada** | `rounded-[4px]`, `font-display`, sin glows ni gradientes. |
| `src/components/Logo.jsx` | Emblema geométrico DSS | **rediseñada** | Hereda `currentColor` y `--accent` (no requiere cambios). |

---

## 4. Modales, formularios, listas/tablas y estados transversales

### Modales / Drawers / Overlays
| Componente | Dónde vive | Estado |
| :--- | :--- | :---: |
| Menú móvil público | `Navbar.jsx` (`#mobile-nav-menu`) | **rediseñada** |
| Lightbox de galería de proyecto | `ProjectDetailPage.jsx` | **parcial** (colores `bg-black/85`, `slate-*`, falta `rounded-[4px]`, botones en estilo editorial) |
| Drawer lateral móvil admin | `AdminLayout.jsx` | **diseño anterior** |
| Modal de confirmación de eliminación (`ConfirmDeleteModal`) | `AdminUi.jsx` (usado en 7 páginas admin) | **diseño anterior** |
| Modal de galería de imágenes del proyecto | `AdminProyectosPage.jsx` | **diseño anterior** |

### Formularios
| Formulario | Archivo | Estado |
| :--- | :--- | :---: |
| Contacto público | `ContactPage.jsx` | **parcial** |
| Login administrativo | `AdminLoginPage.jsx` | **diseño anterior** |
| Perfil profesional | `AdminPerfilPage.jsx` | **diseño anterior** |
| Crear / editar proyecto + formulario de imagen | `AdminProyectosPage.jsx` | **diseño anterior** |
| Tecnología (crear / editar) | `AdminTecnologiasPage.jsx` | **diseño anterior** |
| Experiencia (crear / editar) | `AdminExperienciaPage.jsx` | **diseño anterior** |
| Habilidad (crear / editar) | `AdminHabilidadesPage.jsx` | **diseño anterior** |
| Educación (crear / editar) | `AdminEducacionPage.jsx` | **diseño anterior** |
| Registro de CV PDF | `AdminCvPage.jsx` | **diseño anterior** |

### Listas / Grillas / Tablas
| Vista de datos | Archivo | Estado |
| :--- | :--- | :---: |
| Grilla de proyectos públicos | `ProjectsPage.jsx` | **parcial** |
| Lista de proyectos admin | `AdminProyectosPage.jsx` | **diseño anterior** |
| Catálogo de tecnologías admin | `AdminTecnologiasPage.jsx` | **diseño anterior** |
| Lista de experiencias admin | `AdminExperienciaPage.jsx` | **diseño anterior** |
| Grilla de habilidades admin | `AdminHabilidadesPage.jsx` | **diseño anterior** |
| Lista de educación admin | `AdminEducacionPage.jsx` | **diseño anterior** |
| Lista de versiones de CV admin | `AdminCvPage.jsx` | **diseño anterior** |
| Bandeja master-detail de mensajes admin | `AdminMensajesPage.jsx` | **diseño anterior** |

### Estados transversales (carga, error, vacío)
| Estado | Implementación | Estado |
| :--- | :--- | :---: |
| Carga global / Suspense | `App.jsx` (`LoadingState`) | **rediseñada** |
| Carga de sesión admin | `ProtectedRoute.jsx` (`LoadingState`) | **parcial** (texto fijo sin i18n) |
| Skeletons de Home | `HomePage.jsx` | **rediseñada** |
| Carga en páginas públicas y admin | `StateViews.jsx` (`LoadingState`) | **rediseñada** (textos de admin fijos sin i18n) |
| Error de red / sección | `StateViews.jsx` (`ErrorState`) | **rediseñada** |
| Banners de feedback admin | `AdminUi.jsx` (`FeedbackBanner`) | **diseño anterior** |
| Error inline Login / Contacto | `AdminLoginPage.jsx` / `ContactPage.jsx` | **diseño anterior** / **parcial** |
| Estado vacío | `StateViews.jsx` (`EmptyState`) | **rediseñada** |
| Sin coincidencias en filtros (Proyectos / Habilidades) | `ProjectsPage.jsx` / `SkillsPage.jsx` | **parcial** |
| Galería vacía / Bandeja vacía | `AdminProyectosPage.jsx` / `AdminMensajesPage.jsx` | **diseño anterior** |

---

## 5. Resumen cuantitativo (Fase 1)
- **Vistas totales inventariadas:** 28 entradas (18 públicas `/es`+`/en`+`404`, 10 `/admin/*`).
- **`rediseñada`:** 6 rutas (`/es`, `/en`, `/es/experiencia`, `/en/experience` + layouts públicos y primitives base).
- **`parcial`:** 14 rutas (`/es` y `/en` de `proyectos`, `proyectos/:slug`, `habilidades`, `educacion`, `sobre-mi`, `contacto`, `404`).
- **`diseño anterior`:** 10 rutas (`/admin/login` + 9 secciones `/admin/*`) + `AdminLayout` + `AdminUi`.
- **Bloqueante detectado en `/admin`:** clase eliminada `.cta-primary-glow` dejó los botones primarios invisibles en modo claro (texto claro sobre fondo claro).
