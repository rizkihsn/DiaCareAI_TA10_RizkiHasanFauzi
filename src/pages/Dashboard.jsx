import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ChevronDown,
  Dna,
  Droplets,
  HeartPulse,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import { Badge, Button, Card, Reveal, fmtNum, pct } from "../components/ui";
import FemaleAnatomy from "../components/medical/FemaleAnatomy";
import ClinicalDrawer from "../components/medical/ClinicalDrawer";
import {
  BiomarkerRangeTile,
  PercentileCompareCard,
  SpectrumOverviewChart,
} from "../components/charts/BiomarkerSpectrum";
import { DarkRiskReportCard } from "../components/charts/RiskGauge";
import { MiniSparkline, PopulationTrajectoryChart } from "../components/charts/TimelineCurve";
import { useActiveCase, useHistory, useMeta } from "../context/AppState";
import { FEATURE_INFO, classifyBiomarker } from "../constants/clinicalData";

export default function Dashboard() {
  const { meta } = useMeta();
  const { items } = useHistory();
  const { activeCase, presets, selectedId, setSelectedId, drawerFeature, setDrawerFeature } =
    useActiveCase();

  const [expandedSystem, setExpandedSystem] = useState("metabolic");
  const [trajMetric, setTrajMetric] = useState("glucose");

  if (!activeCase) return null;

  const d = meta.dataset;
  const m = meta.metrics;
  const cohort = meta.cohort_analytics;
  const pred = activeCase.prediction;
  const inp = activeCase.input;

  const riskLevel =
    pred.label === 1 ? "high" : pred.positive_neighbors >= 5 ? "medium" : "low";

  const percentileCompareItems = ["Glucose", "BMI", "Age", "DiabetesPedigreeFunction"].map(
    (f) => ({
      feature: f,
      label: FEATURE_INFO[f].short,
      patientPct: pred.percentiles?.[f] ?? 50,
      cohortPosPct: cohort.cohort_percentiles[f]?.pos_pct_in_cohort ?? 60,
    })
  );

  const systemGroups = [
    {
      id: "endocrine",
      title: "Sistem Endokrin & Glikemik",
      score: pred.system_scores?.endocrine ?? 60,
      icon: Droplets,
      tags: ["Glucose", "Insulin"],
      chipLabels: ["# Glukosa Plasma", "# Insulin Serum", "# Sel Beta Pankreas"],
    },
    {
      id: "metabolic",
      title: "Laporan Profil Metabolik",
      score: pred.system_scores?.metabolic ?? 64,
      icon: Activity,
      tags: ["BMI", "BloodPressure", "SkinThickness"],
      chipLabels: ["# Indeks Massa Tubuh", "# Tekanan Diastolik", "# Lemak Subkutan"],
    },
    {
      id: "genetic",
      title: "Faktor Genetik & Reproduksi",
      score: pred.system_scores?.genetic_history ?? 58,
      icon: Dna,
      tags: ["DiabetesPedigreeFunction", "Pregnancies", "Age"],
      chipLabels: ["# Skor Silsilah (DPF)", "# Riwayat Kehamilan", "# Faktor Usia"],
    },
  ];

  const dpfStatus = classifyBiomarker("DiabetesPedigreeFunction", inp.DiabetesPedigreeFunction);

  return (
    <div className="space-y-5">
      {/* Pemilih Kasus Pasien Interaktif */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mr-1">Simulasi Profil Pasien:</span>
          {presets.map((p) => {
            const active = selectedId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-navy text-white shadow-soft"
                    : "glass text-slate2 hover:text-navy"
                }`}
              >
                {p.tag}
              </button>
            );
          })}
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedId("latest")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedId === "latest"
                  ? "bg-gradient-to-r from-teal to-azure text-white shadow-lift"
                  : "bg-mint text-teal-700 hover:bg-teal hover:text-white"
              }`}
            >
              Prediksi Anda ({items[0].id})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate2">
          <span>Model: KNN (K={meta.best_k})</span>
          <span>·</span>
          <span>Akurasi Uji {pct(m.accuracy)}</span>
        </div>
      </div>

      {/* BARIS 1: 3-Column Clinical Cockpit (mengacu langsung pada video 00:00-00:04) */}
      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        {/* KIRI: Ringkasan Pasien + Pemeriksaan Klinis */}
        <div className="col-span-12 space-y-4 lg:col-span-4 xl:col-span-3">
          <Card pad="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 text-[11px] font-extrabold text-teal-700">
                <Sparkles size={13} /> Ringkasan Klinis
              </span>
              <Badge tone={pred.label === 1 ? "coral" : pred.positive_neighbors >= 5 ? "amber" : "teal"}>
                {pred.label_text}
              </Badge>
            </div>

            <h2 className="mt-3 text-xl font-extrabold leading-snug text-navy">
              Prediksi Diabetes Pasien Perempuan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate2">{activeCase.summary}</p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white/80 p-3">
                <div className="text-[10px] font-bold uppercase text-slate2">Dataset Latih</div>
                <div className="mt-0.5 text-lg font-extrabold text-navy tabular-nums">
                  {d.rows} <span className="text-xs font-semibold text-slate2">pasien</span>
                </div>
              </div>
              <div className="rounded-2xl bg-white/80 p-3">
                <div className="text-[10px] font-bold uppercase text-slate2">Prediksi Browser</div>
                <div className="mt-0.5 text-lg font-extrabold text-teal-700 tabular-nums">
                  {items.length} <span className="text-xs font-semibold text-slate2">tersimpan</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Link to="/predict" className="w-full">
                <Button className="w-full">
                  Uji Pemeriksaan Baru <ArrowRight size={15} />
                </Button>
              </Link>
              <Link to="/performance" className="w-full">
                <Button variant="ghost" className="w-full">
                  Evaluasi Model KNN
                </Button>
              </Link>
            </div>
          </Card>

          <Card pad="p-5" delay={0.08}>
            <div className="mb-3 flex items-center justify-between">
              <span className="label">Pemeriksaan Medis Aktif</span>
              <span className="text-[11px] font-bold text-teal">Klik baris</span>
            </div>
            <div className="space-y-2">
              {["Glucose", "BloodPressure", "BMI", "Age"].map((f) => {
                const cls = classifyBiomarker(f, inp[f]);
                const dot =
                  cls.tone === "coral"
                    ? "bg-coral"
                    : cls.tone === "amber"
                    ? "bg-amber"
                    : "bg-teal";
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setDrawerFeature(f)}
                    className="flex w-full items-center justify-between rounded-2xl border border-navy/5 bg-white/75 px-3.5 py-2.5 text-left transition hover:border-teal/30 hover:bg-white"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
                      <div>
                        <div className="text-xs font-extrabold text-navy">
                          {FEATURE_INFO[f].short}
                        </div>
                        <div className="text-[10px] font-medium text-slate2">{cls.label}</div>
                      </div>
                    </div>
                    <div className="text-right text-xs font-extrabold text-navy tabular-nums">
                      {fmtNum(inp[f], f === "BMI" ? 1 : 0)}{" "}
                      <span className="text-[10px] font-semibold text-slate2">
                        {meta.input_limits[f].unit}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* TENGAH: Real-Time Metabolic Monitoring + Anatomi Perempuan Kaca 3D */}
        <Reveal className="col-span-12 lg:col-span-8 xl:col-span-5" delay={0.05}>
          <div className="glass relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-5 sm:p-6">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-mint/45 via-transparent to-azure/5" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="label text-teal">Pemantauan Metabolik Real-Time</div>
                <h3 className="text-lg font-extrabold text-navy">
                  Peta Anatomi Risiko Diabetes
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-navy shadow-soft">
                  <UserRoundCheck size={13} className="text-teal" />
                  Pasien Perempuan
                </span>
              </div>
            </div>

            {/* Panggung Anatomi */}
            <div className="relative z-10 my-2 flex flex-1 items-center justify-center">
              <FemaleAnatomy
                className="h-[340px] w-full max-w-[295px] sm:h-[385px]"
                riskLevel={riskLevel}
                activeFeature={drawerFeature}
                onSelectHotspot={(f) => setDrawerFeature(f)}
              />

              {/* Chip indikator mengambang di sekitar tubuh */}
              <button
                type="button"
                onClick={() => setDrawerFeature("Glucose")}
                className="glass absolute left-0 top-[26%] hidden rounded-2xl px-3 py-2 text-left transition hover:scale-105 sm:block"
              >
                <div className="text-[10px] font-bold uppercase text-slate2">Glukosa 2-Jam</div>
                <div className="text-sm font-extrabold text-navy tabular-nums">
                  {fmtNum(inp.Glucose, 0)} <span className="text-[10px] text-slate2">mg/dL</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDrawerFeature("Insulin")}
                className="glass absolute right-0 top-[44%] hidden rounded-2xl px-3 py-2 text-left transition hover:scale-105 sm:block"
              >
                <div className="text-[10px] font-bold uppercase text-slate2">Insulin Serum</div>
                <div className="text-sm font-extrabold text-navy tabular-nums">
                  {fmtNum(inp.Insulin, 0)} <span className="text-[10px] text-slate2">μU/mL</span>
                </div>
              </button>
            </div>

            {/* Kartu Sparkline Monitoring di bagian bawah (seperti Blood Pressure & Heart Rate di 00:00) */}
            <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDrawerFeature("BloodPressure")}
                className="flex items-center justify-between rounded-2xl border border-white/90 bg-white/85 px-4 py-3 text-left shadow-soft transition hover:border-teal/40"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate2">
                    <HeartPulse size={13} className="text-azure" /> Tekanan Diastolik
                  </div>
                  <div className="mt-0.5 text-xl font-extrabold text-navy tabular-nums">
                    {fmtNum(inp.BloodPressure, 0)}{" "}
                    <span className="text-xs font-semibold text-slate2">mm Hg</span>
                  </div>
                </div>
                <MiniSparkline points={[64, 68, 72, 70, 74, inp.BloodPressure]} color="#0284C7" />
              </button>

              <button
                type="button"
                onClick={() => setDrawerFeature("Glucose")}
                className="flex items-center justify-between rounded-2xl border border-white/90 bg-white/85 px-4 py-3 text-left shadow-soft transition hover:border-coral/40"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate2">
                    <Droplets size={13} className="text-coral" /> Glukosa Plasma
                  </div>
                  <div className="mt-0.5 text-xl font-extrabold text-navy tabular-nums">
                    {fmtNum(inp.Glucose, 0)}{" "}
                    <span className="text-xs font-semibold text-slate2">mg/dL</span>
                  </div>
                </div>
                <MiniSparkline
                  points={[96, 108, 114, 126, 134, inp.Glucose]}
                  color={riskLevel === "high" ? "#F05252" : "#0B9488"}
                />
              </button>
            </div>
          </div>
        </Reveal>

        {/* KANAN: Risiko Kesehatan & Panel Biomarker Bersarang (video 00:00-00:01) */}
        <div className="col-span-12 space-y-3.5 xl:col-span-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-base font-extrabold text-navy">Laporan Risiko Sistem</h3>
            <span className="text-xs font-bold text-teal">Klik kartu untuk inspeksi</span>
          </div>

          {systemGroups.map((grp) => {
            const Icon = grp.icon;
            const isOpen = expandedSystem === grp.id;
            const scoreColor =
              grp.score >= 70
                ? "text-teal-700 bg-mint"
                : grp.score >= 45
                ? "text-amber-600 bg-amber-100"
                : "text-coral-600 bg-coral/15";

            return (
              <div
                key={grp.id}
                className="glass overflow-hidden rounded-[24px] p-4 transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedSystem(isOpen ? "" : grp.id)}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal/15 to-azure/15 text-navy">
                      <Icon size={19} className="text-teal-700" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-navy">{grp.title}</div>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${scoreColor}`}
                        >
                          {grp.score} / 100
                        </span>
                        <span className="text-[11px] font-semibold text-slate2">
                          Indeks Stabilitas
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate2 transition-transform ${
                      isOpen ? "rotate-180 text-navy" : ""
                    }`}
                  />
                </button>

                {/* Progress bar spektrum di header kartu (seperti 00:00-00:01) */}
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-navy/8">
                  <motion.div
                    className="h-full rounded-full grad-spectrum"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(12, 100 - grp.score + 15)}%` }}
                    transition={{ duration: 0.7 }}
                  />
                </div>

                {/* Tag hashtag faktor klinis */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {grp.chipLabels.map((lbl, idx) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setDrawerFeature(grp.tags[idx] || grp.tags[0])}
                      className="rounded-lg bg-white/80 px-2.5 py-1 text-[11px] font-bold text-slate2 transition hover:bg-mint hover:text-navy"
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                {/* Konten bersarang 2x2 Biomarker Grid saat kartu dibuka */}
                <AnimatePresence initial={false}>
                  {isOpen && grp.id === "metabolic" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 grid grid-cols-2 gap-2.5 pt-1">
                        <BiomarkerRangeTile
                          compact
                          feature="Glucose"
                          value={inp.Glucose}
                          unit="mg/dL"
                          onInspect={setDrawerFeature}
                        />
                        <button
                          type="button"
                          onClick={() => setDrawerFeature("DiabetesPedigreeFunction")}
                          className="flex flex-col justify-between rounded-2xl border border-navy/8 bg-white/85 p-3.5 text-left transition hover:border-teal/35 hover:shadow-soft"
                        >
                          <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate2">
                            DPF (Genetik)
                          </div>
                          <div className="my-2 rounded-xl bg-paper px-3 py-2 text-center">
                            <div className="text-[11px] font-bold text-slate2">
                              {dpfStatus.status === "optimal" ? "Normal" : "Terdeteksi"}
                            </div>
                            <div className="text-sm font-extrabold text-navy tabular-nums">
                              {fmtNum(inp.DiabetesPedigreeFunction, 3)}
                            </div>
                          </div>
                          <div className="text-[10px] font-bold text-teal-700">
                            {dpfStatus.label} · Detail →
                          </div>
                        </button>
                        <BiomarkerRangeTile
                          compact
                          feature="BMI"
                          value={inp.BMI}
                          unit="kg/m²"
                          onInspect={setDrawerFeature}
                        />
                        <BiomarkerRangeTile
                          compact
                          feature="Insulin"
                          value={inp.Insulin}
                          unit="μU/mL"
                          onInspect={setDrawerFeature}
                        />
                      </div>
                    </motion.div>
                  )}

                  {isOpen && grp.id !== "metabolic" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 grid grid-cols-2 gap-2.5 pt-1">
                        {grp.tags.slice(0, 2).map((t) => (
                          <BiomarkerRangeTile
                            key={t}
                            compact
                            feature={t}
                            value={inp[t]}
                            unit={meta.input_limits[t].unit}
                            onInspect={setDrawerFeature}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* BARIS 2: Dua Kartu Gelap Khas Referensi Video (00:05-00:07) */}
      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        <Reveal className="col-span-12 xl:col-span-6" delay={0.05}>
          <DarkRiskReportCard
            ratio={pred.positive_ratio}
            positiveNeighbors={pred.positive_neighbors}
            k={pred.k}
            label={pred.label}
            riskFactors={pred.risk_factors}
            onSelectFeature={(f) => setDrawerFeature(f)}
          />
        </Reveal>

        <Reveal className="col-span-12 xl:col-span-6" delay={0.1}>
          <PercentileCompareCard
            items={percentileCompareItems}
            subtitle="Perbandingan persentil pasien aktif (batang teal) terhadap median pasien diabetes di kohort latih (batang arsir)."
          />
        </Reveal>
      </div>

      {/* BARIS 3: Spektrum 8 Fitur dengan Penggaris Spotlight (00:16-00:20) & Kurva Populasi (00:21-00:23) */}
      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        <Card className="col-span-12 xl:col-span-7" tilt={false} delay={0.05}>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="label text-teal">Analisis Spektrum Komprehensif</span>
              <h3 className="text-lg font-extrabold text-navy">
                Profil 8 Parameter Medis Pasien vs Kohort
              </h3>
            </div>
            <Link to="/dataset" className="text-xs font-bold text-teal hover:underline">
              Eksplorasi 768 data →
            </Link>
          </div>
          <SpectrumOverviewChart
            features={meta.features}
            patientValues={inp}
            percentiles={pred.percentiles}
            cohortStats={cohort.cohort_percentiles}
            limits={meta.input_limits}
            onInspect={setDrawerFeature}
          />
        </Card>

        <Card className="col-span-12 xl:col-span-5" tilt={false} delay={0.1}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="label text-teal">Trajektori Populasi Perempuan</span>
              <h3 className="text-lg font-extrabold text-navy">
                Tren Usia pada Kohort Pima
              </h3>
            </div>
            <div className="flex rounded-xl bg-mint/70 p-1 text-[11px] font-bold">
              {[
                ["glucose", "Glukosa"],
                ["bmi", "BMI"],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTrajMetric(k)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    trajMetric === k ? "bg-teal text-white shadow-soft" : "text-navy"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
          <PopulationTrajectoryChart
            trajectories={cohort.age_trajectories}
            metric={trajMetric}
          />
        </Card>
      </div>

      {/* Panel Geser Detail Biomarker (00:02-00:04) */}
      <ClinicalDrawer
        feature={drawerFeature}
        onSelectFeature={setDrawerFeature}
        onClose={() => setDrawerFeature(null)}
        meta={meta}
        activeCase={activeCase}
      />
    </div>
  );
}
