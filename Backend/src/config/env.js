import 'dotenv/config';
import { z } from 'zod';

const DEFAULT_DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:3000'];

const optionalEnvString = (schema) =>
  z.preprocess((val) => (typeof val === 'string' && val.trim() === '' ? undefined : val), schema.optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  SUPABASE_URL: z
    .string({ error: 'SUPABASE_URL es requerida' })
    .trim()
    .url('SUPABASE_URL debe ser una URL válida')
    .refine(
      (u) => u.startsWith('https://') || u.startsWith('http://'),
      'SUPABASE_URL debe usar protocolo http o https'
    ),
  SUPABASE_ANON_KEY: z
    .string({ error: 'SUPABASE_ANON_KEY es requerida' })
    .trim()
    .min(1, 'SUPABASE_ANON_KEY no puede estar vacía'),
  CORS_ORIGIN: z.string().optional(),
  TRUST_PROXY: z.string().optional(),
  RESEND_API_KEY: optionalEnvString(z.string().trim().min(1)),
  CONTACT_NOTIFY_EMAIL: optionalEnvString(
    z.string().trim().email('CONTACT_NOTIFY_EMAIL debe ser un email válido')
  ),
  CONTACT_NOTIFY_FROM: optionalEnvString(z.string().trim().min(3).max(200)),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const campos = parsed.error.issues
    .map((issue) => `- ${issue.path.join('.') || 'ENV'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Configuración de entorno inválida:\n${campos}`);
}

const data = parsed.data;

function parseCorsOrigins(rawOrigin, nodeEnv) {
  const list = rawOrigin
    ? rawOrigin
        .split(',')
        .map((o) => o.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : [];

  if (list.length === 0) {
    if (nodeEnv === 'production') {
      throw new Error(
        'Configuración de entorno inválida:\n- CORS_ORIGIN: es requerida en producción con al menos un origen válido'
      );
    }
    return DEFAULT_DEV_ORIGINS;
  }

  for (const origin of list) {
    let url;
    try {
      url = new URL(origin);
    } catch {
      throw new Error(
        `Configuración de entorno inválida:\n- CORS_ORIGIN: contiene un origen inválido (${origin})`
      );
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error(
        'Configuración de entorno inválida:\n- CORS_ORIGIN: solo se permiten orígenes http o https'
      );
    }
  }

  return list;
}

function parseTrustProxy(rawTrustProxy, nodeEnv) {
  if (rawTrustProxy === undefined || rawTrustProxy.trim() === '') {
    return nodeEnv === 'production' ? 1 : false;
  }

  const value = rawTrustProxy.trim().toLowerCase();
  if (value === 'false' || value === '0') return false;
  if (value === 'true') return true;
  if (/^\d+$/.test(value)) return Number(value);
  return rawTrustProxy.trim();
}

export const env = {
  nodeEnv: data.NODE_ENV,
  port: data.PORT,
  supabaseUrl: data.SUPABASE_URL,
  supabaseAnonKey: data.SUPABASE_ANON_KEY,
  allowedOrigins: parseCorsOrigins(data.CORS_ORIGIN, data.NODE_ENV),
  trustProxy: parseTrustProxy(data.TRUST_PROXY, data.NODE_ENV),
  resendApiKey: data.RESEND_API_KEY || null,
  contactNotifyEmail: data.CONTACT_NOTIFY_EMAIL || null,
  contactNotifyFrom: data.CONTACT_NOTIFY_FROM || 'Portafolio <onboarding@resend.dev>',
};
