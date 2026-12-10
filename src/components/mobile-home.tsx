import { LINKEDIN } from "@/data/profile";

// Dock del celular: la única navegación en pantalla, al alcance del pulgar.
// Cada destino abre una hoja (MobileSheet). Usa anclas para que el botón
// "atrás" del teléfono cierre la hoja. El efecto de vidrio vive en globals.css
// (.liquid-glass).

const svg = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-[22px] w-[22px]",
} as const;

const ITEMS = [
  {
    href: "#proyectos",
    label: "Proyectos",
    icon: (
      <svg {...svg}>
        <path d="M2.5 6.5a2 2 0 0 1 2-2h4.6l2 2.2h8.4a2 2 0 0 1 2 2v9.3a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2z" />
      </svg>
    ),
  },
  {
    href: "#sobre",
    label: "Sobre mí",
    icon: (
      <svg {...svg}>
        <circle cx="12" cy="8.5" r="3.75" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </svg>
    ),
  },
  {
    href: "#contacto",
    label: "Contacto",
    icon: (
      <svg {...svg}>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M3.5 6.5 12 13l8.5-6.5" />
      </svg>
    ),
  },
  {
    href: LINKEDIN,
    label: "LinkedIn",
    external: true,
    icon: (
      <svg {...svg}>
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M8 10.5V16M8 7.75v.01M12 16v-5.5M12 13a2.5 2.5 0 0 1 5 0v3" />
      </svg>
    ),
  },
];

export function MobileHome() {
  return (
    <nav
      aria-label="Secciones"
      className="liquid-glass fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5"
    >
      {ITEMS.map((item) => (
        <a
          key={item.label}
          href={item.href}
          {...(item.external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="press flex w-[74px] flex-col items-center gap-1 rounded-full py-2 text-ink active:bg-ink/8"
        >
          {item.icon}
          <span className="text-[11px] font-medium tracking-wide text-muted">
            {item.label}
          </span>
        </a>
      ))}
    </nav>
  );
}
