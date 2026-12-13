import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMeta } from "../services/api";

/* ---------- Meta model & analitik kohort dari backend ---------- */
const MetaCtx = createContext(null);
export const useMeta = () => useContext(MetaCtx);

export function MetaProvider({ children }) {
  const [state, setState] = useState({ meta: null, error: null, loading: true });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    getMeta()
      .then((meta) => setState({ meta, error: null, loading: false }))
      .catch((e) => setState({ meta: null, error: e.message, loading: false }));
  }, []);

  useEffect(load, [load]);

  return <MetaCtx.Provider value={{ ...state, reload: load }}>{children}</MetaCtx.Provider>;
}

/* ---------- Riwayat prediksi tersimpan di browser pengguna ---------- */
const KEY = "diacare.history.v1";
const HistCtx = createContext(null);
export const useHistory = () => useContext(HistCtx);

const readHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { counter: 0, items: [] };
  } catch {
    return { counter: 0, items: [] };
  }
};

export function HistoryProvider({ children }) {
  const [data, setData] = useState(readHistory);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* abaikan kuota penyimpanan */
    }
  }, [data]);

  const add = useCallback((input, result) => {
    let created;
    setData((d) => {
      const n = d.counter + 1;
      created = {
        id: `DC-${String(n).padStart(4, "0")}`,
        ts: Date.now(),
        input,
        label: result.label,
        label_text: result.label_text,
        k: result.k,
        positive_neighbors: result.positive_neighbors,
        negative_neighbors: result.negative_neighbors,
        positive_ratio: result.positive_ratio,
        imputed_fields: result.imputed_fields,
        used_values: result.used_values,
        percentiles: result.percentiles,
        risk_factors: result.risk_factors,
        system_scores: result.system_scores,
      };
      return { counter: n, items: [created, ...d.items] };
    });
    return created;
  }, []);

  const remove = useCallback(
    (id) => setData((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) })),
    []
  );

  const clear = useCallback(() => setData((d) => ({ ...d, items: [] })), []);

  const value = useMemo(
    () => ({ items: data.items, add, remove, clear }),
    [data.items, add, remove, clear]
  );

  return <HistCtx.Provider value={value}>{children}</HistCtx.Provider>;
}

/* ---------- Kasus pasien aktif untuk tampilan terpadu di Header & Dashboard ---------- */
const ActiveCaseCtx = createContext(null);
export const useActiveCase = () => useContext(ActiveCaseCtx);

export function ActiveCaseProvider({ children }) {
  const { meta } = useMeta();
  const { items } = useHistory();
  const [selectedId, setSelectedId] = useState("borderline");
  const [drawerFeature, setDrawerFeature] = useState(null);
  const [draftInput, setDraftInput] = useState(null);

  const presets = meta?.cohort_analytics?.clinical_presets || [];

  const activeCase = useMemo(() => {
    if (selectedId === "latest" && items.length > 0) {
      const latest = items[0];
      return {
        id: "latest",
        name: `Pasien ${latest.id}`,
        mrn: latest.id,
        tag: latest.label ? "Hasil Prediksi · Positif" : "Hasil Prediksi · Negatif",
        summary: `Hasil prediksi KNN langsung: ${latest.positive_neighbors} dari ${latest.k} tetangga terdekat berlabel Positif Diabetes.`,
        input: latest.used_values || latest.input,
        prediction: {
          label: latest.label,
          label_text: latest.label_text,
          k: latest.k,
          positive_neighbors: latest.positive_neighbors,
          negative_neighbors: latest.negative_neighbors ?? latest.k - latest.positive_neighbors,
          positive_ratio: latest.positive_ratio ?? latest.positive_neighbors / latest.k,
          percentiles: latest.percentiles,
          risk_factors: latest.risk_factors || [],
          system_scores: latest.system_scores || { endocrine: 55, metabolic: 60, genetic_history: 55 },
        },
      };
    }
    return presets.find((p) => p.id === selectedId) || presets[1] || presets[0] || null;
  }, [presets, selectedId, items]);

  const value = useMemo(
    () => ({
      activeCase,
      presets,
      selectedId,
      setSelectedId,
      drawerFeature,
      setDrawerFeature,
      draftInput,
      setDraftInput,
    }),
    [activeCase, presets, selectedId, drawerFeature, draftInput]
  );

  return <ActiveCaseCtx.Provider value={value}>{children}</ActiveCaseCtx.Provider>;
}
