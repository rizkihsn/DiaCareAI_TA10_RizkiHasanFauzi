// Seluruh komunikasi HTTP ke backend Flask (api/index.py) terpusat di sini.
async function request(path, options) {
  let res;
  try {
    res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server. Periksa koneksi atau jalankan backend.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* respons bukan JSON */
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Permintaan gagal (${res.status}).`);
    err.fields = data?.fields || null;
    throw err;
  }

  return data;
}

export const getMeta = () => request("/api/meta");
export const getHealth = () => request("/api/health");
export const postPredict = (payload) =>
  request("/api/predict", { method: "POST", body: JSON.stringify(payload) });
