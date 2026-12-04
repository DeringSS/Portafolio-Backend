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
  backend: 'Backend',
  herramientas: 'Herramientas',
  devops: 'DevOps',
  base_datos: 'Bases de datos',
  frontend: 'Frontend',
  otros: 'Otros',
};

export const CATEGORIA_ORDER = [
  'ciberseguridad',
  'backend',
  'herramientas',
  'devops',
  'base_datos',
  'frontend',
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
