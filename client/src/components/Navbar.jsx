import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "◧", end: true },
  { to: "/inventory", label: "Inventory", icon: "▤" },
  { to: "/sell", label: "Sell", icon: "↗" },
  { to: "/buy", label: "Buy", icon: "↙" },
  { to: "/trade", label: "Trade", icon: "⇄" },
  { to: "/transactions", label: "History", icon: "☰" },
];

const infoLinks = [
  { to: "/about", label: "About", icon: "ⓘ" },
  { to: "/contact", label: "Contact", icon: "☎" },
];

function linkClasses({ isActive }) {
  return [
    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
    isActive ? "shadow-[inset_3px_0_0_0_#22D3A5]" : "hover:opacity-95",
  ].join(" ");
}

function mobileLinkClasses({ isActive }) {
  return [
    "flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 px-0.5 py-2 text-[10px] leading-tight tracking-tight text-center",
    isActive ? "text-sellFg" : "text-muted",
  ].join(" ");
}

function SunIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.6M12 18.9v2.6M4.6 4.6l1.85 1.85M17.55 17.55l1.85 1.85M2.5 12h2.6M18.9 12h2.6M4.6 19.4l1.85-1.85M17.55 6.45l1.85-1.85" />
    </svg>
  );
}

function MoonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" {...props}>
      <path d="M20.6 15.1A8.6 8.6 0 1 1 8.9 3.4a7 7 0 0 0 11.7 11.7Z" />
    </svg>
  );
}

function ThemeButton({ theme, onClick, compact = false }) {
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border text-xs font-medium hover:border-muted ${
        compact ? "p-1.5" : "py-1.5 pl-1.5 pr-3"
      }`}
      style={{
        backgroundColor: "rgb(var(--color-surface2))",
        color: "rgb(var(--color-ivory))",
        borderColor: "rgb(var(--color-line))",
      }}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-sellFg">
        {isDark ? <MoonIcon /> : <SunIcon />}
      </span>
      {!compact && <span>{isDark ? "Dark" : "Light"}</span>}
    </button>
  );
}

function IconLink({ to, label, icon }) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm hover:border-muted"
      style={({ isActive }) => ({
        backgroundColor: "rgb(var(--color-surface2))",
        borderColor: "rgb(var(--color-line))",
        color: isActive ? "rgb(var(--color-sell-fg))" : "rgb(var(--color-ivory))",
      })}
    >
      <span aria-hidden="true">{icon}</span>
    </NavLink>
  );
}

export default function Navbar({ theme, onToggleTheme }) {
  const panelStyle = {
    backgroundColor: "rgb(var(--color-surface))",
    borderColor: "rgb(var(--color-line))",
    color: "rgb(var(--color-ivory))",
  };

  return (
    <>
      {/* Desktop / tablet sidebar */}
      <aside className="hidden md:flex md:flex-col w-56 lg:w-60 shrink-0 border-r px-3 py-5 gap-1" style={panelStyle}>
        <div className="px-3 mb-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/ss.jfif"
              alt="StarSolutions logo"
              className="h-9 w-9 rounded-lg object-cover border border-line shrink-0"
            />
            <p className="font-mono text-sellFg text-xs tracking-widest truncate">StarSolutions</p>
          </div>
        </div>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={linkClasses}
            style={({ isActive }) => ({
              backgroundColor: isActive ? "rgb(var(--color-surface2))" : "transparent",
              color: isActive ? "rgb(var(--color-ivory))" : "rgb(var(--color-muted))",
            })}
          >
            <span className="w-5 text-center text-base leading-none">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}

        <div className="mt-3 pt-3 border-t border-line flex flex-col gap-1">
          <p className="px-3 pb-1 text-[10px] uppercase tracking-wide text-muted">Info</p>
          {infoLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={linkClasses}
              style={({ isActive }) => ({
                backgroundColor: isActive ? "rgb(var(--color-surface2))" : "transparent",
                color: isActive ? "rgb(var(--color-ivory))" : "rgb(var(--color-muted))",
              })}
            >
              <span className="w-5 text-center text-base leading-none">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="mt-auto pt-4 flex flex-col gap-3 border-t border-line px-3">
          <ThemeButton theme={theme} onClick={onToggleTheme} />
          <p className="text-[11px] text-muted font-mono">v1.0 · local inventory</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b backdrop-blur gap-2" style={panelStyle}>
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/ss.jfif"
            alt="StarSolutions logo"
            className="h-8 w-8 rounded-lg object-cover border border-line shrink-0"
          />
          <p className="font-mono text-sellFg text-[10px] tracking-widest truncate">StarSolutions</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {infoLinks.map((l) => (
            <IconLink key={l.to} to={l.to} label={l.label} icon={l.icon} />
          ))}
          <ThemeButton theme={theme} onClick={onToggleTheme} compact />
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex gap-0.5 backdrop-blur border-t pb-[env(safe-area-inset-bottom)]" style={panelStyle}>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={mobileLinkClasses}
            style={({ isActive }) => ({
              color: isActive ? "rgb(var(--color-sell-fg))" : "rgb(var(--color-muted))",
            })}
          >
            {({ isActive }) => (
              <>
                <span className={`text-base leading-none transition-transform ${isActive ? "-translate-y-0.5" : ""}`}>{l.icon}</span>
                {l.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
