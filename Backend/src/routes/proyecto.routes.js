import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  CATEGORIAS_PROYECTO,
  idParamSchema,
  nullableIsoDateSchema,
  nullableSafeUrlSchema,
  nullableTextSchema,
  safeUrlSchema,
  uuidSchema,
} from '../utils/validators.js';
import {
  getProyectosPublicosController,
  getProyectoPublicoBySlugController,
  getProyectosAdminController,
  getProyectoAdminByIdController,
  createProyectoController,
  updateProyectoController,
  deleteProyectoController,
  createProyectoImagenController,
  updateProyectoImagenController,
  deleteProyectoImagenController,
} from '../controllers/proyecto.controllers.js';

const ESTADOS_PROYECTO = ['borrador', 'publicado'];
const TIPOS_EQUIPO = ['solo', 'equipo'];

const slugSchema = z
  .string()
  .trim()
  .min(2, 'slug debe tener al menos 2 caracteres')
  .max(120, 'slug no puede exceder 120 caracteres')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'slug debe estar en formato kebab-case (minúsculas, números y guiones)'
  )
  .refine((val) => val !== 'admin', 'El slug "admin" está reservado');

const slugParamSchema = z.object({
  slug: slugSchema,
});

const imagenParamsSchema = z.object({
  id: uuidSchema,
  imagenId: uuidSchema,
});

const booleanQuerySchema = z
  .enum(['true', 'false'])
  .transform((val) => val === 'true')
  .optional();

const categoriaProyectoSchema = z.enum(CATEGORIAS_PROYECTO, {
  error: `categoria debe ser una de: ${CATEGORIAS_PROYECTO.join(', ')}`,
});

const listPublicQuerySchema = z.object({
  destacado: booleanQuerySchema,
  categoria: categoriaProyectoSchema.optional(),
});

const listAdminQuerySchema = z.object({
  estado: z.enum(ESTADOS_PROYECTO).optional(),
  destacado: booleanQuerySchema,
  categoria: categoriaProyectoSchema.optional(),
});

const tecnologiaIdsSchema = z
  .array(uuidSchema)
  .max(50, 'No puedes asociar más de 50 tecnologías')
  .optional();

const createProyectoSchema = z
  .object({
    slug: slugSchema,
    categoria: categoriaProyectoSchema,
    cliente: nullableTextSchema(200, 'cliente'),
    rol: nullableTextSchema(150, 'rol'),
    titulo: z.string().trim().min(1, 'titulo es requerido').max(200),
    descripcion_corta: z
      .string()
      .trim()
      .min(1, 'descripcion_corta es requerida')
      .max(500),
    descripcion: nullableTextSchema(10000, 'descripcion'),
    problema: nullableTextSchema(5000, 'problema'),
    solucion: nullableTextSchema(5000, 'solucion'),
    resultado: nullableTextSchema(5000, 'resultado'),
    retos_tecnicos: nullableTextSchema(5000, 'retos_tecnicos'),
    repo_url: nullableSafeUrlSchema,
    demo_url: nullableSafeUrlSchema,
    gif_demo_url: nullableSafeUrlSchema,
    tiempo_desarrollo: nullableTextSchema(100, 'tiempo_desarrollo'),
    tipo_equipo: z.preprocess(
      (val) => (val === '' ? null : val),
      z
        .enum(TIPOS_EQUIPO, {
          error: `tipo_equipo debe ser uno de: ${TIPOS_EQUIPO.join(', ')}`,
        })
        .nullable()
        .optional()
    ),
    destacado: z.boolean().optional(),
    estado: z
      .enum(ESTADOS_PROYECTO, {
        error: `estado debe ser uno de: ${ESTADOS_PROYECTO.join(', ')}`,
      })
      .optional(),
    orden: z.number().int().min(0).max(9999).optional(),
    og_image_url: nullableSafeUrlSchema,
    meta_title: nullableTextSchema(160, 'meta_title'),
    meta_description: nullableTextSchema(320, 'meta_description'),
    fecha_inicio: nullableIsoDateSchema,
    fecha_fin: nullableIsoDateSchema,
    tecnologia_ids: tecnologiaIdsSchema,
  })
  .refine(
    (data) => !data.fecha_inicio || !data.fecha_fin || data.fecha_fin >= data.fecha_inicio,
    {
      message: 'fecha_fin no puede ser anterior a fecha_inicio',
      path: ['fecha_fin'],
    }
  );

const updateProyectoSchema = z
  .object({
    slug: slugSchema.optional(),
    categoria: categoriaProyectoSchema.optional(),
    cliente: nullableTextSchema(200, 'cliente'),
    rol: nullableTextSchema(150, 'rol'),
    titulo: z.string().trim().min(1, 'titulo no puede estar vacío').max(200).optional(),
    descripcion_corta: z
      .string()
      .trim()
      .min(1, 'descripcion_corta no puede estar vacía')
      .max(500)
      .optional(),
    descripcion: nullableTextSchema(10000, 'descripcion'),
    problema: nullableTextSchema(5000, 'problema'),
    solucion: nullableTextSchema(5000, 'solucion'),
    resultado: nullableTextSchema(5000, 'resultado'),
    retos_tecnicos: nullableTextSchema(5000, 'retos_tecnicos'),
    repo_url: nullableSafeUrlSchema,
    demo_url: nullableSafeUrlSchema,
    gif_demo_url: nullableSafeUrlSchema,
    tiempo_desarrollo: nullableTextSchema(100, 'tiempo_desarrollo'),
    tipo_equipo: createProyectoSchema.shape.tipo_equipo,
    destacado: z.boolean().optional(),
    estado: z
      .enum(ESTADOS_PROYECTO, {
        error: `estado debe ser uno de: ${ESTADOS_PROYECTO.join(', ')}`,
      })
      .optional(),
    orden: z.number().int().min(0).max(9999).optional(),
    og_image_url: nullableSafeUrlSchema,
    meta_title: nullableTextSchema(160, 'meta_title'),
    meta_description: nullableTextSchema(320, 'meta_description'),
    fecha_inicio: nullableIsoDateSchema,
    fecha_fin: nullableIsoDateSchema,
    tecnologia_ids: tecnologiaIdsSchema,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo válido para actualizar',
  })
  .refine(
    (data) => !data.fecha_inicio || !data.fecha_fin || data.fecha_fin >= data.fecha_inicio,
    {
      message: 'fecha_fin no puede ser anterior a fecha_inicio',
      path: ['fecha_fin'],
    }
  );

const createImagenSchema = z.object({
  url: safeUrlSchema,
  caption: nullableTextSchema(300, 'caption'),
  orden: z.number().int().min(0).max(9999).optional(),
});

const updateImagenSchema = z
  .object({
    url: safeUrlSchema.optional(),
    caption: nullableTextSchema(300, 'caption'),
    orden: z.number().int().min(0).max(9999).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo válido para actualizar',
  });

const router = Router();

// Rutas admin declaradas ANTES de /:slug para evitar colisiones
router.get(
  '/admin',
  requireAuth,
  validate({ query: listAdminQuerySchema }),
  getProyectosAdminController
);
router.get(
  '/admin/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  getProyectoAdminByIdController
);

// Rutas públicas
router.get('/', validate({ query: listPublicQuerySchema }), getProyectosPublicosController);
router.get('/:slug', validate({ params: slugParamSchema }), getProyectoPublicoBySlugController);

// Escrituras protegidas de proyecto
router.post('/', requireAuth, validate({ body: createProyectoSchema }), createProyectoController);
router.put(
  '/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateProyectoSchema }),
  updateProyectoController
);
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), deleteProyectoController);

// Sub-recurso de imágenes
router.post(
  '/:id/imagenes',
  requireAuth,
  validate({ params: idParamSchema, body: createImagenSchema }),
  createProyectoImagenController
);
router.put(
  '/:id/imagenes/:imagenId',
  requireAuth,
  validate({ params: imagenParamsSchema, body: updateImagenSchema }),
  updateProyectoImagenController
);
router.delete(
  '/:id/imagenes/:imagenId',
  requireAuth,
  validate({ params: imagenParamsSchema }),
  deleteProyectoImagenController
);

export default router;
