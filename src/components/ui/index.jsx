import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  animate,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { X } from "lucide-react";

/* Kartu kaca dengan efek kemiringan 3D mengikuti kursor mouse */
export function TiltCard({ children, className = "", max = 2.5, dark = false, ...rest }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 150, damping: 18 });

  const move = (e) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      whileHover={reduce ? undefined : { y: -3, transition: { duration: 0.22 } }}
      className={`${dark ? "glass-dark text-white" : "glass"} rounded-[26px] ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/* Muncul bertahap saat masuk viewport */
export function Reveal({ children, delay = 0, className = "", y = 22, as = "div", ...rest }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      initial={reduce ? false : { opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-35px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </M>
  );
}

/* Angka berjalan naik */
export function CountUp({ value, decimals = 0, suffix = "", prefix = "", duration = 1.1, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setV(value);
      return;
    }
    const c = animate(0, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, value, duration, reduce]);

  const text = Number(v || 0).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

export function PageHeading({ eyebrow, title, actions, children }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div className="flex flex-col gap-1">
        {eyebrow && <span className="label text-teal">{eyebrow}</span>}
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-[30px]">{title}</h1>
        {children && <p className="max-w-3xl text-sm leading-relaxed text-slate2 sm:text-[15px]">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "", delay = 0, tilt = true, dark = false, pad = "p-5 sm:p-6" }) {
  const inner = <div className={`${pad} h-full`}>{children}</div>;
  return (
    <Reveal delay={delay} className={`h-full ${className}`} style={{ perspective: 1200 }}>
      {tilt ? (
        <TiltCard dark={dark} className="h-full">
          {inner}
        </TiltCard>
      ) : (
        <div className={`${dark ? "glass-dark text-white" : "glass"} h-full rounded-[26px]`}>{inner}</div>
      )}
    </Reveal>
  );
}

export function Button({ children, variant = "primary", className = "", ...p }) {
  const base =
    "relative inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-teal/25 disabled:opacity-55 disabled:cursor-not-allowed";
  const v = {
    primary: "bg-teal text-white shadow-lift hover:bg-teal-600",
    navy: "bg-navy text-white shadow-soft hover:bg-navy-700",
    ghost: "bg-white/80 text-navy border border-navy/10 hover:bg-white",
    coral: "bg-coral/15 text-coral-600 hover:bg-coral/25",
  }[variant];

  return (
    <motion.button
      whileHover={{ y: -1.5, scale: 1.015 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`${base} ${v} ${className}`}
      {...p}
    >
      {children}
    </motion.button>
  );
}

export function Badge({ tone = "teal", children, className = "" }) {
  const t = {
    teal: "bg-mint text-teal-700",
    coral: "bg-coral/15 text-coral-600",
    amber: "bg-amber-100 text-amber-600",
    azure: "bg-sky-100 text-azure-600",
    dark: "bg-white/15 text-white",
    gray: "bg-navy/5 text-slate2",
  }[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${t} ${className}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-mint/60 ${className}`}>
      <div
        className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent"
        style={{ animation: "scan 1.4s linear infinite" }}
      />
    </div>
  );
}

/* Panel geser kaca dari sisi kanan (seperti referensi video 00:02-00:04) */
export function SlideDrawer({ open, onClose, title, subtitle, badge, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex justify-end bg-navy/35 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.aside
            onClick={(e) => e.stopPropagation()}
            initial={{ x: "100%", opacity: 0.7 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.7 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="scroll-thin flex h-full w-full max-w-[540px] flex-col overflow-y-auto border-l border-white/80 bg-[#F7FBFC]/95 p-5 shadow-dark backdrop-blur-2xl sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-navy/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="label text-teal">Pemantauan Klinis Detail</span>
                  {badge}
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-navy sm:text-2xl">{title}</h2>
                {subtitle && <p className="mt-0.5 text-xs font-medium text-slate2">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                aria-label="Tutup panel detail"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-navy shadow-soft transition hover:rotate-90 hover:bg-mint"
              >
                <X size={17} />
              </button>
            </div>
            <div className="flex-1 space-y-5">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const pct = (v, d = 1) => `${(Number(v || 0) * 100).toFixed(d).replace(".", ",")}%`;
export const fmtNum = (v, d = 1) =>
  Number(v || 0).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
