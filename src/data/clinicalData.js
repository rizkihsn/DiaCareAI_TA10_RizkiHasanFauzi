// Referensi klinis dan pemetaan anatomi untuk 8 fitur pemeriksaan medis diabetes pada pasien perempuan.

export const FEATURE_INFO = {
  Pregnancies: {
    id: "Jumlah Kehamilan",
    short: "Kehamilan",
    desc: "Total riwayat kehamilan pasien; kehamilan multipel memengaruhi sensitivitas insulin.",
    system: "Faktor Genetik & Reproduksi",
    refLabel: "0 – 3 kali (Optimal)",
    minRef: 0,
    maxRef: 17,
    warnAt: 4,
    highAt: 7,
    clinicalNote:
      "Kehamilan berulang dapat memicu stres metabolik dan riwayat diabetes gestasional yang meningkatkan risiko diabetes tipe 2 di kemudian hari.",
  },
  Glucose: {
    id: "Glukosa Plasma",
    short: "Glukosa",
    desc: "Konsentrasi glukosa plasma 2 jam pada Tes Toleransi Glukosa Oral (TTGO).",
    system: "Sistem Endokrin & Pankreas",
    refLabel: "< 115 mg/dL (Optimal) · ≥ 140 mg/dL (Tinggi)",
    minRef: 44,
    maxRef: 199,
    warnAt: 115,
    highAt: 140,
    clinicalNote:
      "Glukosa plasma 2-jam merupakan prediktor terkuat pada kohort Pima Indians Diabetes (korelasi Pearson r = 0,47 terhadap outcome diabetes).",
  },
  BloodPressure: {
    id: "Tekanan Darah Diastolik",
    short: "Tekanan Darah",
    desc: "Tekanan darah diastolik saat jantung berelaksasi di antara detak.",
    system: "Sistem Vaskular & Metabolik",
    refLabel: "< 80 mm Hg (Optimal) · ≥ 90 mm Hg (Tinggi)",
    minRef: 24,
    maxRef: 122,
    warnAt: 80,
    highAt: 90,
    clinicalNote:
      "Tekanan darah diastolik tinggi sering menyertai sindrom metabolik dan mempercepat komplikasi mikrovaskular pada pasien diabetes.",
  },
  SkinThickness: {
    id: "Ketebalan Lipatan Kulit",
    short: "Lipatan Kulit",
    desc: "Ketebalan lipatan kulit trisep sebagai indikator lemak subkutan. Opsional.",
    system: "Profil Metabolik & Antropometri",
    refLabel: "10 – 30 mm (Normal) · > 35 mm (Tinggi)",
    minRef: 7,
    maxRef: 70,
    warnAt: 31,
    highAt: 39,
    clinicalNote:
      "Pengukuran lipatan kulit trisep mencerminkan distribusi adipositas perifer. Jika kosong atau 0, sistem mengisi median data latih (29 mm).",
  },
  Insulin: {
    id: "Insulin Serum",
    short: "Insulin",
    desc: "Kadar insulin serum 2 jam pasca beban glukosa. Boleh dikosongkan jika tidak diukur.",
    system: "Sistem Endokrin & Pankreas",
    refLabel: "16 – 140 μU/mL (Normal) · > 180 μU/mL (Tinggi)",
    minRef: 14,
    maxRef: 520,
    warnAt: 145,
    highAt: 190,
    clinicalNote:
      "Kadar insulin serum yang melonjak menandakan resistensi insulin kompensatorik oleh sel beta pankreas. Nilai kosong diisi median latih (125 μU/mL).",
  },
  BMI: {
    id: "Indeks Massa Tubuh",
    short: "BMI",
    desc: "Rasio berat badan (kg) terhadap kuadrat tinggi badan (m²).",
    system: "Profil Metabolik & Antropometri",
    refLabel: "18,5 – 24,9 kg/m² (Normal) · ≥ 30 (Obesitas)",
    minRef: 18,
    maxRef: 55,
    warnAt: 25,
    highAt: 30,
    clinicalNote:
      "Adipositas berlebih menurunkan sensitivitas reseptor insulin pada jaringan otot dan hati, menjadikannya prediktor terkuat kedua setelah Glukosa.",
  },
  DiabetesPedigreeFunction: {
    id: "Skor Silsilah Diabetes (DPF)",
    short: "Silsilah (DPF)",
    desc: "Fungsi skor kecenderungan genetik dan riwayat diabetes dalam keluarga.",
    system: "Faktor Genetik & Reproduksi",
    refLabel: "< 0,42 (Rendah) · ≥ 0,65 (Risiko Kuat)",
    minRef: 0.08,
    maxRef: 1.8,
    warnAt: 0.42,
    highAt: 0.65,
    clinicalNote:
      "Diabetes Pedigree Function merangkum beban genetik berdasarkan jumlah dan kedekatan kerabat pasien yang terdiagnosis diabetes.",
  },
  Age: {
    id: "Usia Pasien",
    short: "Usia",
    desc: "Usia pasien perempuan (kohort studi berusia minimal 21 tahun).",
    system: "Faktor Genetik & Reproduksi",
    refLabel: "21 – 34 thn (Rendah) · ≥ 45 thn (Waspada)",
    minRef: 21,
    maxRef: 81,
    warnAt: 35,
    highAt: 45,
    clinicalNote:
      "Sensitivitas insulin dan cadangan fungsi sel beta pankreas menurun seiring bertambahnya usia, terutama memasuki dekade keempat.",
  },
};

export function classifyBiomarker(feature, value) {
  const info = FEATURE_INFO[feature];
  if (value == null || Number.isNaN(Number(value))) {
    return { status: "optimal", label: "Median Latih", tone: "teal", pct: 35 };
  }
  const num = Number(value);
  const clampedPct = Math.max(4, Math.min(96, ((num - info.minRef) / (info.maxRef - info.minRef || 1)) * 100));
  if (num >= info.highAt) {
    return { status: "high", label: "Tinggi", tone: "coral", pct: clampedPct };
  }
  if (num >= info.warnAt) {
    return { status: "medium", label: "Suboptimal", tone: "amber", pct: clampedPct };
  }
  return { status: "optimal", label: "Optimal", tone: "teal", pct: clampedPct };
}

export const ANATOMY_HOTSPOTS = [
  {
    id: "pancreas",
    feature: "Glucose",
    title: "Pankreas & Regulasi Glukosa",
    subtitle: "Sekresi Insulin & Glukosa Plasma",
    x: 53,
    y: 48,
    secondaryFeature: "Insulin",
  },
  {
    id: "vascular",
    feature: "BloodPressure",
    title: "Sirkulasi Vaskular",
    subtitle: "Tekanan Darah Diastolik",
    x: 45,
    y: 34,
    secondaryFeature: "Glucose",
  },
  {
    id: "metabolic",
    feature: "BMI",
    title: "Profil Antropometri & Adipositas",
    subtitle: "Indeks Massa Tubuh & Lipatan Kulit",
    x: 64,
    y: 57,
    secondaryFeature: "SkinThickness",
  },
  {
    id: "genetic",
    feature: "DiabetesPedigreeFunction",
    title: "Riwayat Genetik & Reproduksi",
    subtitle: "Skor DPF, Kehamilan & Usia",
    x: 42,
    y: 63,
    secondaryFeature: "Pregnancies",
  },
];
