const { put, list, del } = require("@vercel/blob");

const PUT_OPTS = {
  access: "public",
  addRandomSuffix: false,
  allowOverwrite: true
};

async function readByPrefix(prefix) {
  const result = await list({ prefix: prefix, limit: 20 });
  const blob = (result.blobs || []).find((item) => item.pathname === prefix) || (result.blobs || [])[0];
  if (!blob) return null;
  const res = await fetch(blob.url);
  if (!res.ok) return null;
  const type = res.headers.get("content-type") || "";
  if (type.includes("json") || prefix.endsWith(".json")) return res.json();
  return res.arrayBuffer();
}

async function writeJson(pathname, data) {
  return put(pathname, JSON.stringify(data), Object.assign({}, PUT_OPTS, {
    contentType: "application/json"
  }));
}

function summary(item) {
  return {
    id: item.id,
    platNomor: item.platNomor || "",
    merk: item.merk || "",
    model: item.model || "",
    tahun: item.tahun || "",
    lokasi: item.lokasi || "",
    grade: item.grade || "",
    km: item.km || "",
    tanggal: item.tanggal || "",
    updatedAt: item.updatedAt,
    billedAt: item.billedAt || "",
    feeOwner: item.feeOwner || 0,
    feeInspector: item.feeInspector || 0
  };
}

async function readIndex() {
  const data = await readByPrefix("meta/index.json");
  if (data && Array.isArray(data.items)) return data;
  return { items: [] };
}

async function writeIndex(index) {
  return writeJson("meta/index.json", index);
}

module.exports = {
  put,
  list,
  del,
  PUT_OPTS,
  readByPrefix,
  writeJson,
  summary,
  readIndex,
  writeIndex
};
