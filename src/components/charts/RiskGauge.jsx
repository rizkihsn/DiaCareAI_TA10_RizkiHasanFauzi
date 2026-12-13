import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { CountUp } from "../ui";

/* Kartu gelap Laporan Risiko Diabetes (referensi video 00:07 Cardiovascular System Report) */
export function DarkRiskReportCard({
  ratio,
  positiveNeighbors,
  k,
  label,
  riskFactors = [],
  onSelectFeature,
  title = "Laporan Skor Risiko Diabetes (KNN)",
}) {
  const pctValue = ratio * 100;
  const tier =
    label === 1 || pctValue >= 54
      ? {
          text: "Risiko Tinggi · Positif Diabetes",
          dot: "bg-coral",
          pill: "bg-coral/20 text-coral-400 border-coral/30",
          icon: ShieldAlert,
        }
      : pctValue >= 30
      ? {
          text: "Risiko Sedang · Zona Waspada",
          dot: "bg-amber",
          pill: "bg-amber/20 text-amber border-amber/30",
          icon: AlertTriangle,
        }
      : {
          text: "Risiko Rendah · Optimal",
          dot: "bg-teal-400",
          pill: "bg-teal/25 text-teal-400 border-teal/35",
          icon: CheckCircle2,
        };

  const StatusIcon = tier.icon;
  const clampedLeft = `${Math.max(3, Math.min(97, pctValue))}%`;

  const dotColors = {
    high: "bg-coral",
    medium: "bg-amber",
    low: "bg-teal-400",
  };

  return (
    <div className="glass-dark relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] p-5 text-white sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/60">
            <StatusIcon size={15} className="text-teal-400" />
            <span>{title}</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${tier.pill}`}
          >
            <span className={`h-2 w-2 rounded-full ${tier.dot}`} />
            {tier.text}
          </span>
        </div>

        {/* Angka Heroik + Meteran Spektrum */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <CountUp value={pctValue} decimals={1} className="text-4xl font-extrabold tracking-tight sm:text-5xl" />
            <span className="text-xl font-bold text-white/60">%</span>
          </div>
          <span className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-white/85 tabular-nums">
            {positiveNeighbors} / {k} Tetangga Positif
          </span>
        </div>

        <div className="mt-5">
          <div className="relative h-3.5 w-full rounded-full grad-risk shadow-inner">
            <motion.div
              className="absolute top-1/2 h-6 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-navy shadow"
              initial={{ left: "4%" }}
              animate={{ left: clampedLeft }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-bold text-white/55 tabular-nums">
            <span>0% · Negatif</span>
            <span>50% · Ambang Voting</span>
            <span>100% · Positif</span>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs leading-relaxed text-white/75">
          <b className="text-white">Interpretasi KNN:</b> Dari <b>{k}</b> pasien perempuan paling
          mirip pada data latih (berdasarkan jarak Euclidean 8 fitur terstandar),{" "}
          <b className="text-white">{positiveNeighbors}</b> berlabel Positif Diabetes (
          {pctValue.toFixed(1).replace(".", ",")}%) dan{" "}
          <b className="text-white">{k - positiveNeighbors}</b> berlabel Tidak Diabetes.
        </div>
      </div>

      {/* Areas of Concern / Faktor Risiko Terdeteksi */}
      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-white/90">Faktor Indikator Pasien</span>
          <div className="flex items-center gap-3 text-[10px] font-bold text-white/60">
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-teal-400" /> Optimal
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-amber" /> Sedang
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-coral" /> Tinggi
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {riskFactors.length > 0 ? (
            riskFactors.map((rf) => (
              <button
                key={`${rf.feature}-${rf.label}`}
                type="button"
                onClick={() => onSelectFeature?.(rf.feature)}
                title={rf.detail}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:border-white/25 hover:bg-white/15"
              >
                <span className={`h-2 w-2 rounded-full ${dotColors[rf.status] || "bg-teal-400"}`} />
                <span>{rf.label}</span>
              </button>
            ))
          ) : (
            <span className="text-xs text-white/60">Semua indikator utama dalam rentang stabil.</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* Bar gradien dengan penanda posisi voting */
export function GaugeBar({ ratio, leftLabel = "Negatif Diabetes", rightLabel = "Positif Diabetes" }) {
  const clamped = Math.min(Math.max(ratio, 0), 1) * 100;
  return (
    <div>
      <div className="relative pt-9">
        <motion.div
          className="absolute top-0 z-10 -translate-x-1/2"
          initial={{ left: "0%" }}
          animate={{ left: `${clamped}%` }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          <div className="rounded-lg bg-navy px-2.5 py-1 text-[11px] font-extrabold text-white tabular-nums">
            {clamped.toFixed(0)}%
          </div>
          <div className="mx-auto h-0 w-0 border-x-4 border-t-4 border-x-transparent border-t-navy" />
        </motion.div>
        <div className="grad-risk h-3 rounded-full" />
        <motion.div
          className="absolute bottom-[-3px] z-10 h-[18px] w-[6px] -translate-x-1/2 rounded-full bg-navy ring-2 ring-white"
          initial={{ left: "0%" }}
          animate={{ left: `${clamped}%` }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-bold text-slate2">
        <span>0% · {leftLabel}</span>
        <span>50%</span>
        <span>100% · {rightLabel}</span>
      </div>
    </div>
  );
}
