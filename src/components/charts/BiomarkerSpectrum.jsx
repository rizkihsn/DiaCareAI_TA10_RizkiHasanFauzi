import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FEATURE_INFO, classifyBiomarker } from "../../constants/clinicalData";
import { fmtNum } from "../ui";

/* Kartu mini biomarker berspektrum (mengacu pada kartu HbA1c/VLDL/MCH di video 00:00-00:01) */
export function BiomarkerRangeTile({
  feature,
  value,
  unit = "",
  onInspect,
  compact = false,
}) {
  const info = FEATURE_INFO[feature];
  const cls = classifyBiomarker(feature, value);
  const badgeStyle = {
    teal: "bg-mint text-teal-700",
    amber: "bg-amber-100 text-amber-600",
    coral: "bg-coral/15 text-coral-600",
  }[cls.tone];

  const decimals = feature === "DiabetesPedigreeFunction" ? 3 : feature === "BMI" ? 1 : 0;

  return (
    <motion.button
      type="button"
      onClick={() => onInspect?.(feature)}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`group flex w-full flex-col justify-between rounded-2xl border border-navy/8 bg-white/85 text-left transition-shadow hover:border-teal/35 hover:shadow-soft ${
        compact ? "p-3.5" : "p-4"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate2 group-hover:text-navy">
          {info.short}
        </span>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-navy/5 text-slate2 opacity-70 transition group-hover:bg-teal group-hover:text-white group-hover:opacity-100">
          <ArrowUpRight size={12} />
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-extrabold text-navy tabular-nums sm:text-2xl">
            {value != null ? fmtNum(value, decimals) : "–"}
          </span>
          {unit && <span className="text-[11px] font-bold text-slate2">{unit}</span>}
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badgeStyle}`}>
          {cls.label}
        </span>
      </div>

      <div className="mt-3">
        <div className="relative h-1.5 w-full rounded-full grad-spectrum">
          <motion.span
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-navy shadow"
            initial={{ left: "0%" }}
            animate={{ left: `${cls.pct}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[9px] font-bold text-slate2/80 tabular-nums">
          <span>{fmtNum(info.minRef, decimals > 2 ? 2 : 0)}</span>
          <span>{fmtNum(info.maxRef, decimals > 2 ? 1 : 0)}</span>
        </div>
      </div>
    </motion.button>
  );
}

/* Kartu gelap perbandingan persentil (mengacu langsung pada referensi video 00:05-00:06) */
export function PercentileCompareCard({ items, title = "Perbandingan Persentil Biomarker", subtitle }) {
  const [hover, setHover] = useState(null);
  const ticks = [0, 20, 40, 60, 80, 100];

  return (
    <div className="glass-dark relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-5 text-white sm:p-6">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
              Kohort Pima vs Pasien Aktif
            </div>
            <h3 className="mt-0.5 text-lg font-extrabold tracking-tight text-white">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-white/60">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold text-white/75">
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-sm bg-gradient-to-t from-teal to-teal-400" />
              Pasien
            </span>
            <span className="flex items-center gap-1.5">
              <i className="hatch-dark h-2.5 w-2.5 rounded-sm border border-white/25" />
              Median Diabetes
            </span>
          </div>
        </div>

        {/* Pill rasio di atas batang (seperti 66 / 60% di video 00:06) */}
        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3">
          {items.map((it, idx) => (
            <button
              key={it.feature}
              type="button"
              onMouseEnter={() => setHover(idx)}
              onMouseLeave={() => setHover(null)}
              className={`rounded-xl border px-2 py-1.5 text-center text-[11px] font-extrabold tabular-nums transition ${
                hover === idx
                  ? "border-teal-400/60 bg-white/15 text-white"
                  : "border-white/10 bg-white/8 text-white/85"
              }`}
            >
              {Math.round(it.patientPct)} / {Math.round(it.cohortPosPct)}%
            </button>
          ))}
        </div>
      </div>

      {/* Area grafik batang berpasangan */}
      <div className="relative mt-4">
        <div className="flex gap-3" style={{ height: 190 }}>
          <div className="flex flex-col justify-between text-[10px] font-bold text-white/45 tabular-nums">
            {[...ticks].reverse().map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="relative flex flex-1 items-end gap-4 border-b border-white/15 px-2 sm:gap-6">
            {ticks.slice(1).map((t) => (
              <div
                key={t}
                className="pointer-events-none absolute inset-x-0 border-t border-white/10"
                style={{ bottom: `${t}%` }}
              />
            ))}

            {items.map((it, i) => {
              const pH = Math.max(6, Math.min(100, it.patientPct));
              const cH = Math.max(6, Math.min(100, it.cohortPosPct));
              const dimmed = hover !== null && hover !== i;
              return (
                <div
                  key={it.feature}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  className="relative flex h-full flex-1 items-end justify-center gap-1.5"
                >
                  <motion.div
                    className="w-5 rounded-t-lg bg-gradient-to-t from-teal via-teal-400 to-[#7bf1e8] shadow-[0_0_20px_rgba(45,212,191,.3)] sm:w-7"
                    initial={{ height: 0 }}
                    whileInView={{ height: `${pH}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.75, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    style={{ opacity: dimmed ? 0.35 : 1 }}
                  />
                  <motion.div
                    className="hatch-dark w-5 rounded-t-lg border border-white/25 sm:w-7"
                    initial={{ height: 0 }}
                    whileInView={{ height: `${cH}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.75, delay: i * 0.08 + 0.1, ease: [0.22, 1, 0.36, 1] }}
                    style={{ opacity: dimmed ? 0.35 : 1 }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="ml-8 mt-2.5 grid grid-cols-4 gap-2 text-center text-[11px] font-bold text-white/80">
          {items.map((it) => (
            <span key={it.feature} className="truncate">
              {it.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Grafik spektrum vertikal interaktif 8 fitur dengan spotlight penggaris (referensi video 00:16-00:20) */
export function SpectrumOverviewChart({
  features,
  patientValues,
  percentiles,
  cohortStats,
  limits,
  onInspect,
}) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const activeIdx = hoverIdx ?? 1; // default sorot Glucose agar langsung informatif
  const activeFeat = features[activeIdx];

  const getBarGradient = (pctVal) => {
    if (pctVal >= 72) return "from-amber via-coral to-coral-600";
    if (pctVal >= 45) return "from-teal via-teal-400 to-amber";
    return "from-teal-600 via-teal to-teal-400";
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-[11px] font-bold text-slate2">
            <span className="uppercase tracking-wider">Nilai Pasien vs Median Kohort</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold text-slate2">
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-full bg-teal" /> Optimal
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-full bg-amber" /> Batas
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-full bg-coral" /> Tinggi
            </span>
          </div>
        </div>

        <div className="relative flex h-[220px] items-end gap-2 rounded-2xl border border-navy/6 bg-white/60 px-3 pb-3 pt-6 sm:gap-3 sm:px-5">
          {/* Garis referensi kuartil */}
          {[25, 50, 75].map((lvl) => (
            <div
              key={lvl}
              className="pointer-events-none absolute inset-x-3 border-t border-dashed border-navy/8"
              style={{ bottom: `${lvl * 0.78 + 16}%` }}
            />
          ))}

          {features.map((f, idx) => {
            const pVal = Math.max(10, Math.min(100, percentiles?.[f] ?? 50));
            const medVal = Math.max(10, Math.min(100, cohortStats?.[f]?.neg_pct_in_cohort ?? 45));
            const isActive = hoverIdx === idx || (hoverIdx === null && idx === 1);
            const dimmed = hoverIdx !== null && hoverIdx !== idx;

            return (
              <button
                key={f}
                type="button"
                onMouseEnter={() => setHoverIdx(idx)}
                onFocus={() => setHoverIdx(idx)}
                onClick={() => onInspect?.(f)}
                className="group relative flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
              >
                <div className="relative flex h-[86%] w-full items-end justify-center gap-1">
                  {/* Batang persentil pasien */}
                  <motion.div
                    className={`w-3 rounded-full bg-gradient-to-t sm:w-4 ${getBarGradient(pVal)} ${
                      isActive ? "ring-2 ring-navy/25 ring-offset-2" : ""
                    }`}
                    initial={{ height: 0 }}
                    whileInView={{ height: `${pVal}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, delay: idx * 0.04 }}
                    style={{ opacity: dimmed ? 0.35 : 1 }}
                  />
                  {/* Batang pembanding median non-diabetes */}
                  <motion.div
                    className="w-2 rounded-full bg-navy/15 sm:w-2.5"
                    initial={{ height: 0 }}
                    whileInView={{ height: `${medVal}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, delay: idx * 0.04 + 0.05 }}
                    style={{ opacity: dimmed ? 0.25 : 0.75 }}
                  />
                </div>
                <span
                  className={`mt-2 max-w-full truncate text-[10px] font-extrabold transition-colors ${
                    isActive ? "text-navy" : "text-slate2"
                  }`}
                >
                  {FEATURE_INFO[f].short}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kartu Spotlight Penggaris Vertikal (referensi video 00:18-00:20) */}
      {activeFeat && (
        <motion.div
          key={activeFeat}
          initial={{ opacity: 0.5, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-2xl border border-navy/8 bg-white/90 p-4 shadow-soft"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="label text-teal">Spotlight Biomarker</span>
              <button
                type="button"
                onClick={() => onInspect?.(activeFeat)}
                className="text-[11px] font-bold text-azure hover:underline"
              >
                Buka detail →
              </button>
            </div>
            <h4 className="mt-1 text-base font-extrabold text-navy">
              {FEATURE_INFO[activeFeat].id}
            </h4>
          </div>

          <div className="my-4 flex items-center gap-4">
            {/* Penggaris skala spektrum vertikal */}
            <div className="relative h-28 w-3 shrink-0 rounded-full bg-gradient-to-t from-teal via-amber to-coral">
              <span
                className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white bg-navy shadow"
                style={{ bottom: `${Math.min(95, Math.max(5, percentiles?.[activeFeat] ?? 50))}%` }}
              />
            </div>

            <div className="flex-1 space-y-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wide text-slate2">
                  Pasien Aktif
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-navy tabular-nums">
                    {fmtNum(
                      patientValues?.[activeFeat],
                      activeFeat === "DiabetesPedigreeFunction" ? 3 : 1
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate2">
                    {limits?.[activeFeat]?.unit}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-teal-700">
                  Persentil ke-{Math.round(percentiles?.[activeFeat] ?? 50)} di kohort
                </div>
              </div>

              <div className="border-t border-navy/8 pt-2">
                <div className="text-[10px] font-bold uppercase tracking-wide text-slate2">
                  Median Sehat vs Diabetes
                </div>
                <div className="mt-0.5 text-xs font-extrabold text-navy tabular-nums">
                  {fmtNum(cohortStats?.[activeFeat]?.neg_median, activeFeat === "DiabetesPedigreeFunction" ? 3 : 1)}{" "}
                  <span className="text-slate2 font-semibold">vs</span>{" "}
                  <span className="text-coral-600">
                    {fmtNum(cohortStats?.[activeFeat]?.pos_median, activeFeat === "DiabetesPedigreeFunction" ? 3 : 1)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate2">
            Arahkan kursor pada batang lain atau klik untuk membuka grafik distribusi kohort.
          </p>
        </motion.div>
      )}
    </div>
  );
}
