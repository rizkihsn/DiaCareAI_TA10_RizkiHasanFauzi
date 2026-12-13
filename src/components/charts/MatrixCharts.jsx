import { useState } from "react";
import { motion } from "framer-motion";
import { CountUp } from "../ui";
import { FEATURE_INFO } from "../../constants/clinicalData";

const fmt = (n, d = 0) =>
  Number(n).toLocaleString("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d });

/* Histogram per bin dengan batang solid (Non-Diabetes) & batang berarsir (Diabetes) + marker nilai pasien */
export function HatchBars({
  edges,
  neg,
  pos,
  height = 200,
  negLabel = "Tidak Diabetes",
  posLabel = "Diabetes",
  highlightValue = null,
}) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...neg, ...pos);
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  let markerPct = null;
  if (highlightValue != null && edges.length > 1) {
    const minE = edges[0];
    const maxE = edges[edges.length - 1];
    markerPct = Math.max(1, Math.min(99, ((Number(highlightValue) - minE) / (maxE - minE || 1)) * 100));
  }

  return (
    <div className="relative">
      <div className="flex gap-2" style={{ height }}>
        <div className="flex flex-col justify-between text-[10px] font-semibold text-slate2 tabular-nums">
          {[...ticks].reverse().map((t) => (
            <span key={t}>{fmt(max * t)}</span>
          ))}
        </div>
        <div className="relative flex flex-1 items-end gap-[3px] border-b border-l border-navy/10 pl-1 sm:gap-1.5">
          {ticks.slice(1).map((t) => (
            <div
              key={t}
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-navy/[.07]"
              style={{ bottom: `${t * 100}%` }}
            />
          ))}

          {markerPct != null && (
            <div
              className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-azure"
              style={{ left: `${markerPct}%` }}
            >
              <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap rounded-md bg-azure px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow">
                Pasien
              </span>
            </div>
          )}

          {neg.map((n, i) => (
            <div
              key={i}
              className="relative flex h-full flex-1 items-end justify-center gap-[2px]"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onTouchStart={() => setHover(i)}
            >
              <motion.div
                className="w-1/2 rounded-t-md bg-gradient-to-t from-teal to-teal-400"
                initial={{ height: 0 }}
                whileInView={{ height: `${(n / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                style={{ opacity: hover === null || hover === i ? 1 : 0.4 }}
              />
              <motion.div
                className="hatch w-1/2 rounded-t-md bg-coral"
                initial={{ height: 0 }}
                whileInView={{ height: `${(pos[i] / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, delay: i * 0.035 + 0.07, ease: [0.22, 1, 0.36, 1] }}
                style={{ opacity: hover === null || hover === i ? 1 : 0.4 }}
              />
              {hover === i && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pointer-events-none absolute -top-2 z-20 w-max -translate-y-full rounded-xl bg-navy px-3 py-2 text-[11px] font-semibold text-white shadow-soft"
                  style={{
                    left: i > neg.length / 2 ? "auto" : 0,
                    right: i > neg.length / 2 ? 0 : "auto",
                  }}
                >
                  <div className="mb-1 text-white/60">
                    {fmt(edges[i], 1)} – {fmt(edges[i + 1], 1)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-sm bg-teal" />
                    {negLabel}: {n}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-sm bg-coral" />
                    {posLabel}: {pos[i]}
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="ml-7 mt-1.5 flex justify-between text-[10px] font-semibold text-slate2 tabular-nums">
        <span>{fmt(edges[0], 1)}</span>
        <span>{fmt(edges[Math.floor(edges.length / 2)], 1)}</span>
        <span>{fmt(edges[edges.length - 1], 1)}</span>
      </div>
      <div className="mt-3 flex gap-4 text-xs font-semibold text-slate2">
        <span className="flex items-center gap-1.5">
          <i className="h-2.5 w-2.5 rounded-sm bg-teal" />
          {negLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <i className="hatch h-2.5 w-2.5 rounded-sm bg-coral" />
          {posLabel}
        </span>
      </div>
    </div>
  );
}

/* Matriks Heatmap Korelasi 8x8 antar fitur (referensi video 00:14-00:15 Antifungals matrix grid) */
export function CorrelationHeatmap({ features, matrix }) {
  const [hover, setHover] = useState(null);

  const cellStyle = (val) => {
    const abs = Math.abs(val);
    if (val >= 0.45) return { bg: `rgba(11,148,136,${0.32 + abs * 0.68})`, fg: "#FFFFFF" };
    if (val >= 0.2) return { bg: `rgba(2,132,199,${0.18 + abs * 0.72})`, fg: abs > 0.35 ? "#FFFFFF" : "#182B36" };
    if (val >= 0) return { bg: `rgba(223,244,242,${0.45 + abs * 1.5})`, fg: "#182B36" };
    return { bg: `rgba(240,82,82,${0.16 + abs * 0.65})`, fg: "#182B36" };
  };

  return (
    <div>
      <div className="scroll-thin overflow-x-auto pb-2">
        <div className="min-w-[560px]">
          <div className="grid grid-cols-[90px_repeat(8,1fr)] gap-1.5 text-center text-[10px] font-extrabold text-slate2">
            <span />
            {features.map((f) => (
              <span key={f} className="truncate px-0.5 py-1" title={f}>
                {FEATURE_INFO[f]?.short || f}
              </span>
            ))}

            {features.map((rf, r) => (
              <div key={rf} className="contents">
                <span className="flex items-center justify-end pr-2 text-right text-[11px] font-bold text-navy">
                  {FEATURE_INFO[rf]?.short || rf}
                </span>
                {features.map((cf, c) => {
                  const v = matrix[r][c];
                  const st = cellStyle(v);
                  const active = hover && (hover.r === r || hover.c === c);
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onMouseEnter={() => setHover({ r, c, v })}
                      onMouseLeave={() => setHover(null)}
                      className={`flex aspect-square items-center justify-center rounded-xl text-[11px] font-extrabold tabular-nums transition-transform ${
                        active ? "scale-105 ring-2 ring-navy/35" : ""
                      }`}
                      style={{ background: st.bg, color: st.fg }}
                    >
                      {v.toFixed(2).replace(".", ",")}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/75 px-3.5 py-2.5 text-xs">
        {hover ? (
          <span className="font-bold text-navy">
            {FEATURE_INFO[features[hover.r]]?.id} × {FEATURE_INFO[features[hover.c]]?.id}:{" "}
            <b className="text-teal-700 tabular-nums">r = {hover.v.toFixed(2).replace(".", ",")}</b>
          </span>
        ) : (
          <span className="font-medium text-slate2">
            Arahkan kursor pada sel matriks untuk membaca koefisien korelasi Pearson antar parameter medis.
          </span>
        )}
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate2">
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-coral/45" /> Negatif
          </span>
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-azure/65" /> Sedang
          </span>
          <span className="flex items-center gap-1">
            <i className="h-2.5 w-2.5 rounded bg-teal" /> Kuat
          </span>
        </div>
      </div>
    </div>
  );
}

/* Donut distribusi kelas */
export function Donut({ a, b, labelA = "Tidak Diabetes", labelB = "Diabetes", size = 166 }) {
  const total = a + b,
    r = 60,
    c = 2 * Math.PI * r;
  const fa = (a / total) * c,
    fb = (b / total) * c;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 160 160" className="-rotate-90">
          <circle cx="80" cy="80" r={r} fill="none" stroke="#EEF9F8" strokeWidth="18" />
          <motion.circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="#0B9488"
            strokeWidth="18"
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${c}` }}
            whileInView={{ strokeDasharray: `${fa - 4} ${c}` }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
          <motion.circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="#F05252"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDashoffset={-fa}
            initial={{ strokeDasharray: `0 ${c}` }}
            whileInView={{ strokeDasharray: `${fb - 4} ${c}` }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.25, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <CountUp value={total} className="text-2xl font-extrabold text-navy" />
          <span className="text-[11px] font-semibold text-slate2">pasien</span>
        </div>
      </div>
      <div className="space-y-2.5 text-sm">
        <div>
          <div className="flex items-center gap-2 font-bold text-navy">
            <i className="h-2.5 w-2.5 rounded-full bg-teal" />
            {labelA}
          </div>
          <div className="pl-[18px] text-slate2">
            <b className="text-navy">{fmt(a)}</b> · {fmt((a / total) * 100, 1)}%
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 font-bold text-navy">
            <i className="h-2.5 w-2.5 rounded-full bg-coral" />
            {labelB}
          </div>
          <div className="pl-[18px] text-slate2">
            <b className="text-navy">{fmt(b)}</b> · {fmt((b / total) * 100, 1)}%
          </div>
        </div>
      </div>
    </div>
  );
}

/* Cincin metrik evaluasi */
export function MetricRing({ label, value, color = "#0B9488", note }) {
  const r = 46,
    c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 110 110" className="-rotate-90">
          <circle cx="55" cy="55" r={r} fill="none" stroke="#EEF9F8" strokeWidth="10" />
          <motion.circle
            cx="55"
            cy="55"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${c}` }}
            whileInView={{ strokeDasharray: `${c * value} ${c}` }}
            viewport={{ once: true }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <CountUp value={value * 100} decimals={1} suffix="%" className="text-xl font-extrabold text-navy" />
        </div>
      </div>
      <div className="mt-2 text-sm font-extrabold text-navy">{label}</div>
      {note && <div className="text-[11px] font-medium text-slate2">{note}</div>}
    </div>
  );
}

/* Confusion matrix bergaya heatmap modern */
export function ConfusionMatrix({ cm }) {
  const max = Math.max(...cm.flat());
  const names = ["Tidak Diabetes", "Diabetes"];
  const cell = (r, c) => {
    const v = cm[r][c],
      good = r === c,
      a = 0.2 + 0.8 * (v / max);
    return (
      <motion.div
        key={`${r}${c}`}
        initial={{ opacity: 0, scale: 0.75 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.12 * (r * 2 + c), type: "spring", stiffness: 210, damping: 17 }}
        whileHover={{ scale: 1.04 }}
        className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl shadow-soft"
        style={{
          background: good ? `rgba(11,148,136,${a})` : `rgba(240,82,82,${a})`,
          color: a > 0.52 ? "#fff" : "#182B36",
        }}
      >
        <CountUp value={v} className="text-3xl font-extrabold" />
        <span className="mt-0.5 text-[11px] font-bold opacity-90">
          {good
            ? r === 0
              ? "True Negative"
              : "True Positive"
            : r === 0
            ? "False Positive"
            : "False Negative"}
        </span>
      </motion.div>
    );
  };
  return (
    <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-2 text-center text-[11px] font-bold text-slate2">
      <span />
      <span>Prediksi: {names[0]}</span>
      <span>Prediksi: {names[1]}</span>
      <span className="[writing-mode:vertical-rl] rotate-180 text-right">Aktual: {names[0]}</span>
      {cell(0, 0)}
      {cell(0, 1)}
      <span className="[writing-mode:vertical-rl] rotate-180 text-right">Aktual: {names[1]}</span>
      {cell(1, 0)}
      {cell(1, 1)}
    </div>
  );
}
