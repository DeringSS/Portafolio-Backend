const MESES_POR_IDIOMA = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const ACTUALIDAD_POR_IDIOMA = {
  es: 'Actualidad',
  en: 'Present',
};

function formatFechaMesAnio(isoDate, lang = 'es') {
  if (!isoDate) return '';
  const [year, month] = String(isoDate).split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return String(isoDate);
  const meses = MESES_POR_IDIOMA[lang] || MESES_POR_IDIOMA.es;
  return `${meses[month - 1]} ${year}`;
}

export function formatRangoFechas(inicio, fin, lang = 'es') {
  const ini = formatFechaMesAnio(inicio, lang);
  const present = ACTUALIDAD_POR_IDIOMA[lang] || ACTUALIDAD_POR_IDIOMA.es;
  const end = fin ? formatFechaMesAnio(fin, lang) : present;
  if (!ini && !fin) return '';
  if (!ini) return end;
  return `${ini} – ${end}`;
}

export const CATEGORIA_ORDER = [
  'frontend',
  'backend',
  'fullstack',
  'base_datos',
  'diseno_3d',
  'herramientas',
  'devops',
  'ciberseguridad',
  'movil',
  'ia',
  'otros',
];

export const TIPO_TECNOLOGIA_ORDER = [
  'lenguaje',
  'framework',
  'libreria',
  'base_datos',
  'herramienta',
  'plataforma',
  'otros',
];

export const CATEGORIAS_PROYECTO = ['Laboral', 'Freelance', 'Universidad'];

export function getInitials(name = 'Dering Salazar') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
