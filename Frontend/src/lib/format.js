const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function formatFechaMesAnio(isoDate) {
  if (!isoDate) return '';
  const [year, month] = String(isoDate).split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return String(isoDate);
  return `${MESES_CORTOS[month - 1]} ${year}`;
}

export function formatRangoFechas(inicio, fin) {
  const ini = formatFechaMesAnio(inicio);
  const end = fin ? formatFechaMesAnio(fin) : 'Actualidad';
  if (!ini && !fin) return '';
  if (!ini) return end;
  return `${ini} – ${end}`;
}

export const CATEGORIA_LABELS = {
  ciberseguridad: 'Ciberseguridad',
  fullstack: 'Full Stack',
  backend: 'Backend',
  herramientas: 'Herramientas',
  devops: 'DevOps',
  base_datos: 'Bases de datos',
  frontend: 'Frontend',
  movil: 'Móvil',
  ia: 'IA',
  otros: 'Otros',
};

export const CATEGORIA_ORDER = [
  'ciberseguridad',
  'fullstack',
  'backend',
  'herramientas',
  'devops',
  'base_datos',
  'frontend',
  'movil',
  'ia',
  'otros',
];

export const TIPO_TECNOLOGIA_LABELS = {
  lenguaje: 'Lenguaje',
  framework: 'Framework',
  libreria: 'Librería',
  base_datos: 'Base de datos',
  herramienta: 'Herramienta',
  plataforma: 'Plataforma',
  otros: 'Otros',
};

export const TIPO_TECNOLOGIA_ORDER = [
  'lenguaje',
  'framework',
  'libreria',
  'base_datos',
  'herramienta',
  'plataforma',
  'otros',
];

export const TIPO_EXPERIENCIA_LABELS = {
  laboral: 'Laboral',
  freelance: 'Freelance',
  personal: 'Proyecto personal',
};

export const TIPO_EDUCACION_LABELS = {
  certificacion: 'Certificación',
  educacion: 'Educación',
};

export function getInitials(name = 'Dering Salazar') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
