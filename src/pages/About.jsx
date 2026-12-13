import { motion } from "framer-motion";
import { BookOpen, ShieldAlert } from "lucide-react";
import { Card, PageHeading } from "../components/ui";
import FemaleAnatomy from "../components/medical/FemaleAnatomy";
import { useMeta } from "../context/AppState";

const stack = [
  ["React 19", "Antarmuka SPA"],
  ["Tailwind CSS", "Sistem Desain"],
  ["Framer Motion", "Animasi Transisi"],
  ["Flask API", "Backend Python"],
  ["scikit-learn", "Pipeline KNN"],
  ["NumPy", "Komputasi Vektor"],
  ["Joblib", "Serialisasi Model"],
  ["Vercel", "Serverless Deploy"],
];

export default function About() {
  const { meta } = useMeta();
  const flow = [
    "Input 8 fitur medis",
    "Imputasi & Z-Score",
    "Jarak Euclidean",
    `${meta.best_k} tetangga terdekat`,
    "Voting mayoritas",
    "Skor & hasil risiko",
  ];

  return (
    <>
      <PageHeading eyebrow="About DiaCare AI" title="Tentang DiaCare AI">
        Prediksi Diabetes pada Pasien Perempuan Berdasarkan Hasil Pemeriksaan Medis Menggunakan
        K-Nearest Neighbors (KNN).
      </PageHeading>

      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        <Card className="col-span-12 lg:col-span-7" pad="p-6 sm:p-8">
          <h3 className="text-lg font-extrabold text-navy">Latar Belakang &amp; Tujuan</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-navy/85">
            DiaCare AI adalah aplikasi web analitik medis untuk memprediksi risiko diabetes pada
            pasien perempuan berdasarkan 8 hasil pemeriksaan klinis menggunakan algoritma{" "}
            <b>K-Nearest Neighbors (KNN)</b>. Proyek ini disusun sebagai Tugas Akhir 10 (TA-10)
            mata kuliah Pembelajaran Mesin (Modul 10).
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-navy/85">
            Sistem membandingkan profil pemeriksaan pasien baru terhadap 614 rekam medis pasien
            perempuan pada kohort Pima Indians Diabetes, menemukan {meta.best_k} kasus historis
            paling mirip, lalu menyimpulkan risiko beserta penjelasan faktor biomarkernya.
          </p>
        </Card>

        <Card className="relative col-span-12 overflow-hidden lg:col-span-5" delay={0.1} pad="p-0">
          <div className="absolute inset-0 bg-gradient-to-br from-mint/70 via-transparent to-azure/10" />
          <FemaleAnatomy className="relative mx-auto h-[330px] w-full p-4" riskLevel="medium" showHotspots={false} />
        </Card>

        <Card className="col-span-12" delay={0.05}>
          <h3 className="mb-5 text-lg font-extrabold text-navy">Alur Inferensi Algoritma KNN</h3>
          <div className="relative grid gap-3 md:grid-cols-6">
            {flow.map((t, i) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, y: 18, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, type: "spring", stiffness: 200, damping: 18 }}
                whileHover={{ y: -4 }}
                className="relative rounded-2xl border border-navy/6 bg-white/85 p-4 text-center shadow-soft"
              >
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-teal to-azure text-sm font-extrabold text-white">
                  {i + 1}
                </div>
                <div className="text-[13px] font-extrabold leading-snug text-navy">{t}</div>
              </motion.div>
            ))}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-slate2">
            KNN bekerja berdasarkan kedekatan metrik jarak di ruang fitur berdimensi-8. Karena
            sensitif terhadap perbedaan satuan (misalnya Insulin hingga ratusan μU/mL vs DPF di
            kisaran 0,1–2,4), setiap fitur distandarkan dengan StandardScaler sebelum jarak
            Euclidean dihitung.
          </p>
        </Card>

        <Card className="col-span-12 md:col-span-7" delay={0.05}>
          <h3 className="mb-4 text-lg font-extrabold text-navy">Arsitektur &amp; Teknologi</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stack.map(([a, b], i) => (
              <motion.div
                key={a}
                initial={{ opacity: 0, scale: 0.88 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-navy/5 bg-mint/65 p-3.5"
              >
                <div className="text-sm font-extrabold text-navy">{a}</div>
                <div className="text-[11px] font-semibold text-slate2">{b}</div>
              </motion.div>
            ))}
          </div>
        </Card>

        <Card className="col-span-12 md:col-span-5" delay={0.1}>
          <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-navy">
            <BookOpen size={18} className="text-teal" /> Identitas Proyek Akademik
          </h3>
          <dl className="space-y-2 text-sm">
            {[
              ["Mata Kuliah", "Pembelajaran Mesin"],
              ["Tugas", "TA-10 (Modul 10: KNN)"],
              ["Dataset", "Pima Indians Diabetes (768 Pasien Perempuan)"],
              ["Penyusun", "Rizki Hasan Fauzi · 301240071"],
              ["Kelas", "5B Teknik Informatika, UNIBBA"],
            ].map(([a, b]) => (
              <div
                key={a}
                className="flex justify-between gap-3 border-b border-navy/5 pb-2"
              >
                <dt className="font-semibold text-slate2">{a}</dt>
                <dd className="text-right font-bold text-navy">{b}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="col-span-12" delay={0.05} tilt={false}>
          <div className="flex gap-4 rounded-2xl bg-coral/12 p-5">
            <ShieldAlert className="mt-0.5 shrink-0 text-coral" size={26} />
            <div>
              <div className="font-extrabold text-navy">Disclaimer Medis</div>
              <p className="mt-1 text-sm leading-relaxed text-navy/85">
                Hasil prediksi DiaCare AI merupakan alat bantu pembelajaran dan demonstrasi
                algoritma machine learning, bukan diagnosis medis resmi. Dengan akurasi uji{" "}
                {(meta.metrics.accuracy * 100).toFixed(1).replace(".", ",")}%, konsultasikan
                selalu hasil pemeriksaan laboratorium Anda dengan dokter atau tenaga medis
                profesional.
              </p>
            </div>
          </div>
        </Card>

        <Card className="col-span-12" tilt={false}>
          <h3 className="mb-2 text-sm font-extrabold text-navy">Referensi Dataset</h3>
          <p className="text-xs leading-relaxed text-slate2">
            Smith, J. W., Everhart, J. E., Dickson, W. C., Knowler, W. C., &amp; Johannes, R. S.
            (1988). Using the ADAP learning algorithm to forecast the onset of diabetes mellitus.{" "}
            <i>Proceedings of the Annual Symposium on Computer Application in Medical Care</i>,
            261–265.
          </p>
        </Card>
      </div>
    </>
  );
}
