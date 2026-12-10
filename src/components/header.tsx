import { ThemeToggle } from "./theme-toogle";

const LINKS = [
  { href: "#proyectos", label: "Proyectos" },
  { href: "#sobre", label: "Sobre mí" },
  { href: "#contacto", label: "Contacto" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b pt-[env(safe-area-inset-top,0px)] border-line bg-paper/90 backdrop-blur">
      <nav className="shell flex h-[60px] items-center justify-between">
<a
  href="#top"
  aria-label="Gabriel Neme, volver al inicio"
  className="flex items-center gap-3"
>
  <span
    aria-hidden="true"
    className="relative grid h-9 w-9 place-items-center rounded-[10px] bg-ink font-display text-lg font-extrabold text-paper"
  >
    G
    <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-paper" />
  </span>
  <span className="hidden text-[15px] text-muted sm:inline">Portafolio</span>
</a>

        <div className="flex items-center gap-3 text-[15px] text-muted sm:gap-6">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hidden transition-colors hover:text-ink sm:block"
            >
              {l.label}
            </a>
          ))}

          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}