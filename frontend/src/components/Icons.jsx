// Iconos en SVG en línea: sin dependencias externas y sin peticiones de red.
// Todos heredan el color del texto (stroke="currentColor") y el tamaño por prop.

const base = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export const IconCouncil = ({ size = 20 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="7" r="3" />
    <circle cx="5" cy="16" r="2.5" />
    <circle cx="19" cy="16" r="2.5" />
    <path d="M12 10v3M9.5 14.5 7 15M14.5 14.5 17 15" />
  </svg>
);

export const IconPlus = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconChat = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 20.5l1.5-4.4A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4Z" />
  </svg>
);

// Etapa 1 — opiniones independientes
export const IconVoices = ({ size = 18 }) => (
  <svg {...base(size)}>
    <rect x="3" y="4" width="7" height="7" rx="1.5" />
    <rect x="14" y="4" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

// Etapa 2 — evaluación cruzada
export const IconScale = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 4v16M7 20h10M5 8h14" />
    <path d="M5 8 2.5 14a2.8 2.8 0 0 0 5 0Z" />
    <path d="M19 8l2.5 6a2.8 2.8 0 0 1-5 0Z" />
  </svg>
);

// Etapa 3 — síntesis
export const IconGavel = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M13.5 3.5 20.5 10.5" />
    <path d="m10 7 7 7-2.5 2.5-7-7Z" />
    <path d="M4 20h9" />
    <path d="m7.5 16.5 3-3" />
  </svg>
);

export const IconTrophy = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M7 4h10v5a5 5 0 0 1-10 0Z" />
    <path d="M7 6H4.5a2.5 2.5 0 0 0 2.5 4M17 6h2.5a2.5 2.5 0 0 1-2.5 4" />
    <path d="M12 14v3M9 20h6" />
  </svg>
);

export const IconSpark = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
  </svg>
);

export const IconArrowDown = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);

export const IconSend = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M4 12 20 4l-3 8 3 8Z" />
    <path d="M4 12h13" />
  </svg>
);
