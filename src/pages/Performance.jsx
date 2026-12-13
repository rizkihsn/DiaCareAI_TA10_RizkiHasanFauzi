import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Badge, Card, PageHeading, pct } from "../components/ui";
import { ConfusionMatrix, MetricRing } from "../components/charts/MatrixCharts";
import { CurveChart } from "../components/charts/TimelineCurve";
import { useMeta } from "../context/AppState";

export default function Performance() {
  const { meta } = useMeta();
  const m = meta.metrics,
    d = meta.dataset,
    kc = meta.k_curve,
    pc = m.per_class;
  const [[tn, fp], [fn, tp]] = m.confusion_matrix;
  const bi = kc.k.indexOf(meta.best_k);
  const rows = [
    ["Tidak Diabetes", pc.neg],
    ["Diabetes", pc.pos],
  ];

  const [openInsight, setOpenInsight] = useState("imbalance");
  const insights = [
    {
      id: "imbalance",
      score: Math.round(pc.pos.recall * 100),
      tone: "coral",
      severity: "Perlu Perhatian",
      title: "Sensitivitas (Recall) & Bias Kelas Mayoritas",
      detail: `Recall kelas Diabetes (${pct(pc.pos.recall)}) lebih rendah dibanding kelas Tidak Diabetes (${pct(pc.neg.recall)}). Hal ini wajar karena hanya ${pct(d.class_counts.pos / d.rows, 0)} pasien pada dataset yang positif diabetes, sehingga voting KNN cenderung lebih mudah condong ke kelas mayoritas.`,
    },
    {
      id: "cv_selection",
      score: Math.round((1 - kc.error_cv[bi]) * 100),
      tone: "teal",
      severity: "Optimal",
      title: `Pemilihan K = ${meta.best_k} Bebas Data Leakage`,
      detail: `Nilai K optimal ditentukan melalui stratified 5-fold cross-validation pada ${d.n_train} data latih (error CV terendah ${pct(kc.error_cv[bi])}), bukan dengan mengintip data uji. Ini menjaga evaluasi pada ${d.n_test} data uji tetap objektif.`,
    },
    {
      id: "scaling",
      score: Math.round(m.accuracy * 100),
      tone: "amber",
      severity: "Menengah",
      title: "Dampak Imputasi Median & StandardScaler",
      detail: `Fitur seperti Insulin (rentang hingga 846 μU/mL) memiliki skala ratusan kali lebih besar dari DPF (0,078–2,42). StandardScaler memastikan setiap fitur memiliki bobot jarak Euclidean yang setara.`,
    },
  ];

  return (
    <>
      <PageHeading eyebrow="Model Performance" title="Evaluasi & Optimasi Model KNN">
        Seluruh metrik dihitung pada {d.n_test} data uji ({pct(meta.test_size, 0)} dari {d.rows}{" "}
        pasien) yang dipisahkan sebelum pelatihan. Precision, Recall, dan F1 difokuskan pada
        deteksi kelas <b>Diabetes (Positif)</b>.
      </PageHeading>

      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        {/* 4 Cincin Metrik Utama */}
        <Card className="col-span-12" pad="p-5 sm:p-7">
          <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
            <MetricRing label="Accuracy" value={m.accuracy} color="#0B9488" note="semua kelas" />
            <MetricRing label="Precision" value={m.precision} color="#0284C7" note="kelas Diabetes" />
            <MetricRing label="Recall" value={m.recall} color="#F05252" note="kelas Diabetes" />
            <MetricRing label="F1-Score" value={m.f1} color="#0B9488" note="harmonik P & R" />
          </div>
        </Card>

        {/* Kurva K=1..40 gaya Scrubber Timeline (video 00:08-00:13) */}
        <Card className="col-span-12" tilt={false} delay={0.05}>
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="label text-teal">Eksperimen Pencarian Hyperparameter</span>
              <h3 className="text-lg font-extrabold text-navy">
                Optimasi Nilai K (K = 1 sampai 40)
              </h3>
            </div>
            <span className="text-xs font-bold text-azure">
              Geser kursor di grafik atau klik tag rezim di bawah
            </span>
          </div>
          <p className="mb-4 text-xs leading-relaxed text-slate2">
            Pada K = {meta.best_k}: error validasi silang 5-fold mencapai minimum{" "}
            <b className="text-navy">{pct(kc.error_cv[bi])}</b> dan error data uji{" "}
            <b className="text-navy">{pct(kc.error_test[bi])}</b>.
          </p>
          <CurveChart
            x={kc.k}
            bestX={meta.best_k}
            series={[
              { name: "Error Rate Data Uji", values: kc.error_test, color: "#F05252" },
              { name: "Error Rate CV 5-Fold (Data Latih)", values: kc.error_cv, color: "#0B9488" },
            ]}
          />
        </Card>

        {/* Confusion Matrix */}
        <Card className="col-span-12 lg:col-span-5" delay={0.05}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-extrabold text-navy">Confusion Matrix</h3>
            <Badge tone="teal">{d.n_test} Data Uji</Badge>
          </div>
          <ConfusionMatrix cm={m.confusion_matrix} />
          <p className="mt-4 text-xs leading-relaxed text-slate2">
            Dari {tp + fn} pasien diabetes pada data uji, <b className="text-navy">{tp}</b>{" "}
            terdeteksi benar dan <b className="text-coral-600">{fn}</b> terlewat (false negative).
            Dari {tn + fp} pasien non-diabetes, <b className="text-navy">{tn}</b> terklasifikasi
            tepat dan {fp} salah diprediksi positif.
          </p>
        </Card>

        {/* Laporan Per Kelas + Panel Insights ala Video 00:14-00:15 */}
        <Card className="col-span-12 lg:col-span-7" delay={0.1}>
          <h3 className="mb-4 font-extrabold text-navy">Laporan Klasifikasi per Kelas</h3>
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-slate2">
                  <th className="py-2 pr-3">Kelas</th>
                  <th className="px-3 py-2">Precision</th>
                  <th className="px-3 py-2">Recall</th>
                  <th className="px-3 py-2">F1</th>
                  <th className="px-3 py-2">Support</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([n, r]) => (
                  <tr key={n} className="border-t border-navy/5 font-bold text-navy">
                    <td className="py-3 pr-3">{n}</td>
                    {[r.precision, r.recall, r["f1-score"]].map((v, i) => (
                      <td key={i} className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-12 tabular-nums">{v.toFixed(3)}</span>
                          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-mint sm:block">
                            <div
                              className="h-full rounded-full bg-teal"
                              style={{ width: `${v * 100}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    ))}
                    <td className="px-3 py-3 tabular-nums">{r.support}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Insights Accordion ala Video 00:14-00:15 */}
          <div className="mt-5 border-t border-navy/8 pt-4">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal">
              <Sparkles size={13} /> Temuan &amp; Analisis Model (Insights)
            </div>
            <div className="space-y-2">
              {insights.map((ins) => {
                const open = openInsight === ins.id;
                return (
                  <div
                    key={ins.id}
                    className="rounded-2xl border border-navy/8 bg-white/80 p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenInsight(open ? "" : ins.id)}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-extrabold text-navy tabular-nums">
                          {ins.score}
                          <span className="text-[11px] font-semibold text-slate2">/100</span>
                        </span>
                        <div>
                          <div className="text-xs font-extrabold text-navy">{ins.title}</div>
                          <Badge tone={ins.tone} className="mt-0.5 !py-0.5 !text-[10px]">
                            {ins.severity}
                          </Badge>
                        </div>
                      </div>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 text-slate2 transition-transform ${
                          open ? "rotate-180 text-navy" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.p
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden pt-2.5 text-xs leading-relaxed text-slate2"
                        >
                          {ins.detail}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Konfigurasi Evaluasi */}
        <Card className="col-span-12" delay={0.05}>
          <h3 className="mb-4 font-extrabold text-navy">Konfigurasi Pelatihan &amp; Pengujian</h3>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["Pembagian Data", `${pct(1 - meta.test_size, 0)} latih / ${pct(meta.test_size, 0)} uji`],
              ["Jumlah Sampel", `${d.n_train} latih / ${d.n_test} uji`],
              ["Nilai K Optimal", `K = ${meta.best_k} (Euclidean)`],
              ["Random State", meta.random_state],
            ].map(([a, b]) => (
              <div key={a} className="rounded-2xl bg-white/80 p-4">
                <div className="label">{a}</div>
                <div className="mt-1 text-lg font-extrabold text-navy">{b}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
