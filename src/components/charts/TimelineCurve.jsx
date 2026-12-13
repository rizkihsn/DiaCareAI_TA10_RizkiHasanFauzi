import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* Grafik garis interaktif dengan scrubber vertikal & popover (referensi video 00:08-00:13) */
export function CurveChart({ x, series, bestX, yLabel = "Error Rate", xLabel = "Nilai K" }) {
  const reduce = useReducedMotion();
  const W = 740,
    H = 310,
    P = { l: 54, r: 20, t: 20, b: 46 };
  const [hi, setHi] = useState(null);
  const [pinned, setPinned] = useState(null);
  const ref = useRef(null);

  const all = series.flatMap((s) => s.values);
  const lo = Math.floor(Math.min(...all) * 20) / 20;
  const hiY = Math.ceil(Math.max(...all) * 20) / 20;
  const sx = (i) => P.l + (i / (x.length - 1)) * (W - P.l - P.r);
  const sy = (v) => P.t + (1 - (v - lo) / (hiY - lo || 1)) * (H - P.t - P.b);
  const path = (vals) =>
    vals.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(" ");
  const yt = Array.from({ length: 5 }, (_, i) => lo + ((hiY - lo) * i) / 4);

  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (x.length - 1));
    setHi(Math.max(0, Math.min(x.length - 1, i)));
  };

  const bi = x.indexOf(bestX);
  const active = hi ?? pinned ?? bi;
  const activeK = x[active];

  const regimes = [
    { k: 3, label: "Overfitting (K=1–5)", desc: "Sensitif terhadap noise data latih", tone: "coral" },
    { k: bestX, label: `Optimal CV (K=${bestX})`, desc: "Error validasi silang terendah", tone: "teal" },
    { k: 30, label: "Underfitting (K=25–40)", desc: "Batas keputusan terlalu halus", tone: "amber" },
  ];

  return (
    <div>
      <div className="relative">
        <svg
          ref={ref}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          onPointerMove={move}
          onPointerLeave={() => setHi(null)}
        >
          <defs>
            <linearGradient id="kc-scrub" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0284C7" stopOpacity=".18" />
              <stop offset="1" stopColor="#0B9488" stopOpacity=".02" />
            </linearGradient>
            <linearGradient id="kc-riskband" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F05252" stopOpacity=".14" />
              <stop offset="1" stopColor="#F05252" stopOpacity=".02" />
            </linearGradient>
          </defs>

          {/* Zona pita risiko tinggi di bagian atas (seperti label "Risk" pada referensi 00:09) */}
          <rect
            x={P.l}
            y={P.t}
            width={W - P.l - P.r}
            height={(H - P.t - P.b) * 0.24}
            rx="6"
            fill="url(#kc-riskband)"
          />
          <rect x={P.l + 8} y={P.t + 8} width="96" height="20" rx="6" fill="#F05252" fillOpacity=".15" />
          <text x={P.l + 56} y={P.t + 22} textAnchor="middle" fontSize="10" fontWeight="800" fill="#DC2626">
            Zona Error Tinggi
          </text>

          {yt.map((t) => (
            <g key={t}>
              <line
                x1={P.l}
                x2={W - P.r}
                y1={sy(t)}
                y2={sy(t)}
                stroke="#182B36"
                strokeOpacity=".07"
                strokeDasharray="4 5"
              />
              <text x={P.l - 10} y={sy(t) + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#647A87">
                {(t * 100).toFixed(1).replace(".", ",")}%
              </text>
            </g>
          ))}

          {x.map(
            (k, i) =>
              (k === 1 || k % 5 === 0) && (
                <text key={k} x={sx(i)} y={H - 18} textAnchor="middle" fontSize="11" fontWeight="600" fill="#647A87">
                  {k}
                </text>
              )
          )}
          <text x={(W + P.l) / 2} y={H - 2} textAnchor="middle" fontSize="11" fontWeight="700" fill="#647A87">
            {xLabel}
          </text>
          <text
            transform={`translate(13 ${H / 2}) rotate(-90)`}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#647A87"
          >
            {yLabel}
          </text>

          {/* Garis penanda K optimal */}
          <line
            x1={sx(bi)}
            x2={sx(bi)}
            y1={P.t}
            y2={H - P.b}
            stroke="#182B36"
            strokeOpacity=".45"
            strokeDasharray="5 5"
          />
          <rect x={sx(bi) - 42} y={P.t - 2} width="84" height="20" rx="10" fill="#182B36" />
          <text x={sx(bi)} y={P.t + 12} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
            K optimal = {bestX}
          </text>

          {/* Kolom sorotan scrubber aktif */}
          <rect x={sx(active) - 16} y={P.t} width="32" height={H - P.t - P.b} fill="url(#kc-scrub)" />
          <line x1={sx(active)} x2={sx(active)} y1={P.t} y2={H - P.b} stroke="#0284C7" strokeOpacity=".6" />

          {series.map((s, si) => (
            <g key={s.name}>
              <motion.path
                d={path(s.values)}
                fill="none"
                stroke={s.color}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduce ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, delay: si * 0.2, ease: "easeInOut" }}
              />
              <circle
                cx={sx(active)}
                cy={sy(s.values[active])}
                r="5.5"
                fill="#fff"
                stroke={s.color}
                strokeWidth="3"
              />
            </g>
          ))}
        </svg>

        {/* Kartu popover mengambang */}
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="pointer-events-none absolute top-14 z-10 w-52 rounded-2xl border border-navy/8 bg-white/95 p-3 text-xs shadow-soft backdrop-blur-md"
          style={{
            left: `${(sx(active) / W) * 100}%`,
            transform:
              sx(active) / W > 0.58 ? "translateX(calc(-100% - 14px))" : "translateX(14px)",
          }}
        >
          <div className="mb-1.5 flex items-center justify-between font-extrabold text-navy">
            <span>K = {activeK}</span>
            {activeK === bestX && (
              <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] text-teal-700">
                terpilih
              </span>
            )}
          </div>
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-2 font-semibold text-slate2">
              <span className="flex items-center gap-1.5">
                <i className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="text-navy tabular-nums">
                {(s.values[active] * 100).toFixed(1).replace(".", ",")}%
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Chip peristiwa rezim K (seperti Medication history tags di video 00:10-00:13) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {regimes.map((rg) => {
            const idx = x.indexOf(rg.k);
            const selected = activeK === rg.k;
            return (
              <button
                key={rg.k}
                type="button"
                onClick={() => setPinned(idx)}
                className={`rounded-xl border px-3 py-1.5 text-left text-xs transition ${
                  selected
                    ? "border-teal bg-mint/80 text-navy shadow-soft"
                    : "border-navy/8 bg-white/70 text-slate2 hover:bg-white hover:text-navy"
                }`}
              >
                <div className="font-extrabold text-navy">{rg.label}</div>
                <div className="text-[10px] font-medium text-slate2">{rg.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate2">
          {series.map((s) => (
            <span key={s.name} className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Kurva trajektori populasi berdasarkan usia (referensi video 00:21-00:23 C-IMT Details) */
export function PopulationTrajectoryChart({ trajectories, metric = "glucose" }) {
  const [hover, setHover] = useState(null);
  const reduce = useReducedMotion();
  const isGluc = metric === "glucose";
  const negVals = trajectories.map((t) => (isGluc ? t.glucose_neg : t.bmi_neg));
  const posVals = trajectories.map((t) => (isGluc ? t.glucose_pos : t.bmi_pos));
  const riskLine = isGluc ? 140 : 30;

  const W = 680,
    H = 250,
    P = { l: 48, r: 18, t: 24, b: 36 };
  const all = [...negVals, ...posVals, riskLine];
  const minY = Math.floor(Math.min(...all) * 0.88);
  const maxY = Math.ceil(Math.max(...all) * 1.08);
  const sx = (i) => P.l + (i / (trajectories.length - 1)) * (W - P.l - P.r);
  const sy = (v) => P.t + (1 - (v - minY) / (maxY - minY || 1)) * (H - P.t - P.b);
  const toPath = (vals) =>
    vals.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(" ");

  const yt = Array.from({ length: 4 }, (_, i) => minY + ((maxY - minY) * i) / 3);
  const activeIdx = hover ?? 4;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full select-none">
        {/* Pita ambang risiko */}
        <line
          x1={P.l}
          x2={W - P.r}
          y1={sy(riskLine)}
          y2={sy(riskLine)}
          stroke="#F05252"
          strokeOpacity=".55"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <rect x={P.l + 8} y={sy(riskLine) - 22} width="108" height="18" rx="6" fill="#182B36" />
        <text x={P.l + 62} y={sy(riskLine) - 10} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fff">
          Batas Risiko: {riskLine} {isGluc ? "mg/dL" : "kg/m²"}
        </text>

        {yt.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={sy(t)} y2={sy(t)} stroke="#182B36" strokeOpacity=".07" />
            <text x={P.l - 8} y={sy(t) + 4} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#647A87">
              {Math.round(t)}
            </text>
          </g>
        ))}

        {trajectories.map((tr, i) => (
          <g key={tr.group}>
            <text x={sx(i)} y={H - 12} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#647A87">
              {tr.group}
            </text>
            <rect
              x={sx(i) - 22}
              y={P.t}
              width="44"
              height={H - P.t - P.b}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          </g>
        ))}

        <line
          x1={sx(activeIdx)}
          x2={sx(activeIdx)}
          y1={P.t}
          y2={H - P.b}
          stroke="#0284C7"
          strokeOpacity=".35"
          strokeDasharray="3 4"
        />

        <motion.path
          d={toPath(posVals)}
          fill="none"
          stroke="#F05252"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
        <motion.path
          d={toPath(negVals)}
          fill="none"
          stroke="#0B9488"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
        />

        <circle cx={sx(activeIdx)} cy={sy(posVals[activeIdx])} r="5" fill="#fff" stroke="#F05252" strokeWidth="3" />
        <circle cx={sx(activeIdx)} cy={sy(negVals[activeIdx])} r="5" fill="#fff" stroke="#0B9488" strokeWidth="3" />
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/75 px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-4 font-bold text-slate2">
          <span className="flex items-center gap-1.5 text-navy">
            <i className="h-2.5 w-2.5 rounded-full bg-coral" /> Diabetes:{" "}
            <b className="tabular-nums">{posVals[activeIdx]}</b>
          </span>
          <span className="flex items-center gap-1.5 text-navy">
            <i className="h-2.5 w-2.5 rounded-full bg-teal" /> Non-Diabetes:{" "}
            <b className="tabular-nums">{negVals[activeIdx]}</b>
          </span>
        </div>
        <span className="font-bold text-slate2">
          Usia {trajectories[activeIdx].group} thn · {trajectories[activeIdx].count} pasien (
          {trajectories[activeIdx].pos_rate}% diabetes)
        </span>
      </div>
    </div>
  );
}

/* Sparkline mini untuk kartu monitoring cepat (referensi video 00:00-00:01) */
export function MiniSparkline({ points = [35, 42, 38, 55, 49, 64, 58], color = "#0B9488" }) {
  const max = Math.max(...points),
    min = Math.min(...points);
  const w = 110,
    h = 34;
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - 4 - ((p - min) / (max - min || 1)) * (h - 8);
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-24 shrink-0 overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle
        cx={w}
        cy={h - 4 - ((points[points.length - 1] - min) / (max - min || 1)) * (h - 8)}
        r="3.2"
        fill={color}
      />
    </svg>
  );
}
