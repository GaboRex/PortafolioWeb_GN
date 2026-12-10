"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";

// Curva de las hojas de iOS: arranca rápido y se asienta sin rebote.
const SHEET_EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Hoja que sube desde abajo, como en una app nativa. Usa <dialog> modal para
 * tener gratis el foco atrapado, el fondo inerte, Esc y el bloqueo del scroll
 * (globals.css bloquea el html mientras haya un dialog abierto).
 * Se arrastra hacia abajo desde la barra superior para cerrarla.
 */
export function MobileSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const controls = useDragControls();
  const reduce = useReducedMotion();
  // onClose cambia en cada render del padre; se guarda en una ref para no
  // volver a abrir el dialog cada vez.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Se recuerda quién abrió la hoja para devolverle el foco al cerrar.
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const onCancel = (e: Event) => {
      e.preventDefault(); // Esc: cerramos nosotros para animar la salida
      closeRef.current();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    // Cierra si se arrastró lo suficiente o si se soltó con impulso hacia abajo.
    if (info.offset.y > 110 || info.velocity.y > 450) onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />

      <motion.div
        drag="y"
        dragListener={false}
        dragControls={controls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 1 }}
        onDragEnd={onDragEnd}
        initial={reduce ? { opacity: 0 } : { y: "100%" }}
        animate={reduce ? { opacity: 1 } : { y: 0 }}
        exit={
          reduce
            ? { opacity: 0, transition: { duration: 0.15 } }
            : { y: "100%", transition: { duration: 0.28, ease: SHEET_EASE } }
        }
        transition={{ duration: 0.45, ease: SHEET_EASE }}
        className="absolute inset-x-0 bottom-0 top-[max(0.75rem,env(safe-area-inset-top,0px))] flex flex-col overflow-hidden rounded-t-[22px] bg-paper shadow-[0_-12px_40px_-12px_rgb(0_0_0/0.4)]"
      >
        {/* Barra de arrastre: solo desde acá se mueve la hoja, así el
            contenido conserva su scroll y el carrusel su deslizamiento. */}
        <div
          onPointerDown={(e) => controls.start(e)}
          className="relative flex h-14 shrink-0 touch-none select-none items-center justify-center border-b border-line"
        >
          <span aria-hidden="true" className="absolute top-2 h-1.5 w-10 rounded-full bg-line" />
          <span className="mt-1.5 text-[15px] font-semibold">{title}</span>
          <button
            type="button"
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Cerrar ${title}`}
            className="press absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-card text-muted">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.4}
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </span>
          </button>
        </div>

        <div className="sheet-body min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom,0px)]">
          {children}
        </div>
      </motion.div>
    </dialog>
  );
}
