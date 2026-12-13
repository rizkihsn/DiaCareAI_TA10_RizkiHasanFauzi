import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Inbox, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { Badge, Button, Card, PageHeading, SlideDrawer } from "../components/ui";
import { GaugeBar } from "../components/charts/RiskGauge";
import { BiomarkerRangeTile } from "../components/charts/BiomarkerSpectrum";
import { useActiveCase, useHistory, useMeta } from "../context/AppState";
import { FEATURE_INFO } from "../constants/clinicalData";

const when = (ts) =>
  new Date(ts).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function HistoryPage() {
  const navigate = useNavigate();
  const { items, remove, clear } = useHistory();
  const { meta } = useMeta();
  const { setDraftInput, setSelectedId } = useActiveCase();

  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [sel, setSel] = useState(null);
  const [confirm, setConfirm] = useState(false);

  const shown = useMemo(
    () =>
      items.filter((i) => {
        if (filter === "pos" && i.label !== 1) return false;
        if (filter === "neg" && i.label !== 0) return false;
        const s = q.trim().toLowerCase();
        return (
          !s ||
          i.id.toLowerCase().includes(s) ||
          i.label_text.toLowerCase().includes(s) ||
          Object.values(i.input).some((v) => String(v).includes(s))
        );
      }),
    [items, q, filter]
  );

  const exportCsv = () => {
    const head = ["ID", "Waktu", ...meta.features, "Hasil", "Tetangga positif", "K"];
    const rows = items.map((i) => [
      i.id,
      new Date(i.ts).toISOString(),
      ...meta.features.map((f) => i.input[f] ?? ""),
      i.label_text,
      i.positive_neighbors,
      i.k,
    ]);
    const blob = new Blob([[head, ...rows].map((r) => r.join(",")).join("\n")], {
      type: "text/csv",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "riwayat-prediksi-diacare.csv";
    a.click();
  };

  const loadIntoPredict = (item) => {
    setDraftInput(item.used_values || item.input);
    setSel(null);
    navigate("/predict");
  };

  return (
    <>
      <PageHeading eyebrow="Prediction History" title="Riwayat Skrining Pasien">
        Seluruh riwayat prediksi tersimpan secara lokal di browser Anda (localStorage) sehingga
        privasi hasil tetap terjaga di perangkat ini.
      </PageHeading>

      <Card tilt={false} pad="p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex flex-1 items-center gap-2 rounded-2xl border border-navy/10 bg-white/85 px-4 transition focus-within:border-teal focus-within:ring-4 focus-within:ring-teal/15">
            <Search size={16} className="text-slate2" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari ID pasien, hasil, atau nilai parameter…"
              className="w-full bg-transparent py-3 text-sm font-semibold text-navy outline-none placeholder:font-medium"
            />
          </div>

          <div className="relative flex rounded-2xl bg-mint/70 p-1">
            {[
              ["all", "Semua"],
              ["pos", "Positif"],
              ["neg", "Negatif"],
            ].map(([k, l]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`relative rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  filter === k ? "text-white" : "text-navy"
                }`}
              >
                {filter === k && (
                  <motion.span
                    layoutId="hist-filter"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal to-azure"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={exportCsv} disabled={!items.length} className="!px-4 !py-2.5">
              <Download size={15} /> CSV
            </Button>
            <Button
              variant="coral"
              onClick={() => (confirm ? (clear(), setConfirm(false)) : setConfirm(true))}
              onBlur={() => setConfirm(false)}
              disabled={!items.length}
              className="!px-4 !py-2.5"
            >
              <Trash2 size={15} /> {confirm ? "Yakin hapus semua?" : "Hapus semua"}
            </Button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Inbox size={42} className="text-teal" />
            <p className="mt-3 font-extrabold text-navy">Belum ada riwayat skrining</p>
            <p className="mt-1 text-sm text-slate2">
              Setiap prediksi pasien perempuan yang Anda jalankan akan tampil di sini.
            </p>
            <Link to="/predict" className="mt-4">
              <Button>Buat Prediksi Pertama</Button>
            </Link>
          </div>
        ) : shown.length === 0 ? (
          <p className="py-12 text-center text-sm font-semibold text-slate2">
            Tidak ada data yang cocok dengan filter pencarian.
          </p>
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-slate2">
                  <th className="px-3 py-2">ID</th>
                  <th className="px-3 py-2">Waktu</th>
                  {meta.features.map((f) => (
                    <th key={f} className="px-2 py-2" title={FEATURE_INFO[f].id}>
                      {
                        {
                          Pregnancies: "Preg",
                          Glucose: "Gluc",
                          BloodPressure: "BP",
                          SkinThickness: "Skin",
                          Insulin: "Ins",
                          BMI: "BMI",
                          DiabetesPedigreeFunction: "DPF",
                          Age: "Usia",
                        }[f]
                      }
                    </th>
                  ))}
                  <th className="px-3 py-2">Hasil KNN</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {shown.map((i, n) => (
                    <motion.tr
                      key={i.id}
                      layout
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ delay: Math.min(n * 0.03, 0.25) }}
                      onClick={() => setSel(i)}
                      className="cursor-pointer border-t border-navy/5 font-semibold text-navy transition-colors hover:bg-mint/50"
                    >
                      <td className="px-3 py-3 font-extrabold">{i.id}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-slate2">
                        {when(i.ts)}
                      </td>
                      {meta.features.map((f) => (
                        <td key={f} className="px-2 py-3 tabular-nums">
                          {i.input[f] ?? "–"}
                        </td>
                      ))}
                      <td className="px-3 py-3">
                        <Badge tone={i.label ? "coral" : "teal"}>
                          {i.label ? "Positif" : "Negatif"} · {i.positive_neighbors}/{i.k}
                        </Badge>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}

        {items.length > 0 && (
          <p className="mt-4 text-xs font-medium text-slate2">
            Menampilkan {shown.length} dari {items.length} riwayat. Klik baris untuk membuka panel
            detail pasien.
          </p>
        )}
      </Card>

      {/* Slide-Over Detail Riwayat Pasien (video 00:02-00:04) */}
      <SlideDrawer
        open={Boolean(sel)}
        onClose={() => setSel(null)}
        title={sel ? `${sel.id} · ${sel.label_text}` : ""}
        subtitle={sel ? when(sel.ts) : ""}
        badge={
          sel && (
            <Badge tone={sel.label ? "coral" : "teal"}>
              {sel.positive_neighbors}/{sel.k} Positif
            </Badge>
          )
        }
      >
        {sel && (
          <>
            <div className="glass rounded-3xl p-5">
              <div className="label mb-1">Proporsi Tetangga Berlabel Diabetes</div>
              <GaugeBar ratio={sel.positive_ratio ?? sel.positive_neighbors / sel.k} />
              <p className="mt-3 text-xs leading-relaxed text-slate2">
                Dari {sel.k} pasien terdekat di ruang fitur terstandar, {sel.positive_neighbors}{" "}
                pasien berlabel Diabetes.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {["Glucose", "BMI", "BloodPressure", "Age"].map((f) => (
                <BiomarkerRangeTile
                  key={f}
                  compact
                  feature={f}
                  value={(sel.used_values || sel.input)[f]}
                  unit={meta.input_limits[f].unit}
                />
              ))}
            </div>

            <div className="glass rounded-3xl p-4">
              <div className="label mb-2">Seluruh 8 Parameter Input</div>
              <dl className="divide-y divide-navy/5">
                {meta.features.map((f) => (
                  <div key={f} className="flex justify-between py-2 text-xs">
                    <dt className="font-semibold text-slate2">{FEATURE_INFO[f].id}</dt>
                    <dd className="font-extrabold text-navy tabular-nums">
                      {sel.input[f] ?? <span className="font-medium text-slate2">median latih</span>}{" "}
                      <span className="font-semibold text-slate2">
                        {sel.input[f] != null ? meta.input_limits[f].unit : ""}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button className="flex-1" onClick={() => loadIntoPredict(sel)}>
                <SlidersHorizontal size={15} /> Muat ke Prediksi
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedId("latest");
                  setSel(null);
                  navigate("/");
                }}
              >
                Lihat di Ringkasan
              </Button>
              <Button
                variant="coral"
                onClick={() => {
                  remove(sel.id);
                  setSel(null);
                }}
              >
                <Trash2 size={15} />
              </Button>
            </div>
          </>
        )}
      </SlideDrawer>
    </>
  );
}
