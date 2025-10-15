import { NAV_ITEMS } from "../../shared/constants/navigation";

const baseSidebarClass =
  "flex h-full flex-col justify-between rounded-3xl border border-slate-800/40 bg-slate-900/60 p-6 text-slate-100 shadow-brand-card backdrop-blur";

const combineClasses = (...classes) => classes.filter(Boolean).join(" ");

export function NavigationSidebar({
  activeSection,
  onNavigate,
  onAddNews,
  onLogout,
  navItems = NAV_ITEMS,
  className,
}) {
  const containerClassName = combineClasses(baseSidebarClass, className);

  return (
    <aside className={containerClassName}>
      <div className="mb-8 flex items-center gap-3 text-lg font-semibold">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-primary text-xl text-white shadow-lg">
          <i className="fa-solid fa-newspaper" aria-hidden="true"></i>
        </span>
        <span className="tracking-tight">Noticias 24/7</span>
      </div>

      <nav aria-label="Secciones principales">
        <ul className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = item.label === activeSection;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className={combineClasses(
                    "w-full rounded-2xl px-4 py-3 text-left text-base font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                    isActive
                      ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/40"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  )}
                  onClick={() => onNavigate?.(item.label)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={item.label}
                  title={item.label}
                >
                  <span className="flex items-center gap-3">
                    <i className={`${item.icon} text-lg`} aria-hidden="true"></i>
                    <span>{item.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        className="mt-8 inline-flex items-center justify-center rounded-2xl bg-brand-primary px-4 py-3 text-base font-semibold text-white shadow-lg shadow-brand-primary/40 transition hover:bg-brand-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        onClick={() => onAddNews?.()}
        aria-label="Añadir noticia"
        title="Añadir noticia"
      >
        <span className="flex items-center gap-2">
          <i className="fa-solid fa-pen-to-square" aria-hidden="true"></i>
          <span>Añadir noticia</span>
        </span>
      </button>
      <button
        type="button"
        className="mt-4 inline-flex items-center justify-center rounded-2xl border border-slate-700 px-4 py-3 text-base font-semibold text-slate-200 transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        onClick={() => onLogout?.()}
        aria-label="Cerrar sesión"
        title="Cerrar sesión"
      >
        <span className="flex items-center gap-2">
          <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
          <span>Cerrar sesión</span>
        </span>
      </button>
    </aside>
  );
}
