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

TIM.compressImage = function (file, maxSize = 2400, quality = 0.92) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gagal membaca foto"));
    };
    img.src = url;
  });
};

TIM.ensureSeed = async function () {
  const existing = await TIM.getInspection("sample_livina_2015");
  if (existing) return;
  await TIM.saveInspection(TIM.sampleInspection());
};
