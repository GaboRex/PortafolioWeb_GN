export function Footer() {
  return (
    <footer className="border-t border-line pt-7 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] md:pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))] text-sm text-muted">
      <div className="shell">
        © {new Date().getFullYear()} Gabriel Giovanni Neme Benitez
      </div>
    </footer>
  );
}