"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { About } from "./about";
import { Contact } from "./contact";
import { Hero } from "./hero";
import { MobileHome } from "./mobile-home";
import { MobileSheet } from "./mobile-sheet";
import { Projects } from "./projects";

type WindowId = "proyectos" | "sobre" | "contacto";

const WINDOWS: { id: WindowId; label: string; hash: string; meta: string }[] = [
  { id: "proyectos", label: "Proyectos", hash: "#proyectos", meta: "4 proyectos" },
  { id: "sobre", label: "Sobre mí", hash: "#sobre", meta: "Perfil, stack y servicios" },
  { id: "contacto", label: "Contacto", hash: "#contacto", meta: "Escríbeme" },
];

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeDesktop(onChange: () => void) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

// El servidor no conoce el ancho de pantalla, así que siempre responde `false`.
// Por eso nada de lo que se ve al cargar depende de este valor: el diseño de
// cada tamaño lo decide el CSS (md:hidden / hidden md:flex). Solo se usa
// después de hidratar, para desmontar lo que el CSS ya oculta y para que los
// enlaces con ancla abran ventanas en escritorio.
function useIsDesktop() {
  return useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
}

type OpenWindow = { id: WindowId; z: number; x: number; y: number };

export function Desk() {
  const isDesktop = useIsDesktop();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<OpenWindow[]>([]);
  // Hoja abierta en celular (una a la vez).
  const [sheet, setSheet] = useState<WindowId | null>(null);

  const openWindow = (id: WindowId) => {
    setOpen((prev) => {
      const top = prev.reduce((max, w) => Math.max(max, w.z), 0) + 1;
      const existing = prev.find((w) => w.id === id);
      if (existing) {
        return prev.map((w) => (w.id === id ? { ...w, z: top } : w));
      }
      // Las ventanas nuevas se escalonan para que no tapen una a otra por completo.
      const step = prev.length % 5;
      return [
        ...prev,
        { id, z: top, x: 48 + step * 36, y: 40 + step * 36 },
      ];
    });
  };

  const focusWindow = (id: WindowId) => {
    setOpen((prev) => {
      const top = prev.reduce((max, w) => Math.max(max, w.z), 0);
      return prev.map((w) =>
        w.id === id && w.z !== top ? { ...w, z: top + 1 } : w,
      );
    });
  };

  const closeWindow = (id: WindowId) => {
    setOpen((prev) => prev.filter((w) => w.id !== id));
  };

  // Toda la navegación usa anclas (#proyectos, #sobre, #contacto): en
  // escritorio abren la ventana; en celular, la hoja. Como abrir agrega una
  // entrada al historial, el botón "atrás" del teléfono cierra la hoja.
  useEffect(() => {
    const fromHash = () => {
      const match = WINDOWS.find((w) => w.hash === window.location.hash);
      if (isDesktop) {
        if (match) openWindow(match.id);
      } else {
        setSheet(match ? match.id : null);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [isDesktop]);

  const closeSheet = () => {
    setSheet(null);
    // Quita el ancla sin sumar otra entrada al historial.
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const contentFor: Record<WindowId, React.ReactNode> = {
    proyectos: <Projects />,
    sobre: <About />,
    contacto: <Contact />,
  };

  return (
    <>
      {/* El hero se dibuja una sola vez para ambos tamaños: ya no se repite
          su entrada al pasar del diseño móvil al de ventanas. */}
      <div ref={containerRef} className="relative">
        <Hero />

        <div className="absolute right-[clamp(1.5rem,4vw,4rem)] top-1/2 hidden -translate-y-1/2 flex-col gap-7 md:flex">
          {WINDOWS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => openWindow(w.id)}
              aria-label={`Abrir ${w.label}`}
              className="press group flex w-28 flex-col items-center gap-2 rounded-xl p-2 text-center text-ink hover:bg-ink/8"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-16 w-16 text-accent drop-shadow-[0_6px_10px_rgb(0_0_0/0.18)]"
                fill="currentColor"
                fillOpacity={0.18}
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinejoin="round"
              >
                <path d="M2.5 6.5a2 2 0 0 1 2-2h4.6l2 2.2h8.4a2 2 0 0 1 2 2v9.3a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2z" />
                <path d="M2.5 10h19" fill="none" />
              </svg>
              <span className="text-[15px] font-medium">{w.label}</span>
            </button>
          ))}
        </div>

        {isDesktop &&
          open.map((w) => (
            <DeskWindow
              key={w.id}
              title={WINDOWS.find((x) => x.id === w.id)?.label ?? ""}
              meta={WINDOWS.find((x) => x.id === w.id)?.meta ?? ""}
              x={w.x}
              y={w.y}
              z={w.z}
              constraints={containerRef}
              onFocus={() => focusWindow(w.id)}
              onClose={() => closeWindow(w.id)}
            >
              {contentFor[w.id]}
            </DeskWindow>
          ))}
      </div>

      {/* Pantalla de inicio del celular. Viene en el HTML del servidor y el
          CSS la oculta en escritorio desde el primer cuadro; tras hidratar se
          desmonta ahí. */}
      {!isDesktop && (
        <div className="md:hidden">
          <MobileHome />
          <AnimatePresence>
            {sheet && (
              <MobileSheet
                key={sheet}
                title={WINDOWS.find((w) => w.id === sheet)?.label ?? ""}
                onClose={closeSheet}
              >
                {contentFor[sheet]}
              </MobileSheet>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}

function DeskWindow({
  title,
  meta,
  x,
  y,
  z,
  constraints,
  onFocus,
  onClose,
  children,
}: {
  title: string;
  meta: string;
  x: number;
  y: number;
  z: number;
  constraints: React.RefObject<HTMLDivElement | null>;
  onFocus: () => void;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const controls = useDragControls();

  return (
    <motion.div
      role="dialog"
      aria-label={title}
      drag
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragConstraints={constraints}
      dragElastic={0}
      onPointerDownCapture={onFocus}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      style={{ left: x, top: y, zIndex: z }}
      className="absolute flex h-[min(72vh,640px)] w-[min(900px,calc(100%-3rem))] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-[0_28px_60px_-24px_rgb(0_0_0/0.45)]"
    >
      <div
        onPointerDown={(e) => controls.start(e)}
        className="flex shrink-0 cursor-grab touch-none select-none items-center gap-4 border-b border-line bg-paper px-4 py-2.5 active:cursor-grabbing"
      >
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Cerrar ${title}`}
            className="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#ff5f57] ring-1 ring-black/10 hover:brightness-90"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 10 10"
              className="h-2 w-2 scale-0 text-black/60 transition-transform group-hover:scale-100"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
            >
              <path d="M2 2l6 6M8 2l-6 6" />
            </svg>
          </button>
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-[#febc2e] ring-1 ring-black/10" />
          <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-[#28c840] ring-1 ring-black/10" />
        </div>
        <div className="flex flex-1 items-center justify-center gap-2 text-[15px] font-medium text-ink">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4 text-accent"
            fill="currentColor"
            fillOpacity={0.2}
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinejoin="round"
          >
            <path d="M2.5 6.5a2 2 0 0 1 2-2h4.6l2 2.2h8.4a2 2 0 0 1 2 2v9.3a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2z" />
          </svg>
          {title}
        </div>
        <span aria-hidden="true" className="w-[52px]" />
      </div>
      <div className="desk-window min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {children}
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-line bg-paper px-5 py-2 text-[13px] text-muted">
        <span>{meta}</span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent2" />
          Listo
        </span>
      </div>
    </motion.div>
  );
}
