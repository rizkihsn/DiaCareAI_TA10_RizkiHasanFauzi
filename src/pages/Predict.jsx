import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Download,
  Info,
  RotateCcw,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { Badge, Button, Card, PageHeading, fmtNum, pct } from "../components/ui";
import FemaleAnatomy from "../components/medical/FemaleAnatomy";
import ClinicalDrawer from "../components/medical/ClinicalDrawer";
import { DarkRiskReportCard } from "../components/charts/RiskGauge";
import { BiomarkerRangeTile } from "../components/charts/BiomarkerSpectrum";
import { useActiveCase, useHistory, useMeta } from "../context/AppState";
import { FEATURE_INFO, classifyBiomarker } from "../constants/clinicalData";
import { postPredict } from "../services/api";

const STEPS = [
  "Melakukan imputasi & standardisasi Z-Score…",
  "Menghitung jarak Euclidean ke 614 pasien latih…",
  "Mengurutkan tetangga klinis paling mirip…",
  "Menjalankan voting mayoritas KNN…",
];

function Field({ name, lim, value, error, onChange, index }) {
  const info = FEATURE_INFO[name];
  const filled = value !== "" && !error;
  const cls = filled ? classifyBiomarker(name, value) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.045 * index + 0.1 }}
      className={error ? "animate-[shake_.35s]" : ""}
    >
      <label htmlFor={name} className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-extrabold text-navy">
          {info.id}
          {lim.optional && (
            <span className="ml-1.5 rounded-md bg-mint px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-teal-700">
              opsional
            </span>
          )}
        </span>
        <code className="text-[10px] font-semibold text-slate2">{name}</code>
      </label>

      <div
        className={`flex items-center rounded-2xl border bg-white/85 px-4 transition-all focus-within:-translate-y-0.5 focus-within:shadow-lift ${
          error
            ? "border-coral ring-4 ring-coral/15"
            : "border-navy/10 focus-within:border-teal focus-within:ring-4 focus-within:ring-teal/15"
        }`}
      >
        <input
          id={name}
          name={name}
          type="number"
          inputMode="decimal"
          step={lim.step}
          min={lim.min}
          max={lim.max}
          value={value}
          placeholder={lim.optional ? "kosongkan jika tidak ada" : `${lim.min} – ${lim.max}`}
          onChange={(e) => onChange(name, e.target.value)}
          className="w-full bg-transparent py-2.5 text-[15px] font-bold text-navy outline-none placeholder:text-xs placeholder:font-medium placeholder:text-slate2/60"
        />
        {lim.unit && <span className="shrink-0 pl-2 text-xs font-bold text-slate2">{lim.unit}</span>}
        <AnimatePresence>
          {filled && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="pl-2 text-teal"
            >
              <CheckCircle2 size={16} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Indikator spektrum real-time saat mengetik */}
      {cls ? (
        <div className="mt-1.5 flex items-center gap-2">
          <div className="relative h-1.5 flex-1 rounded-full grad-spectrum">
            <span
              className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-navy shadow"
              style={{ left: `${cls.pct}%` }}
            />
          </div>
          <span
            className={`text-[10px] font-extrabold ${
              cls.tone === "coral"
                ? "text-coral-600"
                : cls.tone === "amber"
                ? "text-amber-600"
                : "text-teal-700"
            }`}
          >
            {cls.label}
          </span>
        </div>
      ) : (
        <p
          className={`mt-1.5 min-h-[16px] text-[11px] font-medium leading-snug ${
            error ? "text-coral-600" : "text-slate2"
          }`}
        >
          {error || info.desc}
        </p>
      )}
    </motion.div>
  );
}

function Loading({ k }) {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setS((v) => Math.min(v + 1, STEPS.length - 1)), 300);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div
      key="load"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: "blur(8px)" }}
      className="flex min-h-[460px] flex-col items-center justify-center text-center"
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border-2 border-teal/50"
            initial={{ scale: 0.4, opacity: 0.9 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.7, delay: i * 0.55, ease: "easeOut" }}
          />
        ))}
        <motion.div
          className="h-14 w-14 rounded-2xl bg-gradient-to-br from-teal to-azure shadow-lift"
          animate={{ rotate: [0, 90, 180, 270, 360], borderRadius: ["16px", "28px", "16px"] }}
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        />
        <Stethoscope className="absolute text-white" size={24} />
      </div>
      <p className="mt-7 text-base font-extrabold text-navy">Model KNN sedang menganalisis</p>
      <AnimatePresence mode="wait">
        <motion.p
          key={s}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-1 text-sm font-medium text-slate2"
        >
          {s === 2 ? `Memilih ${k} tetangga terdekat…` : STEPS[s]}
        </motion.p>
      </AnimatePresence>
    </motion.div>
  );
}

function Result({ r, meta, onInspectFeature, onExport }) {
  const [openTable, setOpenTable] = useState(false);
  const [activeNeighbor, setActiveNeighbor] = useState(r.neighbors[0]);

  return (
    <motion.div
      key="res"
      initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Kartu Skor Risiko Gelap ala Video 00:07 */}
      <DarkRiskReportCard
        ratio={r.positive_ratio}
        positiveNeighbors={r.positive_neighbors}
        k={r.k}
        label={r.label}
        riskFactors={r.risk_factors}
        onSelectFeature={onInspectFeature}
      />

      {/* Skor Stabilitas 3 Sistem Organ */}
      {r.system_scores && (
        <div className="glass rounded-3xl p-4 sm:p-5">
          <div className="label mb-3">Indeks Stabilitas Sistem Organ (/100)</div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              ["Endokrin", r.system_scores.endocrine],
              ["Metabolik", r.system_scores.metabolic],
              ["Genetik/Usia", r.system_scores.genetic_history],
            ].map(([name, val]) => (
              <div key={name} className="rounded-2xl bg-white/85 p-3 text-center">
                <div className="text-[11px] font-bold text-slate2">{name}</div>
                <div
                  className={`mt-1 text-xl font-extrabold tabular-nums ${
                    val >= 70 ? "text-teal-700" : val >= 45 ? "text-amber-600" : "text-coral-600"
                  }`}
                >
                  {val}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4 Kartu Biomarker Utama (klik untuk membuka Drawer) */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="label">Spektrum Biomarker Pasien</span>
          <span className="text-[11px] font-bold text-teal">Klik kartu untuk banding kohort</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {["Glucose", "BMI", "BloodPressure", "Insulin"].map((f) => (
            <BiomarkerRangeTile
              key={f}
              compact
              feature={f}
              value={r.used_values[f]}
              unit={meta.input_limits[f].unit}
              onInspect={onInspectFeature}
            />
          ))}
        </div>
      </div>

      {/* Konstelasi K=13 Tetangga Terdekat */}
      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="label">{r.k} Tetangga Terdekat (Euclidean)</span>
          <div className="flex gap-3 text-[11px] font-bold text-slate2">
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-coral" /> Diabetes ({r.positive_neighbors})
            </span>
            <span className="flex items-center gap-1">
              <i className="h-2 w-2 rounded-full bg-teal" /> Negatif ({r.negative_neighbors})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {r.neighbors.map((n, i) => {
            const sel = activeNeighbor?.rank === n.rank;
            return (
              <motion.button
                key={n.rank}
                type="button"
                onClick={() => setActiveNeighbor(n)}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15 + i * 0.03, type: "spring", stiffness: 280, damping: 16 }}
                className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-extrabold text-white transition ${
                  n.label ? "bg-coral" : "bg-teal"
                } ${sel ? "ring-2 ring-navy ring-offset-2 scale-110" : "opacity-85 hover:opacity-100"}`}
              >
                #{n.rank}
              </motion.button>
            );
          })}
        </div>

        {/* Detail Tetangga Terpilih */}
        {activeNeighbor && (
          <div className="mt-3 rounded-2xl border border-navy/8 bg-white/85 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-navy">
                Tetangga #{activeNeighbor.rank} · Jarak{" "}
                <span className="text-azure tabular-nums">{activeNeighbor.distance.toFixed(4)}</span>
              </span>
              <Badge tone={activeNeighbor.label ? "coral" : "teal"}>
                {activeNeighbor.label ? "Positif Diabetes" : "Tidak Diabetes"}
              </Badge>
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-2 text-[11px]">
              {[
                ["Gluc", activeNeighbor.Glucose],
                ["BMI", activeNeighbor.BMI],
                ["BP", activeNeighbor.BloodPressure],
                ["Usia", activeNeighbor.Age],
                ["Preg", activeNeighbor.Pregnancies],
                ["Skin", activeNeighbor.SkinThickness],
                ["Ins", activeNeighbor.Insulin],
                ["DPF", activeNeighbor.DiabetesPedigreeFunction],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-paper px-2 py-1.5">
                  <span className="text-slate2">{k}: </span>
                  <b className="text-navy tabular-nums">{v}</b>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpenTable(!openTable)}
          className="mt-3 flex items-center gap-1 text-xs font-bold text-teal hover:underline"
        >
          {openTable ? "Sembunyikan" : "Lihat"} tabel lengkap {r.k} tetangga
          <ChevronDown
            size={14}
            className={`transition-transform ${openTable ? "rotate-180" : ""}`}
          />
        </button>

        <AnimatePresence>
          {openTable && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="scroll-thin mt-2 overflow-x-auto rounded-2xl border border-navy/8 bg-white/90">
                <table className="w-full min-w-[480px] text-left text-xs">
                  <thead className="bg-mint/70 text-slate2">
                    <tr>
                      {["#", "Jarak", "Label", "Gluc", "BMI", "BP", "Ins", "DPF", "Usia"].map(
                        (h) => (
                          <th key={h} className="px-2.5 py-2 font-bold">
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {r.neighbors.map((n) => (
                      <tr key={n.rank} className="border-t border-navy/5 font-semibold text-navy">
                        <td className="px-2.5 py-1.5 font-extrabold">#{n.rank}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.distance.toFixed(3)}</td>
                        <td className="px-2.5 py-1.5">
                          <Badge tone={n.label ? "coral" : "teal"}>
                            {n.label ? "Diabetes" : "Negatif"}
                          </Badge>
                        </td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.Glucose}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.BMI}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.BloodPressure}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.Insulin}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.DiabetesPedigreeFunction}</td>
                        <td className="px-2.5 py-1.5 tabular-nums">{n.Age}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Imputasi & Peringatan Rentang */}
      {r.imputed_fields.length > 0 && (
        <div className="flex gap-2 rounded-2xl bg-mint/70 p-3.5 text-xs font-medium text-navy">
          <Info size={16} className="mt-0.5 shrink-0 text-teal" />
          <span>
            <b>{r.imputed_fields.join(" & ")}</b> dikosongkan sehingga otomatis diisi median data latih (
            {r.imputed_fields.map((f) => `${f}: ${r.used_values[f]}`).join(", ")}).
          </span>
        </div>
      )}

      {r.warnings.map((w) => (
        <div key={w} className="flex gap-2 rounded-2xl bg-coral/12 p-3.5 text-xs font-medium text-navy">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-coral" />
          <span>{w}</span>
        </div>
      ))}

      <div className="glass rounded-2xl p-3.5 text-[11px] leading-relaxed text-slate2">
        Hasil prediksi adalah alat bantu pembelajaran berbasis model KNN dengan akurasi data uji{" "}
        <b className="text-navy">{pct(meta.metrics.accuracy)}</b>. Bukan pengganti diagnosis dokter.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-slate2">
        <span>Latensi komputasi server: {r.latency_ms} ms</span>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExport} className="inline-flex items-center gap-1 text-azure hover:underline">
            <Download size={13} /> Unduh Laporan JSON
          </button>
          <Link to="/history" className="text-teal hover:underline">
            Lihat Riwayat →
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function Predict() {
  const { meta } = useMeta();
  const { add } = useHistory();
  const { draftInput, setDraftInput, setSelectedId } = useActiveCase();

  const empty = useMemo(
    () => Object.fromEntries(meta.features.map((f) => [f, ""])),
    [meta.features]
  );

  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState("idle"); // idle | loading | done
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState("");
  const [drawerFeature, setDrawerFeature] = useState(null);
  const panel = useRef(null);

  // Jika user menekan "Muat ke Prediksi" dari halaman Riwayat
  useEffect(() => {
    if (!draftInput) return;
    setForm(
      Object.fromEntries(
        meta.features.map((f) => [f, draftInput[f] != null ? String(draftInput[f]) : ""])
      )
    );
    setErrors({});
    setPhase("idle");
    setResult(null);
    setDraftInput(null);
  }, [draftInput, meta.features, setDraftInput]);

  const presets = meta.cohort_analytics?.clinical_presets || [];

  const onChange = (n, v) => {
    setForm((f) => ({ ...f, [n]: v }));
    setErrors((e) => ({ ...e, [n]: undefined }));
  };

  const validate = () => {
    const e = {};
    for (const f of meta.features) {
      const lim = meta.input_limits[f];
      const raw = String(form[f]).trim();
      if (raw === "") {
        if (!lim.optional) e[f] = "Wajib diisi.";
        continue;
      }
      const v = Number(raw);
      if (!Number.isFinite(v)) e[f] = "Harus berupa angka.";
      else if (lim.optional && v === 0) continue;
      else if (v < lim.min || v > lim.max) e[f] = `Harus antara ${lim.min} dan ${lim.max}.`;
      else if (f === "Pregnancies" && !Number.isInteger(v)) e[f] = "Harus bilangan bulat.";
    }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setApiError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setPhase("loading");
    if (window.innerWidth < 1280) panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    const payload = Object.fromEntries(
      meta.features.map((f) => {
        const raw = String(form[f]).trim();
        const v = raw === "" ? null : Number(raw);
        return [f, meta.input_limits[f].optional && v === 0 ? null : v];
      })
    );

    try {
      const [res] = await Promise.all([
        postPredict(payload),
        new Promise((r) => setTimeout(r, 1100)),
      ]);
      add(payload, res);
      setSelectedId("latest");
      setResult(res);
      setPhase("done");
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      setApiError(err.message);
      setPhase("idle");
    }
  };

  const reset = () => {
    setForm(empty);
    setErrors({});
    setResult(null);
    setPhase("idle");
    setApiError("");
  };

  const exportReport = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify({ timestamp: new Date().toISOString(), result }, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `laporan-diacare-${Date.now()}.json`;
    a.click();
  };

  // Hitung preview level risiko anatomi secara langsung saat mengisi form
  const liveGlucose = Number(form.Glucose || 105);
  const liveBmi = Number(form.BMI || 25);
  const liveRiskLevel =
    liveGlucose >= 140 || liveBmi >= 32
      ? "high"
      : liveGlucose >= 115 || liveBmi >= 27
      ? "medium"
      : "low";

  const previewCase = useMemo(
    () => ({
      name: "Pasien Skrining Aktif",
      input: result
        ? result.used_values
        : Object.fromEntries(
            meta.features.map((f) => [
              f,
              form[f] !== "" ? Number(form[f]) : meta.dataset.describe[f]["50%"],
            ])
          ),
      prediction: result || { percentiles: {} },
    }),
    [result, form, meta]
  );

  return (
    <>
      <PageHeading
        eyebrow="Clinical Prediction Workbench"
        title="Prediksi Diabetes Pasien Perempuan"
      >
        Masukkan 8 hasil pemeriksaan medis. Fitur diproses dengan imputasi median, StandardScaler,
        dan klasifikasi KNN (K = {meta.best_k}) secara langsung di server.
      </PageHeading>

      <div className="grid gap-5 xl:grid-cols-[1.08fr_1fr]">
        {/* KIRI: Formulir Input Pemeriksaan */}
        <Card tilt={false} className="order-1">
          <form onSubmit={submit} noValidate>
            <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-navy/8 pb-4">
              <span className="label mr-1 flex items-center gap-1 text-teal">
                <Sparkles size={13} /> Isi cepat kasus
              </span>
              {presets.map((p) => (
                <motion.button
                  key={p.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    setForm(
                      Object.fromEntries(
                        Object.entries(p.input).map(([a, b]) => [a, String(b)])
                      )
                    );
                    setErrors({});
                  }}
                  className="rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-teal-700 transition hover:bg-teal hover:text-white"
                >
                  {p.tag}
                </motion.button>
              ))}
              <button
                type="button"
                onClick={reset}
                className="ml-auto flex items-center gap-1 text-xs font-bold text-slate2 hover:text-navy"
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>

            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              {meta.features.map((f, i) => (
                <Field
                  key={f}
                  index={i}
                  name={f}
                  lim={meta.input_limits[f]}
                  value={form[f]}
                  error={errors[f]}
                  onChange={onChange}
                />
              ))}
            </div>

            {apiError && (
              <div className="mt-4 flex gap-2 rounded-2xl bg-coral/12 p-3 text-sm font-semibold text-coral-600">
                <AlertCircle size={18} className="shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <Button type="submit" disabled={phase === "loading"} className="mt-6 w-full !py-3.5 text-[15px]">
              {phase === "loading" ? "Menjalankan model KNN…" : "Analisis & Prediksi Sekarang"}
            </Button>
          </form>
        </Card>

        {/* KANAN: Preview Anatomi Live / Loading / Hasil KNN Lengkap */}
        <div ref={panel} className="order-2 scroll-mt-4">
          <div className="xl:sticky xl:top-4">
            <AnimatePresence mode="wait">
              {phase === "loading" ? (
                <Card tilt={false}>
                  <Loading k={meta.best_k} />
                </Card>
              ) : phase === "done" && result ? (
                <Result
                  r={result}
                  meta={meta}
                  onInspectFeature={setDrawerFeature}
                  onExport={exportReport}
                />
              ) : (
                <Card tilt={false}>
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="label text-teal">Pratinjau Anatomi Reaktif</span>
                      <Badge tone={liveRiskLevel === "high" ? "coral" : liveRiskLevel === "medium" ? "amber" : "teal"}>
                        Glukosa: {fmtNum(liveGlucose, 0)} mg/dL
                      </Badge>
                    </div>

                    <FemaleAnatomy
                      className="my-2 h-[310px] w-full max-w-[260px]"
                      riskLevel={liveRiskLevel}
                      onSelectHotspot={setDrawerFeature}
                    />

                    <p className="mt-2 text-base font-extrabold text-navy">
                      Siap menghitung kemiripan {meta.best_k} tetangga
                    </p>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate2">
                      Isi hasil pemeriksaan di sebelah kiri atau pilih salah satu kasus cepat, lalu
                      tekan <b>Analisis &amp; Prediksi Sekarang</b>. Warna pankreas bereaksi langsung
                      terhadap nilai glukosa dan BMI yang Anda ketik.
                    </p>
                  </motion.div>
                </Card>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ClinicalDrawer
        feature={drawerFeature}
        onSelectFeature={setDrawerFeature}
        onClose={() => setDrawerFeature(null)}
        meta={meta}
        activeCase={previewCase}
      />
    </>
  );
}
