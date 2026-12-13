import { motion } from "framer-motion";
import { Activity, Info, TrendingUp } from "lucide-react";
import { Badge, SlideDrawer, fmtNum } from "../ui";
import { FEATURE_INFO, classifyBiomarker } from "../../constants/clinicalData";
import { HatchBars } from "../charts/MatrixCharts";

/* Panel geser kaca dari kanan (referensi video 00:02-00:04) untuk pemantauan biomarker mendalam */
export default function ClinicalDrawer({
  feature,
  onSelectFeature,
  onClose,
  meta,
  activeCase,
}) {
  if (!feature || !meta) return null;

  const info = FEATURE_INFO[feature];
  const lim = meta.input_limits[feature];
  const val = activeCase?.input?.[feature];
  const cls = classifyBiomarker(feature, val);
  const hist = meta.dataset.histograms[feature];
  const desc = meta.dataset.describe[feature];
  const means = meta.dataset.class_means[feature];
  const pctInCohort = activeCase?.prediction?.percentiles?.[feature];
  const corr = meta.dataset.correlation_with_outcome[feature];

  const toneBadge =
    cls.tone === "coral" ? "coral" : cls.tone === "amber" ? "amber" : "teal";

  return (
    <SlideDrawer
      open={Boolean(feature)}
      onClose={onClose}
      title={`${info.id} (${feature})`}
      subtitle={info.system}
      badge={<Badge tone={toneBadge}>{cls.label}</Badge>}
    >
      {/* Pemilih cepat antar 8 fitur */}
      <div className="flex flex-wrap gap-1.5">
        {meta.features.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onSelectFeature(f)}
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
              f === feature
                ? "bg-navy text-white shadow-soft"
                : "bg-white text-slate2 hover:bg-mint hover:text-navy"
            }`}
          >
            {FEATURE_INFO[f].short}
          </button>
        ))}
      </div>

      {/* Kartu nilai saat ini + spektrum rentang acuan */}
      <div className="glass rounded-3xl p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="label">Hasil Pengukuran Pasien Aktif</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-navy tabular-nums">
                {val != null ? fmtNum(val, feature === "DiabetesPedigreeFunction" ? 3 : 1) : "–"}
              </span>
              {lim.unit && <span className="text-sm font-bold text-slate2">{lim.unit}</span>}
            </div>
          </div>
          {pctInCohort != null && (
            <div className="rounded-2xl bg-navy px-3.5 py-2 text-right text-white">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                Persentil Kohort
              </div>
              <div className="text-base font-extrabold text-teal-400 tabular-nums">
                ke-{Math.round(pctInCohort)}%
              </div>
            </div>
          )}
        </div>

        {/* Bilah spektrum rentang klinis */}
        <div className="mt-5">
          <div className="relative h-2.5 w-full rounded-full grad-spectrum">
            <motion.span
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-navy shadow-soft"
              initial={{ left: "10%" }}
              animate={{ left: `${cls.pct}%` }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-slate2">
            <span>{fmtNum(info.minRef, 0)}</span>
            <span className="text-teal-700">{info.refLabel}</span>
            <span>{fmtNum(info.maxRef, 0)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-mint/70 px-3.5 py-2.5 text-xs font-semibold text-navy">
          <Activity size={15} className="shrink-0 text-teal" />
          <span>
            Rentang acuan medis: <b>{info.refLabel}</b>
          </span>
        </div>
      </div>

      {/* Distribusi kohort 768 pasien Pima Indians Diabetes */}
      <div className="glass rounded-3xl p-5">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-navy">
            Distribusi pada Kohort Pima (768 Pasien)
          </h3>
          <span className="flex items-center gap-1 text-[11px] font-bold text-azure">
            <TrendingUp size={13} />r = {fmtNum(corr, 2)}
          </span>
        </div>
        <p className="mb-4 text-xs text-slate2">
          Perbandingan sebaran antara pasien Non-Diabetes (teal) dan Diabetes (koral berarsir).
        </p>

        <HatchBars
          edges={hist.edges}
          neg={hist.neg}
          pos={hist.pos}
          height={180}
          highlightValue={val}
        />

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate2">Median Kohort</div>
            <div className="mt-0.5 text-sm font-extrabold text-navy tabular-nums">
              {fmtNum(desc["50%"], feature === "DiabetesPedigreeFunction" ? 3 : 1)}
            </div>
          </div>
          <div className="rounded-2xl bg-mint/60 p-3">
            <div className="text-[10px] font-bold uppercase text-teal-700">Rata2 Negatif</div>
            <div className="mt-0.5 text-sm font-extrabold text-teal-700 tabular-nums">
              {fmtNum(means.neg, feature === "DiabetesPedigreeFunction" ? 3 : 1)}
            </div>
          </div>
          <div className="rounded-2xl bg-coral/12 p-3">
            <div className="text-[10px] font-bold uppercase text-coral-600">Rata2 Diabetes</div>
            <div className="mt-0.5 text-sm font-extrabold text-coral-600 tabular-nums">
              {fmtNum(means.pos, feature === "DiabetesPedigreeFunction" ? 3 : 1)}
            </div>
          </div>
        </div>
      </div>

      {/* Catatan klinis */}
      <div className="rounded-3xl border border-navy/10 bg-white/80 p-4 text-xs leading-relaxed text-navy/85">
        <div className="mb-1 flex items-center gap-1.5 font-extrabold text-navy">
          <Info size={14} className="text-azure" />
          Signifikansi Klinis dalam Model KNN
        </div>
        <p>{info.clinicalNote}</p>
      </div>
    </SlideDrawer>
  );
}
