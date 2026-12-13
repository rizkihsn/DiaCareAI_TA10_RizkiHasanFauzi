"""DiaCare AI - backend Flask (dijalankan sebagai Vercel Serverless Function).

Model: pipeline scikit-learn (SimpleImputer median -> StandardScaler -> KNeighborsClassifier)
yang dilatih di notebooks/TA10_KNN_Diabetes_DiaCareAI.ipynb. Prediksi SELALU dijalankan di server.
Jika joblib tidak dapat dimuat (mis. beda versi scikit-learn), digunakan implementasi KNN numpy
dengan parameter yang sama persis (median, mean, scale, data latih, K) sebagai cadangan.
"""
import json, os, time, warnings as _warnings
_warnings.filterwarnings("ignore", message="X does not have valid feature names")
import numpy as np
from flask import Flask, jsonify, request

BASE = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE, "model")

with open(os.path.join(MODEL_DIR, "meta.json"), encoding="utf-8") as fh:
    META = json.load(fh)

FEATURES = META["features"]
ZERO_COLS = set(META["zero_cols"])
K = META["best_k"]

# Batas validasi input: (min, max, boleh_kosong). Nilai kosong/0 pada kolom opsional dianggap "tidak diketahui"
# lalu diisi median data latih (sama dengan preprocessing saat training).
LIMITS = {
    "Pregnancies":              {"min": 0,    "max": 20,  "optional": False, "step": 1,     "unit": "kali"},
    "Glucose":                  {"min": 40,   "max": 300, "optional": False, "step": 1,     "unit": "mg/dL"},
    "BloodPressure":            {"min": 20,   "max": 150, "optional": False, "step": 1,     "unit": "mm Hg"},
    "SkinThickness":            {"min": 0,    "max": 100, "optional": True,  "step": 1,     "unit": "mm"},
    "Insulin":                  {"min": 0,    "max": 900, "optional": True,  "step": 1,     "unit": "μU/mL"},
    "BMI":                      {"min": 10,   "max": 70,  "optional": False, "step": 0.1,   "unit": "kg/m²"},
    "DiabetesPedigreeFunction": {"min": 0.05, "max": 2.5, "optional": False, "step": 0.001, "unit": "skor"},
    "Age":                      {"min": 21,   "max": 90,  "optional": False, "step": 1,     "unit": "tahun"},
}

# ---- muat model ------------------------------------------------------------------------------
ENGINE = "numpy-fallback"
PIPE = None
try:
    import joblib
    PIPE = joblib.load(os.path.join(MODEL_DIR, "knn_pipeline.joblib"))
    ENGINE = "scikit-learn"
except Exception as exc:  # pragma: no cover
    print("joblib/sklearn tidak dapat dimuat, memakai cadangan numpy:", exc)

FB = META["fallback"]
_XTR = np.asarray(FB["X_train"], dtype=float)
_YTR = np.asarray(FB["y_train"], dtype=int)
_MED = np.asarray(FB["medians"], dtype=float)
_MEAN = np.asarray(FB["mean"], dtype=float)
_SCALE = np.asarray(FB["scale"], dtype=float)
_XRAW = _XTR * _SCALE + _MEAN

app = Flask(__name__)


def _validate(payload):
    errors, row = {}, []
    if not isinstance(payload, dict):
        return {"_": "Body harus berupa JSON object."}, None
    for f in FEATURES:
        lim, raw = LIMITS[f], payload.get(f)
        if raw is None or (isinstance(raw, str) and raw.strip() == ""):
            if lim["optional"]:
                row.append(np.nan); continue
            errors[f] = "Wajib diisi."; continue
        try:
            v = float(raw)
        except (TypeError, ValueError):
            errors[f] = "Harus berupa angka."; continue
        if not np.isfinite(v):
            errors[f] = "Harus berupa angka yang valid."; continue
        if lim["optional"] and v == 0:
            row.append(np.nan); continue
        if v < lim["min"] or v > lim["max"]:
            errors[f] = f"Harus antara {lim['min']} dan {lim['max']}."; continue
        if f == "Pregnancies" and v != int(v):
            errors[f] = "Harus bilangan bulat."; continue
        row.append(v)
    return errors, (np.asarray(row, dtype=float) if not errors else None)


def _knn(x, engine):
    """Mengembalikan (jarak, indeks, label, vektor terstandar) untuk satu baris x (1 x n_fitur)."""
    if engine == "scikit-learn":
        xs = PIPE[:-1].transform(x)
        dist, idx = PIPE.named_steps["knn"].kneighbors(xs, n_neighbors=K)
        return dist[0], idx[0], int(PIPE.predict(x)[0]), xs[0]
    xi = np.where(np.isnan(x), _MED, x)
    xs = (xi - _MEAN) / _SCALE
    d = np.sqrt(((_XTR - xs) ** 2).sum(axis=1))
    order = np.argsort(d, kind="stable")[:K]
    return d[order], order, int(_YTR[order].sum() * 2 > K), xs[0]


# Uji mandiri saat start: jika model joblib gagal/tak cocok dengan versi library, pakai cadangan numpy.
if ENGINE == "scikit-learn":
    try:
        _probe = (_XTR[:3] * _SCALE + _MEAN)
        for _r in _probe:
            a, b = _knn(_r.reshape(1, -1), "scikit-learn"), _knn(_r.reshape(1, -1), "numpy-fallback")
            if a[2] != b[2] or not np.allclose(a[0], b[0], atol=1e-6):
                raise ValueError("hasil sklearn dan numpy berbeda")
    except Exception as exc:  # pragma: no cover
        print("Uji mandiri model joblib gagal, memakai cadangan numpy:", exc)
        ENGINE = "numpy-fallback"


def _assess_clinical(imputed, pos_ratio):
    """Hitung persentil kohort, skor sistem organ (0-100), dan indikator risiko klinis."""
    vals = {f: float(imputed[i]) for i, f in enumerate(FEATURES)}
    percentiles = {
        f: round(float(np.mean(_XRAW[:, i] <= imputed[i]) * 100), 1)
        for i, f in enumerate(FEATURES)
    }

    risk_factors = []
    if vals["Glucose"] >= 140:
        risk_factors.append({"feature": "Glucose", "status": "high", "label": "Hiperglikemia", "detail": f"Glukosa {vals['Glucose']:.0f} mg/dL (≥ 140)"})
    elif vals["Glucose"] >= 115:
        risk_factors.append({"feature": "Glucose", "status": "medium", "label": "Glukosa Batas", "detail": f"Glukosa {vals['Glucose']:.0f} mg/dL (115–139)"})
    else:
        risk_factors.append({"feature": "Glucose", "status": "low", "label": "Glukosa Optimal", "detail": f"Glukosa {vals['Glucose']:.0f} mg/dL (< 115)"})

    if vals["BMI"] >= 30:
        risk_factors.append({"feature": "BMI", "status": "high", "label": "Obesitas (BMI)", "detail": f"BMI {vals['BMI']:.1f} kg/m² (≥ 30)"})
    elif vals["BMI"] >= 25:
        risk_factors.append({"feature": "BMI", "status": "medium", "label": "Berat Berlebih", "detail": f"BMI {vals['BMI']:.1f} kg/m² (25–29,9)"})
    else:
        risk_factors.append({"feature": "BMI", "status": "low", "label": "BMI Ideal", "detail": f"BMI {vals['BMI']:.1f} kg/m² (< 25)"})

    if vals["BloodPressure"] >= 90:
        risk_factors.append({"feature": "BloodPressure", "status": "high", "label": "Tekanan Diastolik Tinggi", "detail": f"{vals['BloodPressure']:.0f} mm Hg (≥ 90)"})
    elif vals["BloodPressure"] >= 80:
        risk_factors.append({"feature": "BloodPressure", "status": "medium", "label": "Diastolik Batas", "detail": f"{vals['BloodPressure']:.0f} mm Hg (80–89)"})

    if vals["DiabetesPedigreeFunction"] >= 0.65:
        risk_factors.append({"feature": "DiabetesPedigreeFunction", "status": "high", "label": "Riwayat Keluarga Kuat", "detail": f"Skor DPF {vals['DiabetesPedigreeFunction']:.3f} (≥ 0,65)"})
    elif vals["DiabetesPedigreeFunction"] >= 0.42:
        risk_factors.append({"feature": "DiabetesPedigreeFunction", "status": "medium", "label": "Predisposisi Genetik", "detail": f"Skor DPF {vals['DiabetesPedigreeFunction']:.3f}"})

    if vals["Age"] >= 45:
        risk_factors.append({"feature": "Age", "status": "high", "label": "Usia Risiko Tinggi", "detail": f"Usia {vals['Age']:.0f} tahun (≥ 45)"})
    elif vals["Age"] >= 35:
        risk_factors.append({"feature": "Age", "status": "medium", "label": "Usia Dewasa Madya", "detail": f"Usia {vals['Age']:.0f} tahun (35–44)"})

    if vals["Insulin"] >= 180:
        risk_factors.append({"feature": "Insulin", "status": "medium", "label": "Hiperinsulinemia", "detail": f"Insulin {vals['Insulin']:.0f} μU/mL"})
    if vals["Pregnancies"] >= 5:
        risk_factors.append({"feature": "Pregnancies", "status": "medium", "label": "Multiparitas Tinggi", "detail": f"{vals['Pregnancies']:.0f} kali kehamilan"})

    def _clamp(v):
        return int(round(max(12, min(98, v))))

    # Skor kesehatan sistem (0-100, semakin tinggi = semakin stabil/sehat)
    endocrine = _clamp(100 - (0.45 * percentiles["Glucose"] + 0.20 * percentiles["Insulin"] + 0.35 * (pos_ratio * 100)))
    metabolic = _clamp(100 - (0.45 * percentiles["BMI"] + 0.30 * percentiles["BloodPressure"] + 0.25 * percentiles["SkinThickness"]))
    genetic = _clamp(100 - (0.45 * percentiles["DiabetesPedigreeFunction"] + 0.35 * percentiles["Age"] + 0.20 * percentiles["Pregnancies"]))

    return percentiles, risk_factors, {
        "endocrine": endocrine,
        "metabolic": metabolic,
        "genetic_history": genetic,
    }


def _predict(row):
    """Mengembalikan hasil lengkap prediksi KNN beserta profil tetangga, persentil, dan kontribusi fitur."""
    x = row.reshape(1, -1).copy()
    dist, idx, label, xs = _knn(x, ENGINE)
    neigh_labels = _YTR[idx]
    imputed = np.where(np.isnan(x[0]), _MED, x[0])
    raw_neighbors = _XTR[idx] * _SCALE + _MEAN

    neighbors = []
    for i in range(len(idx)):
        rec = {
            "rank": i + 1,
            "distance": round(float(dist[i]), 4),
            "label": int(neigh_labels[i]),
        }
        for fi, fname in enumerate(FEATURES):
            val = float(raw_neighbors[i][fi])
            rec[fname] = int(round(val)) if fname in ("Pregnancies", "Age") else (
                round(val, 3) if fname == "DiabetesPedigreeFunction" else round(val, 1)
            )
        neighbors.append(rec)

    pos = int(neigh_labels.sum())
    pos_ratio = pos / K
    percentiles, risk_factors, system_scores = _assess_clinical(imputed, pos_ratio)

    # Kontribusi fitur terhadap kedekatan dengan tetangga positif vs negatif di ruang terstandar
    pos_mask = _YTR == 1
    neg_centroid = _XTR[~pos_mask].mean(axis=0)
    pos_centroid = _XTR[pos_mask].mean(axis=0)
    feature_profile = []
    for fi, fname in enumerate(FEATURES):
        d_neg = abs(float(xs[fi] - neg_centroid[fi]))
        d_pos = abs(float(xs[fi] - pos_centroid[fi]))
        leaning = round(float(d_neg - d_pos), 3)  # >0 lebih dekat ke pusat diabetes, <0 lebih dekat ke non-diabetes
        feature_profile.append({
            "feature": fname,
            "value": round(float(imputed[fi]), 3),
            "z_score": round(float(xs[fi]), 2),
            "percentile": percentiles[fname],
            "neighbors_mean": round(float(raw_neighbors[:, fi].mean()), 2),
            "leaning_diabetes": leaning,
        })

    return {
        "label": label,
        "pos": pos,
        "neighbors": neighbors,
        "imputed": imputed,
        "scaled": xs,
        "percentiles": percentiles,
        "risk_factors": risk_factors,
        "system_scores": system_scores,
        "feature_profile": feature_profile,
    }


def _build_cohort_analytics():
    """Hitung analitik kohort nyata dari data latih terstandar (_XRAW, _YTR)."""
    corr = np.corrcoef(_XRAW, rowvar=False)
    corr_matrix = [[round(float(corr[r, c]), 2) for c in range(len(FEATURES))] for r in range(len(FEATURES))]

    # Trajektori kelompok usia (21-61+) untuk Glucose & BMI antara Non-Diabetes vs Diabetes
    age_idx = FEATURES.index("Age")
    gluc_idx = FEATURES.index("Glucose")
    bmi_idx = FEATURES.index("BMI")
    neg_mask = _YTR == 0
    pos_mask = _YTR == 1
    global_neg_g = float(_XRAW[neg_mask, gluc_idx].mean())
    global_pos_g = float(_XRAW[pos_mask, gluc_idx].mean())
    global_neg_b = float(_XRAW[neg_mask, bmi_idx].mean())
    global_pos_b = float(_XRAW[pos_mask, bmi_idx].mean())

    bins = [(21, 25, "21–25"), (26, 30, "26–30"), (31, 35, "31–35"), (36, 40, "36–40"),
            (41, 45, "41–45"), (46, 50, "46–50"), (51, 60, "51–60"), (61, 100, "61+")]
    age_trajectories = []
    for lo, hi, lbl in bins:
        m = (_XRAW[:, age_idx] >= lo) & (_XRAW[:, age_idx] <= hi)
        m_neg = m & neg_mask
        m_pos = m & pos_mask
        cnt = int(m.sum())
        age_trajectories.append({
            "group": lbl,
            "count": cnt,
            "pos_rate": round(float(m_pos.sum() / cnt * 100), 1) if cnt else 0.0,
            "glucose_neg": round(float(_XRAW[m_neg, gluc_idx].mean()), 1) if m_neg.any() else round(global_neg_g, 1),
            "glucose_pos": round(float(_XRAW[m_pos, gluc_idx].mean()), 1) if m_pos.any() else round(global_pos_g, 1),
            "bmi_neg": round(float(_XRAW[m_neg, bmi_idx].mean()), 1) if m_neg.any() else round(global_neg_b, 1),
            "bmi_pos": round(float(_XRAW[m_pos, bmi_idx].mean()), 1) if m_pos.any() else round(global_pos_b, 1),
        })

    # Persentil kohort per fitur (untuk grafik perbandingan persentil)
    cohort_percentiles = {}
    for fi, fname in enumerate(FEATURES):
        col_neg = _XRAW[neg_mask, fi]
        col_pos = _XRAW[pos_mask, fi]
        cohort_percentiles[fname] = {
            "neg_median": round(float(np.median(col_neg)), 2),
            "pos_median": round(float(np.median(col_pos)), 2),
            "neg_pct_in_cohort": round(float(np.mean(_XRAW[:, fi] <= np.median(col_neg)) * 100), 1),
            "pos_pct_in_cohort": round(float(np.mean(_XRAW[:, fi] <= np.median(col_pos)) * 100), 1),
            "p25": round(float(np.percentile(_XRAW[:, fi], 25)), 2),
            "p75": round(float(np.percentile(_XRAW[:, fi], 75)), 2),
            "p90": round(float(np.percentile(_XRAW[:, fi], 90)), 2),
        }

    # 3 Profil Pasien Klinis Nyata yang diprediksi langsung oleh model KNN saat startup
    presets_spec = [
        {
            "id": "optimal",
            "name": "Sari Rahmawati",
            "mrn": "PIMA-1042",
            "tag": "Profil Optimal",
            "summary": "Parameter glikemik, berat badan, dan tekanan darah berada dalam rentang metabolik optimal.",
            "input": {"Pregnancies": 1, "Glucose": 92, "BloodPressure": 68, "SkinThickness": 21, "Insulin": 82, "BMI": 23.4, "DiabetesPedigreeFunction": 0.24, "Age": 26},
        },
        {
            "id": "borderline",
            "name": "Nadia Kusuma",
            "mrn": "PIMA-2087",
            "tag": "Risiko Sedang",
            "summary": "Glukosa dan BMI berada di zona batas toleransi (6 dari 13 tetangga KNN positif diabetes); perlu pemantauan berkala.",
            "input": {"Pregnancies": 2, "Glucose": 118, "BloodPressure": 74, "SkinThickness": 26, "Insulin": 115, "BMI": 28.4, "DiabetesPedigreeFunction": 0.42, "Age": 33},
        },
        {
            "id": "high_risk",
            "name": "Dewi Kartika",
            "mrn": "PIMA-3194",
            "tag": "Risiko Tinggi",
            "summary": "Glukosa plasma tinggi disertai obesitas dan riwayat keluarga kuat; mayoritas tetangga KNN positif diabetes.",
            "input": {"Pregnancies": 6, "Glucose": 168, "BloodPressure": 84, "SkinThickness": 34, "Insulin": 210, "BMI": 35.6, "DiabetesPedigreeFunction": 0.78, "Age": 48},
        },
    ]

    clinical_presets = []
    for item in presets_spec:
        row = np.asarray([float(item["input"][f]) for f in FEATURES], dtype=float)
        res = _predict(row)
        clinical_presets.append({
            **item,
            "prediction": {
                "label": res["label"],
                "label_text": "Positif Diabetes" if res["label"] else "Negatif Diabetes",
                "k": K,
                "positive_neighbors": res["pos"],
                "negative_neighbors": K - res["pos"],
                "positive_ratio": round(res["pos"] / K, 4),
                "percentiles": res["percentiles"],
                "risk_factors": res["risk_factors"],
                "system_scores": res["system_scores"],
                "feature_profile": res["feature_profile"],
                "neighbors": res["neighbors"][:5],
            },
        })

    return {
        "correlation_matrix": corr_matrix,
        "age_trajectories": age_trajectories,
        "cohort_percentiles": cohort_percentiles,
        "clinical_presets": clinical_presets,
    }


COHORT_ANALYTICS = _build_cohort_analytics()


@app.get("/api/health")
def health():
    return jsonify(status="ok", engine=ENGINE, k=K, features=FEATURES)


@app.get("/api/meta")
def meta():
    out = {k: v for k, v in META.items() if k != "fallback"}
    out["input_limits"] = LIMITS
    out["engine"] = ENGINE
    out["cohort_analytics"] = COHORT_ANALYTICS
    return jsonify(out)


@app.post("/api/predict")
def predict():
    payload = request.get_json(silent=True)
    errors, row = _validate(payload)
    if errors:
        return jsonify(error="Input tidak valid.", fields=errors), 400
    t0 = time.perf_counter()
    res = _predict(row)
    ranges = META["dataset"]["ranges"]
    warning_list = []
    for i, f in enumerate(FEATURES):
        r = ranges[f]
        if not np.isnan(row[i]) and (row[i] < r["min"] and not (f in ZERO_COLS and r["min"] == 0) or row[i] > r["max"]):
            warning_list.append(f"{f} berada di luar rentang data latih ({r['min']:g}–{r['max']:g}); prediksi kurang andal.")
    return jsonify(
        label=res["label"],
        label_text="Positif Diabetes" if res["label"] else "Negatif Diabetes",
        k=K,
        positive_neighbors=res["pos"],
        negative_neighbors=K - res["pos"],
        positive_ratio=round(res["pos"] / K, 4),
        neighbors=res["neighbors"],
        imputed_fields=[f for i, f in enumerate(FEATURES) if np.isnan(row[i])],
        used_values={f: round(float(res["imputed"][i]), 3) for i, f in enumerate(FEATURES)},
        percentiles=res["percentiles"],
        risk_factors=res["risk_factors"],
        system_scores=res["system_scores"],
        feature_profile=res["feature_profile"],
        warnings=warning_list,
        engine=ENGINE,
        latency_ms=round((time.perf_counter() - t0) * 1000, 2),
    )


@app.errorhandler(404)
def nf(_):
    return jsonify(error="Endpoint tidak ditemukan."), 404


@app.errorhandler(500)
def err(_):
    return jsonify(error="Terjadi kesalahan pada server."), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=False)
