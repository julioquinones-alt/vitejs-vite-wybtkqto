/* Configuración estática de la estructura del dashboard.
   Los valores numéricos viven en data.js; aquí van los textos,
   íconos y el orden de filas/cards por sección. */

export const ORDER = ['mx', 'ar', 'co', 'br'];
export const FLAG = { mx: '🇲🇽', ar: '🇦🇷', co: '🇨🇴', br: '🇧🇷' };
export const NAME = { mx: 'México', ar: 'Argentina', co: 'Colombia', br: 'Brasil' };

export const TABS = [
  { country: 'todos', label: 'Todos', flag: null },
  { country: 'mx', label: 'México', flag: '🇲🇽' },
  { country: 'ar', label: 'Argentina', flag: '🇦🇷' },
  { country: 'co', label: 'Colombia', flag: '🇨🇴' },
  { country: 'br', label: 'Brasil', flag: '🇧🇷' },
];

/* íconos SVG como componentes ligeros (stroke currentColor) */
export const Icons = {
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  offboarding: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
      <path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
    </svg>
  ),
  cart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 3h2l2 12h11l2-8H6" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="17" cy="20" r="1" />
    </svg>
  ),
  monitor: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M8 21h8" />
    </svg>
  ),
  box: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7l8-4 8 4v10l-8 4-8-4V7z" />
      <path d="M4 7l8 4 8-4" />
    </svg>
  ),
  boxOut: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7l8-4 8 4v10l-8 4-8-4V7z" />
      <path d="M4 7l8 4 8-4" />
      <path d="M12 11v10" />
    </svg>
  ),
  scan: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
      <path d="M3 12h18" />
    </svg>
  ),
  clipboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M7 8h10M7 12h6" />
      <path d="M8 21h8" />
    </svg>
  ),
  monitorSmall: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M8 21h8" />
      <path d="M9 11l2 2 4-4" />
    </svg>
  ),
  doc: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </svg>
  ),
  onboarding: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M8 7l-5 5 5 5" />
      <path d="M3 12h12" />
      <path d="M15 21h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4" />
    </svg>
  ),
  warehouseIn: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8" />
      <path d="M12 16v4" />
    </svg>
  ),
  parada: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M8 21h8" />
    </svg>
  ),
  config: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 2l3 3-3 3-3-3z" />
      <path d="M4 12l3 3 3-3M14 12l3 3 3-3" />
    </svg>
  ),
};

/* Banner de ENTRADA: métricas de "próximas a llegar" */
export const ARRIVAL_BANNER = {
  title: '93 herramientas próximas a llegar',
  subtitle: 'Están en tránsito y aún no ingresan a bodega',
  groups: [
    {
      fixed: false,
      metrics: [
        { icon: 'offboarding', eyebrow: 'Offboarding', value: '35', unit: 'Servicios', note: '(38 herramientas)', divide: true },
        { icon: 'shield', eyebrow: 'Diagnóstico / Garantía', value: '18', unit: 'Servicios', note: '(20 herramientas)', divide: false },
      ],
    },
    {
      fixed: true,
      metrics: [
        { icon: 'cart', eyebrow: 'Buy & Hold', value: '14', unit: 'Órdenes', note: '(15 herramientas)', divide: true },
        { icon: 'parada', eyebrow: 'Parada en Bodega', value: '9', unit: 'Órdenes', note: '(9 herramientas)', divide: true },
        { icon: 'box', eyebrow: 'Stock Propio', value: '11', unit: 'Órdenes', note: '(11 herramientas)', divide: false },
      ],
    },
  ],
};

/* Banner de SALIDA: métricas de "próximas a salir" */
export const DEPARTURE_BANNER = {
  title: '22 herramientas próximas a salir',
  subtitle: 'Pronto comenzarán su proceso de salida de bodega',
  metrics: [
    { icon: 'onboarding', eyebrow: 'Onboarding', value: '22', unit: 'Servicios', note: '(22 herramientas)' },
  ],
};

/* Cards con barras. Cada card: icono, título, descripción y las filas (mids). */
export const ENTRADA_CARDS = [
  {
    icon: 'scan',
    title: 'Por escanear',
    desc: 'Herramientas pendientes de escanear en recepción para inventariar',
    rows: ['acopio_esc', 'cross_esc'],
  },
  {
    icon: 'clipboard',
    title: 'Inventariar',
    desc: 'Herramientas en proceso de inventario para su almacenamiento',
    rows: ['revisar', 'dsn', 'config_inv'],
  },
];

export const SALIDA_CARDS = [
  {
    icon: 'check',
    title: 'Alistar',
    desc: 'Herramientas en proceso de alistamiento para su salida',
    rows: ['selecc', 'config_ali'],
  },
  {
    icon: 'doc',
    title: 'Listo para salir',
    desc: 'Herramientas escaneadas en recepción, listas para salir',
    rows: ['acopio_sal', 'cross_sal'],
  },
];

/* Metric-cards (Almacenadas / Salieron) con su gauge de efectividad */
export const ENTRADA_METRIC = {
  mid: 'almacenadas',
  icon: 'monitorSmall',
  desc: 'Completaron el proceso de inventariar en los últimos 3 días',
  efec: 'inventariar',
  efecDesc: 'Efectividad del proceso de inventariar en los últimos 3 días',
};

export const SALIDA_METRIC = {
  mid: 'salieron',
  icon: 'boxOut',
  desc: 'Completaron el proceso de alistar en los últimos 3 días',
  efec: 'alistar',
  efecDesc: 'Efectividad del proceso de alistar en los últimos 3 días',
};

/* Servicios pendientes (terciario) */
export const SERVICIOS_ROWS = [
  { key: 'dsn_hacer', unit: 'servicios logísticos', label: 'DSN por hacer', sub: 'Servicios que aún no completan el estado “Hacer DSN”.' },
  { key: 'wiping', unit: 'servicios logísticos', label: 'Wiping por hacer', sub: 'Órdenes o servicios con Wiping pendiente de completar.' },
  { key: 'otras_cfg', unit: 'config.', label: 'Otras configuraciones por hacer', sub: 'Configuraciones distintas de Wiping. Cada una cuenta por separado.' },
];
