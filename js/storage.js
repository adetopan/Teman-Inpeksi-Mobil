window.TIM = window.TIM || {};

TIM.DB_NAME = "tim-inspeksi";
TIM.DB_VERSION = 1;
TIM.LS_KEY = "tim-inspeksi-data";
TIM.DELETED_KEY = "tim-deleted-ids";
TIM.SEED_DONE_KEY = "tim-seed-done";
TIM.useLocal = false;

TIM.readDeletedIds = function () {
  try {
    const rows = JSON.parse(localStorage.getItem(TIM.DELETED_KEY) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    return [];
  }
};

TIM.isDeletedId = function (id) {
  return TIM.readDeletedIds().indexOf(id) !== -1;
};

TIM.markDeletedId = function (id) {
  const ids = TIM.readDeletedIds().filter((item) => item !== id);
  ids.push(id);
  localStorage.setItem(TIM.DELETED_KEY, JSON.stringify(ids));
  if (id === "sample_livina_2015") localStorage.setItem(TIM.SEED_DONE_KEY, "1");
};

TIM.clearDeletedId = function (id) {
  const ids = TIM.readDeletedIds().filter((item) => item !== id);
  localStorage.setItem(TIM.DELETED_KEY, JSON.stringify(ids));
};

TIM.readLocal = function () {
  try {
    return JSON.parse(localStorage.getItem(TIM.LS_KEY) || "{}");
  } catch (err) {
    return {};
  }
};

TIM.writeLocal = function (map) {
  localStorage.setItem(TIM.LS_KEY, JSON.stringify(map));
};

TIM.openDb = function () {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB tidak tersedia"));
      return;
    }
    let done = false;
    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        reject(new Error("IndexedDB timeout"));
      }
    }, 2500);
    const req = indexedDB.open(TIM.DB_NAME, TIM.DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("inspections")) {
        db.createObjectStore("inspections", { keyPath: "id" });
      }
    };
    req.onsuccess = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(req.result);
    };
    req.onerror = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(req.error || new Error("Gagal membuka database"));
    };
  });
};

TIM.ensureStore = async function () {
  if (TIM.useLocal) return;
  try {
    await TIM.openDb();
  } catch (err) {
    TIM.useLocal = true;
  }
};

TIM.getLocalInspections = async function () {
  await TIM.ensureStore();
  if (TIM.useLocal) return Object.values(TIM.readLocal());
  const db = await TIM.openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("inspections", "readonly");
    const req = tx.objectStore("inspections").getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
};

TIM.getAllInspections = async function () {
  const map = {};
  (await TIM.getLocalInspections()).forEach((item) => {
    if (item && item.id && !TIM.isDeletedId(item.id)) map[item.id] = item;
  });
  try {
    const res = await fetch("/api/list-inspections");
    const data = await res.json();
    (data.items || []).forEach((item) => {
      if (!item || !item.id || TIM.isDeletedId(item.id)) return;
      const prev = map[item.id];
      if (!prev || String(item.updatedAt || "") > String(prev.updatedAt || "")) {
        map[item.id] = Object.assign({}, prev || {}, item);
      }
    });
  } catch (err) {}
  const rows = Object.values(map);
  rows.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
  return rows;
};

TIM.getInspection = async function (id) {
  if (TIM.isDeletedId(id)) return null;
  await TIM.ensureStore();
  let item = null;
  if (TIM.useLocal) item = TIM.readLocal()[id] || null;
  else {
    const db = await TIM.openDb();
    item = await new Promise((resolve, reject) => {
      const tx = db.transaction("inspections", "readonly");
      const req = tx.objectStore("inspections").get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }
  if (item && item.id) return item;
  try {
    const res = await fetch("/api/get-inspection?id=" + encodeURIComponent(id));
    if (!res.ok) return null;
    const cloud = await res.json();
    if (cloud && cloud.id) {
      await TIM.saveInspectionLocal(cloud);
      return cloud;
    }
  } catch (err) {}
  return null;
};

TIM.saveInspectionLocal = async function (inspection) {
  await TIM.ensureStore();
  if (TIM.useLocal) {
    const map = TIM.readLocal();
    map[inspection.id] = inspection;
    TIM.writeLocal(map);
    return inspection;
  }
  const db = await TIM.openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("inspections", "readwrite");
    tx.objectStore("inspections").put(inspection);
    tx.oncomplete = () => resolve(inspection);
    tx.onerror = () => reject(tx.error);
  });
};

TIM.dataUrlToBlob = function (dataUrl) {
  const parts = String(dataUrl).split(",");
  const mime = (parts[0].match(/data:([^;]+)/) || [])[1] || "image/jpeg";
  const binary = atob(parts[1] || "");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
};

TIM.uploadPhotoBlob = async function (src, filename) {
  if (!src) return "";
  if (!String(src).startsWith("data:")) return src;
  const blob = TIM.dataUrlToBlob(src);
  const res = await fetch("/api/upload-photo", {
    method: "POST",
    headers: {
      "Content-Type": blob.type || "image/jpeg",
      "x-filename": filename
    },
    body: blob
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || "Gagal unggah foto");
  return data.url;
};

TIM.prepareCloudInspection = async function (inspection) {
  const copy = JSON.parse(JSON.stringify(inspection));
  copy.photos = copy.photos || {};
  const keys = Object.keys(copy.photos);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    copy.photos[key] = await TIM.uploadPhotoBlob(copy.photos[key], copy.id + "-" + key + ".jpg");
  }
  const groups = ["fiturInterior", "interior", "eksterior", "kakiKaki", "mesin", "performa"];
  for (let g = 0; g < groups.length; g += 1) {
    const rows = copy[groups[g]] || [];
    for (let r = 0; r < rows.length; r += 1) {
      const row = rows[r];
      if (TIM.isPhotoSrc(row.photo) && String(row.photo).startsWith("data:")) {
        row.photo = await TIM.uploadPhotoBlob(row.photo, copy.id + "-" + groups[g] + "-" + r + ".jpg");
      }
      if (TIM.isPhotoSrc(row.paintScanner) && String(row.paintScanner).startsWith("data:")) {
        row.paintScanner = await TIM.uploadPhotoBlob(row.paintScanner, copy.id + "-paint-" + r + ".jpg");
      }
    }
  }
  return copy;
};

TIM.pushCloudInspection = async function (inspection) {
  if (!inspection || inspection.id === "sample_livina_2015") return;
  const payload = await TIM.prepareCloudInspection(inspection);
  const res = await fetch("/api/save-inspection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Gagal simpan ke server");
  ["photos", "fiturInterior", "interior", "eksterior", "kakiKaki", "mesin", "performa"].forEach((key) => {
    if (payload[key]) inspection[key] = payload[key];
  });
};

TIM.saveInspection = async function (inspection) {
  inspection.updatedAt = new Date().toISOString();
  TIM.clearDeletedId(inspection.id);
  await TIM.saveInspectionLocal(inspection);
  try {
    await TIM.pushCloudInspection(inspection);
  } catch (err) {
    console.warn(err);
  }
  return inspection;
};

TIM.deleteInspection = async function (id) {
  TIM.markDeletedId(id);
  await TIM.ensureStore();
  if (TIM.useLocal) {
    const map = TIM.readLocal();
    delete map[id];
    TIM.writeLocal(map);
  } else {
    const db = await TIM.openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("inspections", "readwrite");
      tx.objectStore("inspections").delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  try {
    await fetch("/api/delete-inspection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id })
    });
  } catch (err) {}
};

TIM.fileToDataUrl = function (file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
};

TIM.drawScaledImage = function (source, width, height) {
  let canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const first = canvas.getContext("2d");
  first.imageSmoothingEnabled = true;
  first.imageSmoothingQuality = "high";
  first.drawImage(source, 0, 0);
  while (canvas.width / 2 >= width && canvas.height / 2 >= height) {
    const next = document.createElement("canvas");
    next.width = Math.round(canvas.width / 2);
    next.height = Math.round(canvas.height / 2);
    const ctx = next.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, next.width, next.height);
    canvas = next;
  }
  if (canvas.width === width && canvas.height === height) return canvas;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const octx = out.getContext("2d");
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(canvas, 0, 0, width, height);
  return out;
};

TIM.compressImage = async function (file, maxSize = 3200, quality = 0.95) {
  let source;
  try {
    source = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (err) {
    source = await new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Gagal membaca foto"));
      };
      img.src = url;
    });
  }
  const scale = Math.min(1, maxSize / Math.max(source.width, source.height));
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const canvas = TIM.drawScaledImage(source, width, height);
  if (source.close) source.close();
  return canvas.toDataURL("image/jpeg", quality);
};

TIM.ensureSeed = async function () {
  if (localStorage.getItem(TIM.SEED_DONE_KEY) === "1") return;
  if (TIM.isDeletedId("sample_livina_2015")) {
    localStorage.setItem(TIM.SEED_DONE_KEY, "1");
    return;
  }
  const existing = await TIM.getInspection("sample_livina_2015");
  localStorage.setItem(TIM.SEED_DONE_KEY, "1");
  if (existing) return;
};
