import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Stethoscope,
  History,
  Gauge,
  Database,
  Info,
  RefreshCw,
  AlertTriangle,
  Plus,
  UserCheck,
} from "lucide-react";
import { LogoMark } from "./Logo";
import { Button } from "../ui";
import { useActiveCase, useMeta } from "../../context/AppState";

export const NAV = [
  { to: "/", label: "Ringkasan", icon: LayoutDashboard, title: "Clinical Overview", sub: "Pemantauan metabolik & prediksi diabetes perempuan" },
  { to: "/predict", label: "Prediksi", icon: Stethoscope, title: "Diabetes Prediction", sub: "Input 8 hasil pemeriksaan medis pasien" },
  { to: "/history", label: "Riwayat", icon: History, title: "Prediction History", sub: "Arsip hasil skrining di perangkat ini" },
  { to: "/performance", label: "Performa", icon: Gauge, title: "Model Performance", sub: "Evaluasi akurasi & kurva K optimal (1–40)" },
  { to: "/dataset", label: "Dataset", icon: Database, title: "Dataset Insights", sub: "Eksplorasi 768 pasien Pima Indians Diabetes" },
  { to: "/about", label: "Tentang", icon: Info, title: "About DiaCare AI", sub: "Metodologi KNN, proyek TA-10 & disclaimer" },
];

function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute -left-28 -top-28 h-[460px] w-[460px] rounded-full bg-teal/15 blur-3xl"
        style={{ animation: "blob 20s ease-in-out infinite" }}
      />
      <div
        className="absolute right-[-120px] top-1/4 h-[420px] w-[420px] rounded-full bg-azure/12 blur-3xl"
        style={{ animation: "blob 24s ease-in-out infinite reverse" }}
      />
      <div
        className="absolute bottom-[-150px] left-1/3 h-[360px] w-[360px] rounded-full bg-coral/10 blur-3xl"
        style={{ animation: "blob 28s ease-in-out infinite" }}
      />
    </div>
  );
}

function Sidebar() {
  const { meta } = useMeta();
  return (
    <aside className="glass-dark fixed bottom-4 left-4 top-4 z-40 hidden w-[78px] flex-col items-center rounded-[28px] py-5 lg:flex">
      <Link to="/" title="DiaCare AI" className="transition-transform hover:scale-105">
        <LogoMark size={42} />
      </Link>
      <nav className="mt-8 flex flex-1 flex-col items-center gap-2">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === "/"} className="group relative">
            {({ isActive }) => (
              <>
                <span
                  className={`relative flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-white/55 group-hover:bg-white/10 group-hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-2xl bg-gradient-to-br from-teal to-azure shadow-lift"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon size={20} className="relative" strokeWidth={2.2} />
                </span>
                <span className="pointer-events-none absolute left-[64px] top-1/2 -translate-x-1.5 -translate-y-1/2 whitespace-nowrap rounded-xl bg-navy px-3 py-1.5 text-xs font-bold text-white opacity-0 shadow-soft transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-extrabold tracking-wider text-teal-400">
          K={meta?.best_k ?? 13}
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">KNN</span>
      </div>
    </aside>
  );
}

function BottomNav() {
  return (
    <nav className="glass-dark fixed inset-x-3 bottom-3 z-40 flex justify-between rounded-[26px] p-1.5 lg:hidden">
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className="relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold"
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="nav-pill-m"
                  className="absolute inset-0 rounded-2xl bg-gradient-to-br from-teal to-azure"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Icon size={17} className={`relative ${isActive ? "text-white" : "text-white/55"}`} />
              <span className={`relative ${isActive ? "text-white" : "text-white/55"}`}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function Header() {
  const { pathname } = useLocation();
  const { meta } = useMeta();
  const { activeCase } = useActiveCase();
  const cur = NAV.find((n) => n.to === pathname) || NAV[0];

  return (
    <header className="mb-6 flex flex-col gap-3 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="lg:hidden">
            <LogoMark size={38} />
          </div>
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={cur.to}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex items-center gap-2">
                  <span className="label text-teal">DiaCare AI</span>
                  <span className="text-[11px] font-bold text-slate2">· {cur.title}</span>
                </div>
                <div className="truncate text-sm font-semibold text-navy/80">{cur.sub}</div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="glass hidden items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold text-navy sm:flex">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full ${
                  meta ? "bg-teal" : "bg-coral"
                } opacity-60`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  meta ? "bg-teal" : "bg-coral"
                }`}
              />
            </span>
            {meta ? `KNN · K=${meta.best_k} (${meta.engine})` : "Menghubungkan…"}
          </span>
          {pathname !== "/predict" && (
            <Link to="/predict">
              <Button className="!rounded-full !px-4 !py-2 !text-xs">
                <Plus size={14} strokeWidth={2.5} />
                Mulai Skrining
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Patient & Cohort Clinical Strip (terinspirasi bilah atas referensi video 00:00 & 00:08) */}
      {meta && activeCase && (
        <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal to-azure text-xs font-extrabold text-white shadow-soft">
              <UserCheck size={17} />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-navy">{activeCase.name}</span>
                <span className="rounded-full bg-navy/5 px-2 py-0.5 text-[10px] font-bold text-slate2">
                  {activeCase.mrn}
                </span>
              </div>
              <div className="text-[11px] font-medium text-slate2">
                Pasien Perempuan · Kohort Medis Pima Diabetes
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="hidden sm:block">
              <span className="text-slate2">Usia</span>{" "}
              <b className="text-navy">{activeCase.input.Age} thn</b>
            </div>
            <div className="hidden md:block">
              <span className="text-slate2">Kehamilan</span>{" "}
              <b className="text-navy">{activeCase.input.Pregnancies}×</b>
            </div>
            <div>
              <span className="text-slate2">Glukosa</span>{" "}
              <b className="text-navy">{activeCase.input.Glucose} mg/dL</b>
            </div>
            <div>
              <span className="text-slate2">BMI</span>{" "}
              <b className="text-navy">{activeCase.input.BMI} kg/m²</b>
            </div>
            <div
              className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                activeCase.prediction.label === 1
                  ? "bg-coral/15 text-coral-600"
                  : activeCase.prediction.positive_neighbors >= 5
                  ? "bg-amber-100 text-amber-600"
                  : "bg-mint text-teal-700"
              }`}
            >
              KNN: {activeCase.prediction.positive_neighbors}/{activeCase.prediction.k} Positif
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1650);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper"
      exit={{ opacity: 0, scale: 1.06, filter: "blur(16px)" }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        initial={{ scale: 0.55, opacity: 0, rotate: -10, filter: "blur(10px)" }}
        animate={{ scale: 1, opacity: 1, rotate: 0, filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 170, damping: 14 }}
      >
        <div className="relative">
          <LogoMark size={80} />
          <motion.span
            className="absolute -inset-3 rounded-[28px] border-2 border-teal/40"
            initial={{ scale: 0.8, opacity: 1 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.35, repeat: Infinity, ease: "easeOut" }}
          />
        </div>
      </motion.div>
      <motion.h1
        className="mt-6 text-3xl font-extrabold tracking-tight text-navy"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        DiaCare <span className="text-teal">AI</span>
      </motion.h1>
      <motion.p
        className="mt-1 text-sm font-semibold text-slate2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
      >
        Prediksi Diabetes Pasien Perempuan · K-Nearest Neighbors
      </motion.p>
      <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-mint">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-teal to-azure"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.99, filter: "blur(10px)" },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
  exit: { opacity: 0, y: -12, scale: 0.99, filter: "blur(8px)", transition: { duration: 0.2 } },
};

export function Page({ children }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}

export function MetaGate({ children }) {
  const { meta, error, loading, reload } = useMeta();
  if (meta) return children;
  return (
    <div className="mx-auto mt-16 max-w-md">
      <div className="glass rounded-3xl p-8 text-center">
        {loading ? (
          <>
            <motion.div
              className="mx-auto mb-4 h-10 w-10 rounded-full border-4 border-mint border-t-teal"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
            />
            <p className="font-bold text-navy">Memuat model KNN dan analitik kohort…</p>
          </>
        ) : (
          <>
            <AlertTriangle className="mx-auto mb-3 text-coral" size={34} />
            <p className="font-extrabold text-navy">Backend belum dapat dihubungi</p>
            <p className="mt-1 text-sm text-slate2">{error}</p>
            <Button onClick={reload} className="mt-5">
              <RefreshCw size={16} />
              Coba lagi
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Shell({ children }) {
  const [splash, setSplash] = useState(() => {
    try {
      return !sessionStorage.getItem("diacare.splash");
    } catch {
      return true;
    }
  });
  const done = () => {
    try {
      sessionStorage.setItem("diacare.splash", "1");
    } catch {
      /* abaikan */
    }
    setSplash(false);
  };

  return (
    <div className="min-h-screen">
      <AmbientBackdrop />
      <AnimatePresence>{splash && <Splash onDone={done} />}</AnimatePresence>
      <Sidebar />
      <motion.div
        className="mx-auto max-w-[1440px] px-4 pb-28 pt-4 sm:px-6 lg:pb-10 lg:pl-[114px] lg:pr-8"
        initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
        animate={splash ? {} : { opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.04 }}
      >
        <Header />
        {children}
      </motion.div>
      <BottomNav />
    </div>
  );
}
