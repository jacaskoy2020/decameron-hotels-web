interface DecameronLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
}

export function DecameronLogo({ variant = "light", compact = false }: DecameronLogoProps) {
  const isLight = variant === "light";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center rounded-xl shadow-sm ${
          compact ? "h-9 w-9" : "h-11 w-11"
        } ${isLight ? "bg-white/15 ring-1 ring-white/25" : "bg-decameron-navy"}`}
      >
        <svg
          viewBox="0 0 48 48"
          className={compact ? "h-7 w-7" : "h-8 w-8"}
          aria-hidden="true"
          fill="none"
        >
          {/* Sol dorado Decameron */}
          <circle cx="24" cy="18" r="9" fill="#FDB913" />
          <path
            d="M24 5v3M34 9l-2 2M14 9l2 2M37 18h-3M11 18h3"
            stroke="#F58220"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Palmera estilizada */}
          <path
            d="M24 31c0-6 1.5-10 4-13"
            stroke="#16A34A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M28 18c-3-2-6-1.5-8 1M28 18c2-2.5 5.5-2.5 7.5-.5M28 18c1.5 1 3.5 3 4 5.5"
            stroke="#22C55E"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Olas del Caribe */}
          <path
            d="M7 34c4-3 8-3 12 0s8 3 12 0 7-3 10 0"
            stroke="#38BDF8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M10 39c3.5-2.2 7-2.2 10.5 0s7 2.2 10.5 0 5.5-2 7-1"
            stroke="#F58220"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <span
          className={`block font-extrabold tracking-wider ${
            compact ? "text-sm" : "text-base"
          } ${isLight ? "text-white" : "text-decameron-navy"}`}
        >
          Hoteles Decameron
        </span>
        <span
          className={`block text-[10.5px] font-medium tracking-wide ${
            isLight ? "text-sky-100" : "text-decameron-gold"
          }`}
        >
          All Inclusive Hotels &amp; Resorts · Operaciones
        </span>
      </div>
    </div>
  );
}
