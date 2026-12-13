import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CountUp, PageHeading, pct } from "../components/ui";
import { CorrelationHeatmap, Donut, HatchBars } from "../components/charts/MatrixCharts";
import { PercentileCompareCard } from "../components/charts/BiomarkerSpectrum";
import { PopulationTrajectoryChart } from "../components/charts/TimelineCurve";
import { useMeta } from "../context/AppState";
import { FEATURE_INFO } from "../constants/clinicalData";

const n = (v, d = 2) =>
  Number(v).toLocaleString("id-ID", { maximumFractionDigits: d });

export default function DatasetPage() {
  const { meta } = useMeta();
  const d = meta.dataset;
  const cohort = meta.cohort_analytics;

  const [f, setF] = useState("Glucose");
  const [trajMetric, setTrajMetric] = useState("glucose");

  const h = d.histograms[f],
    s = d.describe[f],
    cm = d.class_means[f];
  const corr = Object.entries(d.correlation_with_outcome).sort((a, b) => b[1] - a[1]);
  const zeroCols = meta.zero_cols;

  const steps = [
    [
      "Deteksi nilai 0 tidak wajar secara medis",
      `Pada ${zeroCols.join(", ")}. Total ${zeroCols.reduce((a, c) => a + d.zero_counts[c], 0)} nilai 0 ditandai sebagai data kosong.`,
    ],
    [
      "Pregnancies dipertahankan apa adanya",
      `Nilai 0 kehamilan (${d.zero_counts.Pregnancies} pasien) valid secara klinis pada pasien perempuan.`,
    ],
    [
      "Stratified Split 80/20",
      `${d.n_train} data latih dan ${d.n_test} data uji menjaga proporsi kelas diabetes tetap seimbang.`,
    ],
    [
      "Imputasi median data latih",
      "Median dihitung khusus dari data latih agar tidak terjadi kebocoran informasi (data leakage).",
    ],
    [
      "StandardScaler pada 8 fitur",
      "Seluruh fitur distandarkan (Z-score) supaya fitur bernilai besar seperti Insulin tidak mendominasi jarak Euclidean.",
    ],
  ];

  // Bandingkan persentil median Non-Diabetes vs median Diabetes di kartu gelap (video 00:05-00:06)
  const classPercentileItems = ["Glucose", "BMI", "Age", "Pregnancies"].map((feat) => ({
    feature: feat,
    label: FEATURE_INFO[feat].short,
    patientPct: cohort.cohort_percentiles[feat]?.neg_pct_in_cohort ?? 40,
    cohortPosPct: cohort.cohort_percentiles[feat]?.pos_pct_in_cohort ?? 70,
  }));

  return (
    <>
      <PageHeading eyebrow="Dataset Insights" title="Eksplorasi Kohort Pima Indians Diabetes">
        Dataset klinis pasien perempuan berusia minimal 21 tahun dari National Institute of
        Diabetes and Digestive and Kidney Diseases (Smith et al., 1988). Seluruh grafik dihitung
        langsung dari data proyek.
      </PageHeading>

      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        {[
          ["Total Pasien Perempuan", d.rows],
          ["Parameter Medis", d.n_features],
          ["Nilai NaN Bawaan", d.missing_cells],
          ["Baris Duplikat", d.duplicates],
        ].map(([l, v], i) => (
          <Card key={l} className="col-span-6 lg:col-span-3" delay={i * 0.05} pad="p-4 sm:p-5">
            <div className="label">{l}</div>
            <div className="mt-1 text-3xl font-extrabold text-navy">
              <CountUp value={v} />
            </div>
          </Card>
        ))}

        {/* Distribusi Kelas + Audit Nilai 0 */}
        <Card className="col-span-12 md:col-span-5" delay={0.05}>
          <h3 className="mb-4 font-extrabold text-navy">Proporsi Kelas Outcome</h3>
          <Donut a={d.class_counts.neg} b={d.class_counts.pos} />
          <p className="mt-4 text-xs leading-relaxed text-slate2">
            Pasien Positif Diabetes berjumlah {d.class_counts.pos} orang (
            {pct(d.class_counts.pos / d.rows)}), sehingga terdapat ketidakseimbangan kelas.
          </p>
        </Card>

        <Card className="col-span-12 md:col-span-7" delay={0.1}>
          <h3 className="mb-1 font-extrabold text-navy">Audit Nilai 0 per Fitur</h3>
          <p className="mb-4 text-xs text-slate2">
            Batang koral menandakan nilai 0 yang tidak masuk akal secara fisiologis dan diimputasi
            saat preprocessing.
          </p>
          <div className="space-y-2.5">
            {meta.features.map((c) => {
              const z = d.zero_counts[c],
                bad = zeroCols.includes(c);
              return (
                <div
                  key={c}
                  className="grid grid-cols-[110px_1fr_70px] items-center gap-3 text-xs font-bold sm:grid-cols-[175px_1fr_80px]"
                >
                  <span className="truncate text-navy" title={c}>
                    {c}
                  </span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-mint">
                    <motion.div
                      className={`h-full rounded-full ${bad ? "bg-coral" : "bg-teal/45"}`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(z / d.rows) * 100}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                  </div>
                  <span className="text-right tabular-nums text-slate2">
                    {z} <span className="text-[10px]">({pct(z / d.rows, 0)})</span>
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Eksplorasi Distribusi per Fitur */}
        <Card className="col-span-12" tilt={false} delay={0.05}>
          <div className="mb-4 flex flex-wrap gap-2">
            {meta.features.map((k) => (
              <button
                key={k}
                onClick={() => setF(k)}
                className={`relative rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  f === k ? "text-white" : "bg-mint/70 text-navy hover:bg-mint"
                }`}
              >
                {f === k && (
                  <motion.span
                    layoutId="feat-chip"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-teal to-azure"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative">{k}</span>
              </button>
            ))}
          </div>

          <motion.div
            key={f}
            initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.35 }}
          >
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-extrabold text-navy">
                {FEATURE_INFO[f].id}{" "}
                <span className="text-sm font-semibold text-slate2">
                  · {f}
                  {meta.input_limits[f].unit && ` (${meta.input_limits[f].unit})`}
                </span>
              </h3>
              {zeroCols.includes(f) && (
                <p className="text-xs text-slate2">Nilai 0 dikecualikan dari histogram.</p>
              )}
            </div>

            <HatchBars edges={h.edges} neg={h.neg} pos={h.pos} height={215} />

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {[
                ["Rata-rata", s.mean],
                ["Std", s.std],
                ["Min", s.min],
                ["Median", s["50%"]],
                ["Maks", s.max],
                ["Rata2 Negatif", cm.neg],
                ["Rata2 Diabetes", cm.pos],
              ].map(([l, v]) => (
                <div key={l} className="rounded-2xl bg-white/80 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate2">
                    {l}
                  </div>
                  <div className="mt-1 text-base font-extrabold text-navy tabular-nums">
                    {n(v)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </Card>

        {/* Matriks Korelasi 8x8 (gaya video 00:14-00:15) & Trajektori Usia (00:21-00:23) */}
        <Card className="col-span-12 xl:col-span-7" tilt={false} delay={0.05}>
          <div className="mb-3">
            <span className="label text-teal">Matriks Korelasi Antar Biomarker</span>
            <h3 className="text-lg font-extrabold text-navy">
              Heatmap Korelasi Pearson (8 × 8 Fitur)
            </h3>
          </div>
          <CorrelationHeatmap features={meta.features} matrix={cohort.correlation_matrix} />
        </Card>

        <Card className="col-span-12 xl:col-span-5" tilt={false} delay={0.1}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="label text-teal">Kurva Kohort per Kelompok Usia</span>
              <h3 className="text-lg font-extrabold text-navy">
                Non-Diabetes vs Diabetes (21–61+ thn)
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

        {/* Kartu Gelap Perbandingan Persentil Kelas + Korelasi Outcome */}
        <div className="col-span-12 xl:col-span-6">
          <PercentileCompareCard
            title="Persentil Median: Sehat vs Diabetes"
            subtitle="Batang teal menunjukkan posisi persentil median Non-Diabetes; batang arsir menunjukkan median Diabetes pada data latih."
            items={classPercentileItems}
          />
        </div>

        <Card className="col-span-12 xl:col-span-6" delay={0.08}>
          <h3 className="mb-1 font-extrabold text-navy">Korelasi Fitur terhadap Outcome</h3>
          <p className="mb-4 text-xs text-slate2">
            Koefisien Pearson masing-masing fitur terhadap target diabetes (0/1).
          </p>
          <div className="space-y-3">
            {corr.map(([c, v]) => (
              <div
                key={c}
                className="grid grid-cols-[120px_1fr_46px] items-center gap-3 text-xs font-bold sm:grid-cols-[175px_1fr_46px]"
              >
                <span className="truncate text-navy">{c}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-mint">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-teal to-azure"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${Math.min(100, (Math.abs(v) / 0.5) * 100)}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9 }}
                  />
                </div>
                <span className="text-right tabular-nums text-slate2">{n(v)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Preprocessing Pipeline + Statistik Deskriptif */}
        <Card className="col-span-12 lg:col-span-5" delay={0.05}>
          <h3 className="mb-4 font-extrabold text-navy">Alur Preprocessing Data</h3>
          <ol className="space-y-3.5">
            {steps.map(([t, x], i) => (
              <motion.li
                key={t}
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex gap-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal text-[11px] font-extrabold text-white">
                  {i + 1}
                </span>
                <div>
                  <div className="text-sm font-extrabold text-navy">{t}</div>
                  <div className="text-xs leading-relaxed text-slate2">{x}</div>
                </div>
              </motion.li>
            ))}
          </ol>
        </Card>

        <Card className="col-span-12 lg:col-span-7" delay={0.1}>
          <h3 className="mb-4 font-extrabold text-navy">Statistik Deskriptif Lengkap</h3>
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-slate2">
                  {["Fitur", "Mean", "Std", "Min", "25%", "50%", "75%", "Maks"].map((h) => (
                    <th key={h} className="px-2.5 py-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meta.features.map((c) => {
                  const x = d.describe[c];
                  return (
                    <tr key={c} className="border-t border-navy/5 font-semibold text-navy">
                      <td className="px-2.5 py-2.5 font-extrabold">{c}</td>
                      {[x.mean, x.std, x.min, x["25%"], x["50%"], x["75%"], x.max].map((v, i) => (
                        <td key={i} className="px-2.5 py-2.5 tabular-nums">
                          {n(v)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
