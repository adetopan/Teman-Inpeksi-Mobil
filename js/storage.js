window.TIM = window.TIM || {};

TIM.DB_NAME = "tim-inspeksi";
TIM.DB_VERSION = 1;
TIM.LS_KEY = "tim-inspeksi-data";
TIM.useLocal = false;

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

TIM.getAllInspections = async function () {
  await TIM.ensureStore();
  let rows = [];
  if (TIM.useLocal) {
    rows = Object.values(TIM.readLocal());
  } else {
    const db = await TIM.openDb();
    rows = await new Promise((resolve, reject) => {
      const tx = db.transaction("inspections", "readonly");
      const req = tx.objectStore("inspections").getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }
  rows.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  return rows;
};

TIM.getInspection = async function (id) {
  await TIM.ensureStore();
  if (TIM.useLocal) return TIM.readLocal()[id] || null;
  const db = await TIM.openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("inspections", "readonly");
    const req = tx.objectStore("inspections").get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
};

TIM.saveInspection = async function (inspection) {
  inspection.updatedAt = new Date().toISOString();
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

TIM.deleteInspection = async function (id) {
  await TIM.ensureStore();
  if (TIM.useLocal) {
    const map = TIM.readLocal();
    delete map[id];
    TIM.writeLocal(map);
    return;
  }
  const db = await TIM.openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("inspections", "readwrite");
    tx.objectStore("inspections").delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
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
  const existing = await TIM.getInspection("sample_livina_2015");
  if (existing) return;
  await TIM.saveInspection(TIM.sampleInspection());
};
