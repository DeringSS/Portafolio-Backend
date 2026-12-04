import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { generalLimiter } from './middleware/rateLimit.middleware.js';
import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import perfilRoutes from './routes/perfil.routes.js';
import educacionRoutes from './routes/educacion.routes.js';
import experienciaRoutes from './routes/experiencia.routes.js';
import tecnologiaRoutes from './routes/tecnologia.routes.js';
import habilidadRoutes from './routes/habilidad.routes.js';
import proyectoRoutes from './routes/proyecto.routes.js';
import mensajeRoutes from './routes/mensaje.routes.js';
import cvRoutes from './routes/cv.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', env.trustProxy);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error('CORS_NOT_ALLOWED'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '50kb' }));

// Health check exento del rate limiter para no bloquear sondeos de Render/PaaS
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', generalLimiter);

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/perfil', perfilRoutes);
app.use('/api/educacion', educacionRoutes);
app.use('/api/experiencia', experienciaRoutes);
app.use('/api/tecnologia', tecnologiaRoutes);
app.use('/api/habilidad', habilidadRoutes);
app.use('/api/proyecto', proyectoRoutes);
app.use('/api/mensaje', mensajeRoutes);
app.use('/api/cv', cvRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
