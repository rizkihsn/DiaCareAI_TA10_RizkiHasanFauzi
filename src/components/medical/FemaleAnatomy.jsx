import { ANATOMY_HOTSPOTS } from "../../constants/clinicalData";

/* Ilustrasi anatomi tubuh perempuan bergaya kaca 3D dengan pankreas & jalur glikemik interaktif */
export default function FemaleAnatomy({
  className = "",
  animate = true,
  riskLevel = "medium", // "low" | "medium" | "high"
  activeFeature = null,
  onSelectHotspot = null,
  showHotspots = true,
}) {
  const half =
    "M180 98 L167 98 L166 111 C146 115 123 119 112 133 C101 146 98 168 94 198 L87 258 C85 274 82 288 80 304 L95 307 C102 293 106 277 110 257 L122 201 C126 218 134 236 141 254 C135 274 126 294 125 320 C124 348 131 378 135 412 L139 436 L167 436 L171 372 C173 349 175 336 180 328 Z";

  const ribs = [
    [149, 138],
    [145, 154],
    [143, 170],
    [146, 186],
  ];

  const glowColors = {
    low: { main: "#0B9488", soft: "#2DD4BF", pancA: "#5EEAD4", pancB: "#0B9488" },
    medium: { main: "#F59E0B", soft: "#FBBF24", pancA: "#FDE68A", pancB: "#F59E0B" },
    high: { main: "#F05252", soft: "#FB7185", pancA: "#FCA5A5", pancB: "#E11D48" },
  }[riskLevel] || {
    main: "#F05252",
    soft: "#FB7185",
    pancA: "#FCA5A5",
    pancB: "#E11D48",
  };

  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 360 456"
        className={`h-full w-full ${animate ? "anim-floaty" : ""}`}
        role="img"
        aria-label="Ilustrasi anatomi pasien perempuan dengan fokus organ pankreas dan jalur metabolik diabetes"
      >
        <defs>
          {/* Siluet 3D kaca translusen */}
          <linearGradient id="fa-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".96" />
            <stop offset="48%" stopColor="#DFF4F2" stopOpacity=".88" />
            <stop offset="100%" stopColor="#8FDAD4" stopOpacity=".65" />
          </linearGradient>
          <linearGradient id="fa-inner-shade" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".6" />
            <stop offset="45%" stopColor="#0284C7" stopOpacity=".08" />
            <stop offset="100%" stopColor="#0B9488" stopOpacity=".18" />
          </linearGradient>
          <radialGradient id="fa-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={glowColors.main} stopOpacity=".78" />
            <stop offset="55%" stopColor={glowColors.soft} stopOpacity=".22" />
            <stop offset="100%" stopColor={glowColors.main} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fa-pedestal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0B9488" stopOpacity=".24" />
            <stop offset="70%" stopColor="#0284C7" stopOpacity=".08" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fa-panc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={glowColors.pancA} />
            <stop offset="100%" stopColor={glowColors.pancB} />
          </linearGradient>
          <linearGradient id="fa-scan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284C7" stopOpacity="0" />
            <stop offset="50%" stopColor="#0B9488" stopOpacity=".24" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </linearGradient>
          <clipPath id="fa-clip">
            <path d={half} />
            <path d={half} transform="translate(360 0) scale(-1 1)" />
          </clipPath>
        </defs>

        {/* Pedestal holografik di bawah kaki */}
        <ellipse cx="180" cy="438" rx="96" ry="11" fill="url(#fa-pedestal)" />
        <ellipse
          cx="180"
          cy="438"
          rx="72"
          ry="6"
          fill="none"
          stroke="#0B9488"
          strokeOpacity=".25"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Halo energi glikemik */}
        <circle cx="184" cy="212" r="142" fill="url(#fa-glow)" className="glow-dot" />

        {/* Badan utama 3D */}
        <g>
          <path
            d={half}
            fill="url(#fa-body)"
            stroke="#0B9488"
            strokeOpacity=".48"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d={half}
            transform="translate(360 0) scale(-1 1)"
            fill="url(#fa-body)"
            stroke="#0B9488"
            strokeOpacity=".48"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d={half} fill="url(#fa-inner-shade)" />
          <path d={half} transform="translate(360 0) scale(-1 1)" fill="url(#fa-inner-shade)" />
          <rect x="170" y="99" width="20" height="14" fill="#DFF4F2" />
          <ellipse
            cx="180"
            cy="61"
            rx="25"
            ry="30"
            fill="url(#fa-body)"
            stroke="#0B9488"
            strokeOpacity=".5"
            strokeWidth="1.8"
          />
        </g>

        {/* Rambut siluet perempuan */}
        <path
          d="M153 60 C149 26 211 26 207 60 C208 77 214 93 210 105 C200 98 196 84 196 70 C186 59 170 59 164 70 C164 84 160 98 150 105 C146 93 152 77 153 60Z"
          fill="#182B36"
          opacity=".92"
        />

        {/* Jaringan tulang rusuk, aorta, dan jalur vaskular */}
        <g fill="none" strokeLinecap="round">
          <path d="M180 116 L180 264" stroke="#0284C7" strokeOpacity=".35" strokeWidth="2.2" strokeDasharray="3 5" />
          {/* Jalur arteri/vena menuju organ metabolik */}
          <path d="M180 142 C164 152 152 162 140 180" stroke="#0284C7" strokeOpacity=".28" strokeWidth="1.6" />
          <path d="M180 142 C196 152 208 162 220 180" stroke="#0284C7" strokeOpacity=".28" strokeWidth="1.6" />
          <path d="M180 198 C192 205 204 208 214 204" stroke={glowColors.main} strokeOpacity=".55" strokeWidth="2" />
          <path d="M180 232 C168 248 158 265 154 285" stroke="#0284C7" strokeOpacity=".24" strokeWidth="1.5" />
          <path d="M180 232 C192 248 202 265 206 285" stroke="#0284C7" strokeOpacity=".24" strokeWidth="1.5" />
          {ribs.map(([x, y]) => (
            <g key={y} stroke="#0B9488" strokeOpacity=".32" strokeWidth="1.8">
              <path d={`M180 ${y} C${x + 14} ${y - 2} ${x} ${y + 6} ${x - 2} ${y + 16}`} />
              <path d={`M180 ${y} C${360 - x - 14} ${y - 2} ${360 - x} ${y + 6} ${360 - x + 2} ${y + 16}`} />
            </g>
          ))}
          <path d="M148 264 C160 280 200 280 212 264" stroke="#0B9488" strokeOpacity=".28" strokeWidth="1.8" />
        </g>

        {/* Jantung / Sirkulasi Vaskular */}
        <circle cx="171" cy="158" r="11" fill="#0284C7" fillOpacity=".16" />
        <circle cx="171" cy="158" r="5" fill="#0284C7" fillOpacity=".65" className="glow-dot" />

        {/* Hati (siluet halus) */}
        <path
          d="M150 184 C156 176 178 176 184 188 C178 198 158 199 148 194 Z"
          fill="#0B9488"
          fillOpacity=".16"
          stroke="#0B9488"
          strokeOpacity=".3"
          strokeWidth="1.2"
        />

        {/* Pemindai klinis vertikal */}
        <g clipPath="url(#fa-clip)">
          <rect
            x="78"
            y="28"
            width="204"
            height="58"
            fill="url(#fa-scan)"
            style={{ animation: animate ? "bodyscan 4.8s ease-in-out infinite" : "none" }}
          />
        </g>

        {/* Organ Pankreas menyala (fokus diabetes) */}
        <ellipse cx="192" cy="212" rx="46" ry="20" fill="url(#fa-glow)" className="glow-dot" />
        <path
          d="M152 210 C162 197 180 200 194 206 C208 212 218 209 226 201 C229 211 221 224 205 224 C189 224 176 219 161 222 C153 222 148 216 152 210Z"
          fill="url(#fa-panc)"
          className="glow-dot"
        />
        <path
          d="M161 209 C174 204 188 208 201 213 C210 215 217 211 222 206"
          stroke="#FFFFFF"
          strokeOpacity=".68"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Partikel glukosa naik */}
        {[
          [170, 0],
          [194, 1.0],
          [214, 2.1],
        ].map(([x, d]) => (
          <path
            key={x}
            d="M0 -6 C3.5 -1 5.5 2 5.5 4.5 A5.5 5.5 0 0 1 -5.5 4.5 C-5.5 2 -3.5 -1 0 -6Z"
            fill={glowColors.main}
            opacity="0"
            transform={`translate(${x} 200)`}
            style={{ animation: animate ? `droprise 3.2s ease-out ${d}s infinite` : "none" }}
          />
        ))}
      </svg>

      {/* Titik hotspot anatomi interaktif */}
      {showHotspots && onSelectHotspot && (
        <div className="pointer-events-none absolute inset-0">
          {ANATOMY_HOTSPOTS.map((spot) => {
            const selected = activeFeature === spot.feature;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onSelectHotspot(spot.feature)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                title={`${spot.title} — klik untuk detail`}
                className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
              >
                <span
                  className={`absolute -inset-2 rounded-full transition-opacity ${
                    selected ? "bg-azure/30 opacity-100" : "bg-teal/20 opacity-75 group-hover:opacity-100"
                  } animate-ping`}
                />
                <span
                  className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 border-white shadow-soft transition-transform group-hover:scale-125 ${
                    selected ? "bg-azure scale-125" : spot.id === "pancreas" ? "bg-coral" : "bg-teal"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
                <span className="pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl bg-navy/95 px-2.5 py-1 text-[10px] font-bold text-white opacity-0 shadow-soft transition-opacity group-hover:opacity-100 sm:block">
                  {spot.title}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
