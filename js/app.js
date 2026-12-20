window.TIM = window.TIM || {};

TIM.state = {
  view: "dashboard",
  inspections: [],
  current: null,
  query: "",
  section: "detail",
  dirty: false,
  isDraft: false,
  waPhone: "",
  billing: { count: 0, feeOwner: 0, feeInspector: 0, feeTotal: 0 }
};

TIM.$ = (sel, root = document) => root.querySelector(sel);
TIM.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

TIM.optionHtml = function (list, selected) {
  const values = [""].concat(list || []);
  if (selected && !values.includes(selected)) values.push(selected);
  return values.map((item) => `<option value="${TIM.escapeHtml(item)}" ${item === selected ? "selected" : ""}>${TIM.escapeHtml(item || "-")}</option>`).join("");
};

TIM.field = function (label, name, value, opts = {}) {
  const type = opts.type || "text";
  const list = opts.list;
  const input = list
    ? `<select data-field="${name}">${TIM.optionHtml(list, value || "")}</select>`
    : opts.textarea
      ? `<textarea data-field="${name}" rows="${opts.rows || 3}">${TIM.escapeHtml(value || "")}</textarea>`
      : `<input data-field="${name}" type="${type}" value="${TIM.escapeHtml(value || "")}">`;
  return `<label class="field"><span>${label}</span>${input}</label>`;
};

TIM.route = function () {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === "edit" && parts[1]) return { view: "edit", id: parts[1] };
  if (parts[0] === "report" && parts[1]) return { view: "report", id: parts[1] };
  return { view: "dashboard" };
};

TIM.navigate = function (path) {
  location.hash = path;
};

TIM.toast = function (message, type) {
  const el = TIM.$("#toast");
  if (!el) {
    window.alert(message);
    return;
  }
  el.textContent = message;
  el.className = "toast no-print show " + (type || "info");
  clearTimeout(TIM.toastTimer);
  TIM.toastTimer = setTimeout(() => el.classList.remove("show"), 4500);
};

TIM.cleanupBlankInspections = async function () {
  const rows = await TIM.getAllInspections();
  for (const item of rows) {
    if (item.id !== "sample_livina_2015" && TIM.isBlankInspection(item)) {
      await TIM.deleteInspection(item.id);
    }
  }
};

TIM.loadBilling = async function () {
  try {
    const data = await fetch("/api/billing").then((res) => res.json());
    TIM.state.billing = data;
  } catch (err) {
    TIM.state.billing = { count: 0, feeOwner: 0, feeInspector: 0, feeTotal: 0 };
  }
};

TIM.loadDashboard = async function () {
  await TIM.cleanupBlankInspections();
  TIM.state.inspections = await TIM.getAllInspections();
  await TIM.loadBilling();
  TIM.state.view = "dashboard";
  TIM.state.isDraft = false;
  TIM.render();
};

TIM.chargeReportIfNeeded = async function () {
  const item = TIM.state.current;
  if (!item || item.id === "sample_livina_2015" || item.billedAt) return;
  item.billedAt = new Date().toISOString();
  item.feeOwner = 50000;
  item.feeInspector = 50000;
  await TIM.saveInspection(item);
  try {
    await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        platNomor: item.platNomor,
        billedAt: item.billedAt
      })
    });
  } catch (err) {}
};

TIM.copyReportLink = async function () {
  if (!TIM.state.current || TIM.state.isDraft) {
    TIM.toast("Simpan inspeksi dulu sebelum membagikan tautan", "error");
    return;
  }
  const url = location.origin + location.pathname + "#/report/" + TIM.state.current.id;
  try {
    await navigator.clipboard.writeText(url);
    TIM.toast("Tautan report disalin. Bisa dibuka di browser lain.", "success");
  } catch (err) {
    window.prompt("Salin tautan report:", url);
  }
};

TIM.openEditor = async function (id) {
  if (id === "baru") {
    if (!TIM.state.current || !TIM.state.isDraft) {
      TIM.state.current = TIM.createBlankInspection();
      TIM.state.isDraft = true;
      TIM.state.dirty = false;
    }
    TIM.state.view = "edit";
    TIM.render();
    return;
  }
  const data = await TIM.getInspection(id);
  if (!data) {
    TIM.toast("Data inspeksi tidak ditemukan");
    TIM.navigate("/");
    return;
  }
  TIM.state.current = data;
  TIM.state.view = "edit";
  TIM.state.isDraft = false;
  TIM.state.dirty = false;
  TIM.render();
};

TIM.openReport = async function (id) {
  if (id === "baru") {
    if (!TIM.state.current || !TIM.state.isDraft) {
      TIM.toast("Inspeksi baru belum disimpan");
      TIM.navigate("/");
      return;
    }
    TIM.state.view = "report";
    TIM.render();
    return;
  }
  const data = await TIM.getInspection(id);
  if (!data) {
    TIM.toast("Data inspeksi tidak ditemukan");
    TIM.navigate("/");
    return;
  }
  TIM.state.current = data;
  TIM.state.view = "report";
  TIM.state.isDraft = false;
  TIM.render();
};

TIM.createNew = function () {
  TIM.state.current = TIM.createBlankInspection();
  TIM.state.isDraft = true;
  TIM.state.dirty = false;
  TIM.state.section = "detail";
  TIM.navigate("/edit/baru");
};

TIM.leaveEditor = function () {
  if (TIM.state.view === "edit" || TIM.state.view === "report") {
    if (TIM.state.view === "edit") TIM.collectForm();
    if (TIM.state.dirty && !confirm("Data belum disimpan. Keluar tanpa menyimpan?")) return;
    if (TIM.state.isDraft) {
      TIM.state.current = null;
      TIM.state.isDraft = false;
    }
    TIM.state.dirty = false;
  }
  TIM.navigate("/");
};

TIM.duplicateCurrent = async function () {
  if (!TIM.state.current) return;
  const copy = JSON.parse(JSON.stringify(TIM.state.current));
  copy.id = TIM.uid();
  copy.createdAt = new Date().toISOString();
  copy.platNomor = (copy.platNomor || "") + " COPY";
  await TIM.saveInspection(copy);
  TIM.navigate("/edit/" + copy.id);
};

TIM.removeInspection = async function (id) {
  if (!confirm("Hapus inspeksi ini?")) return;
  await TIM.deleteInspection(id);
  TIM.toast("Inspeksi dihapus");
  if (TIM.state.view === "dashboard") TIM.loadDashboard();
  else TIM.navigate("/");
};

TIM.collectForm = function () {
  const data = TIM.state.current;
  TIM.$$("[data-field]").forEach((el) => {
    data[el.dataset.field] = el.value;
  });
  ["rangka", "fiturInterior", "interior", "eksterior", "kakiKaki", "mesin", "performa"].forEach((group) => {
    const prevRows = data[group] || [];
    const rows = [];
    TIM.$$(`tr[data-row-group="${group}"]`).forEach((tr, index) => {
      const row = {};
      const prev = prevRows[index] || {};
      tr.querySelectorAll("[data-col]").forEach((el) => {
        row[el.dataset.col] = el.value;
      });
      if (prev.photo) row.photo = prev.photo;
      if (prev.photoView) row.photoView = prev.photoView;
      if (TIM.isPhotoSrc(prev.paintScanner)) {
        row.paintScanner = prev.paintScanner;
        if (prev.paintView) row.paintView = prev.paintView;
      }
      rows.push(row);
    });
    data[group] = rows;
  });
  return data;
};

TIM.saveCurrent = async function (silent) {
  if (!TIM.state.current) return false;
  try {
    if (TIM.state.view === "edit") TIM.collectForm();
    if (TIM.isBlankInspection(TIM.state.current)) {
      TIM.toast("Isi plat nomor atau merk/model dulu sebelum menyimpan", "error");
      return false;
    }
    if (!silent) TIM.toast("Menyimpan ke server agar bisa dibuka di browser lain...", "info");
    await TIM.saveInspection(TIM.state.current);
    TIM.state.isDraft = false;
    TIM.state.dirty = false;
    TIM.updateSaveState();
    if (location.hash.indexOf("/baru") !== -1) {
      TIM.navigate((TIM.state.view === "report" ? "/report/" : "/edit/") + TIM.state.current.id);
    }
    if (!silent) {
      setTimeout(() => TIM.toast("Simpan berhasil", "success"), 50);
    }
    return true;
  } catch (err) {
    TIM.toast("Gagal menyimpan: " + (err && err.message ? err.message : err), "error");
    return false;
  }
};

TIM.updateSaveState = function () {
  const badge = TIM.$("#saveState");
  if (!badge) return;
  badge.textContent = TIM.state.dirty ? "Belum disimpan" : "Tersimpan";
  badge.classList.toggle("dirty", TIM.state.dirty);
};

TIM.markDirty = function () {
  TIM.state.dirty = true;
  TIM.updateSaveState();
};

TIM.addRow = function (group) {
  TIM.collectForm();
  const kind = group === "eksterior" ? "eksterior" : group === "rangka" ? "rangka" : "std";
  if (!Array.isArray(TIM.state.current[group])) TIM.state.current[group] = [];
  TIM.state.current[group].push(TIM.emptyRow(kind));
  TIM.markDirty();
  TIM.render();
};

TIM.removeRow = function (group, index) {
  TIM.collectForm();
  if (!Array.isArray(TIM.state.current[group])) return;
  if (index < 0 || index >= TIM.state.current[group].length) return;
  TIM.state.current[group].splice(index, 1);
  TIM.markDirty();
  TIM.render();
};

TIM.onPhoto = async function (key, file) {
  if (!file) return;
  TIM.collectForm();
  TIM.state.current.photos = TIM.state.current.photos || {};
  TIM.state.current.photos[key] = await TIM.compressImage(file);
  TIM.state.current.photoFocus = TIM.state.current.photoFocus || {};
  TIM.state.current.photoFocus[key] = { x: 50, y: 50, scale: 1 };
  TIM.markDirty();
  TIM.render();
};

TIM.clearPhoto = function (key) {
  TIM.collectForm();
  if (TIM.state.current.photos) delete TIM.state.current.photos[key];
  if (TIM.state.current.photoFocus) delete TIM.state.current.photoFocus[key];
  TIM.markDirty();
  TIM.render();
};

TIM.getPhotoTarget = function (el) {
  const group = el.dataset.rowGroup;
  if (group) {
    const index = Number(el.dataset.index);
    const field = el.dataset.photoField || "photo";
    const viewField = field === "paintScanner" ? "paintView" : "photoView";
    const row = (TIM.state.current[group] || [])[index];
    return { type: "row", group, index, field, viewField, row };
  }
  return { type: "slot", key: el.dataset.photoKey || el.dataset.key };
};

TIM.readPhotoView = function (target) {
  if (target.type === "row" && target.row) return TIM.normalizePhotoView(target.row[target.viewField]);
  return TIM.photoViewOf(TIM.state.current, target.key);
};

TIM.writePhotoView = function (target, view) {
  const next = TIM.normalizePhotoView(view);
  if (target.type === "row" && target.row) {
    target.row[target.viewField] = next;
    return next;
  }
  TIM.state.current.photoFocus = TIM.state.current.photoFocus || {};
  TIM.state.current.photoFocus[target.key] = next;
  return next;
};

TIM.applyPhotoStyle = function (img, view) {
  if (!img) return;
  const v = TIM.normalizePhotoView(view);
  img.style.objectPosition = v.x + "% " + v.y + "%";
  img.style.transform = "scale(" + v.scale + ")";
  img.style.transformOrigin = v.x + "% " + v.y + "%";
};

TIM.nudgeZoom = function (el, delta) {
  if (!TIM.state.current) return;
  const target = TIM.getPhotoTarget(el);
  const view = TIM.readPhotoView(target);
  view.scale = view.scale + delta;
  const next = TIM.writePhotoView(target, view);
  const frame = el.closest(".photo-preview") || el.closest(".photo-box") || el.closest(".photo-slot") || el.closest("td");
  const img = frame ? frame.querySelector("img") : null;
  TIM.applyPhotoStyle(img, next);
  TIM.markDirty();
};

TIM.onRowPhoto = async function (group, index, field, file) {
  if (!file) return;
  TIM.collectForm();
  const row = (TIM.state.current[group] || [])[index];
  if (!row) return;
  row[field] = await TIM.compressImage(file);
  if (field === "paintScanner") row.paintView = { x: 50, y: 50, scale: 1 };
  else row.photoView = { x: 50, y: 50, scale: 1 };
  TIM.markDirty();
  TIM.render();
};

TIM.clearRowPhoto = function (group, index, field) {
  TIM.collectForm();
  const row = (TIM.state.current[group] || [])[index];
  if (!row) return;
  row[field] = "";
  TIM.markDirty();
  TIM.render();
};

TIM.photoWidget = function (src, attrs, view) {
  const attr = Object.keys(attrs).map((key) => key + "=\"" + TIM.escapeHtml(attrs[key]) + "\"").join(" ");
  if (!src) {
    return `<div class="photo-preview photo-preview-empty"><em>Unggah foto</em></div>`;
  }
  const v = TIM.normalizePhotoView(view);
  return `<div class="photo-preview">
    <div class="photo-frame" ${attr}>
      <img src="${src}" alt="" draggable="false" style="${TIM.photoTransformStyle(v)}">
    </div>
    <div class="zoom-bar">
      <button type="button" class="zoom-btn" data-action="zoom-out" ${attr} title="Zoom out">−</button>
      <button type="button" class="zoom-btn" data-action="zoom-in" ${attr} title="Zoom in">+</button>
    </div>
  </div>`;
};

TIM.bindPhotoInteract = function () {
  if (TIM.state.view === "report") return;
  TIM.$$(".photo-preview .photo-frame[data-photo-key], .photo-preview .photo-frame[data-row-group]").forEach((frame) => {
    frame.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".zoom-bar")) return;
      e.preventDefault();
      const img = frame.querySelector("img");
      if (!img) return;
      const target = TIM.getPhotoTarget(frame);
      const start = TIM.readPhotoView(target);
      const originX = e.clientX;
      const originY = e.clientY;
      frame.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ((ev.clientX - originX) / Math.max(frame.clientWidth, 1)) * 100 / start.scale;
        const dy = ((ev.clientY - originY) / Math.max(frame.clientHeight, 1)) * 100 / start.scale;
        const next = TIM.writePhotoView(target, {
          x: start.x - dx,
          y: start.y - dy,
          scale: start.scale
        });
        TIM.applyPhotoStyle(img, next);
      };
      const up = async () => {
        frame.removeEventListener("pointermove", move);
        frame.removeEventListener("pointerup", up);
        TIM.markDirty();
        if (!TIM.state.isDraft) await TIM.saveInspection(TIM.state.current);
      };
      frame.addEventListener("pointermove", move);
      frame.addEventListener("pointerup", up);
    });
    frame.addEventListener("wheel", (e) => {
      e.preventDefault();
      TIM.nudgeZoom(frame, e.deltaY < 0 ? 0.15 : -0.15);
    }, { passive: false });
  });
};

TIM.reportFileName = function (inspection) {
  const plat = String(inspection.platNomor || "inspeksi").replace(/\s+/g, "");
  const merk = String(inspection.merk || "").replace(/\s+/g, "");
  return "Report_" + plat + (merk ? "_" + merk : "") + ".pdf";
};

TIM.whatsappText = function (inspection) {
  return [
    "Report Inspeksi TIM",
    "Plat: " + (inspection.platNomor || "-"),
    "Unit: " + TIM.inspectionTitle(inspection),
    "Grade: " + (inspection.grade || "-"),
    "Lokasi: " + (inspection.lokasi || "-"),
    "Kesimpulan: " + (inspection.kesimpulanTabrak || "-") + " / " + (inspection.kesimpulanBanjir || "-"),
    "Total Estimasi: " + (TIM.formatRupiah(TIM.collectHarga(inspection)) || "Rp0"),
    inspection.id ? "Lihat report: " + location.origin + location.pathname + "#/report/" + inspection.id : ""
  ].filter(Boolean).join("\n");
};

TIM.renderReportCanvas = async function () {
  const sheet = TIM.$(".sheet");
  if (!sheet) throw new Error("Report belum tampil");
  await TIM.waitForImages(sheet);
  const ratio = window.devicePixelRatio || 1;
  const scale = Math.max(3, Math.min(4, Math.round(ratio) + 2));
  return html2canvas(sheet, {
    scale: scale,
    useCORS: true,
    backgroundColor: "#ffffff",
    letterRendering: true,
    logging: false,
    imageTimeout: 15000
  });
};

TIM.pdfBreakPositions = function (sheet, canvas) {
  const rect = sheet.getBoundingClientRect();
  const scale = canvas.width / Math.max(rect.width, 1);
  const rows = Array.from(sheet.querySelectorAll("tr"));
  const bottoms = rows.map((row) => Math.round((row.getBoundingClientRect().bottom - rect.top) * scale));
  return bottoms.filter((y) => y > 8 && y < canvas.height - 8);
};

TIM.buildPdfFromCanvas = function (canvas, breakYs) {
  const ownerPassword = "TIM-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  let pdf;
  try {
    pdf = new window.jspdf.jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
      encryption: {
        userPassword: "",
        ownerPassword: ownerPassword,
        userPermissions: ["print"]
      }
    });
  } catch (err) {
    pdf = new window.jspdf.jsPDF("p", "mm", "a4");
  }
  pdf.setProperties({
    title: "Report Inspeksi TIM",
    subject: "Protected image report",
    author: "Teman Inspeksi Mobil",
    creator: "Teman Inspeksi Mobil"
  });
  const pageWidth = 210;
  const pageHeight = 297;
  const pxPerMm = canvas.width / pageWidth;
  const pageHeightPx = Math.round(pageHeight * pxPerMm);
  const points = (breakYs || []).slice().sort((a, b) => a - b);
  let y = 0;
  let page = 0;
  while (y < canvas.height - 2) {
    const limit = y + pageHeightPx;
    let cut = Math.min(canvas.height, limit);
    if (cut < canvas.height) {
      const safe = points.filter((pos) => pos > y + 80 && pos <= limit);
      if (safe.length) cut = safe[safe.length - 1];
    }
    const sliceH = Math.max(1, cut - y);
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = sliceH;
    const ctx = slice.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
    const img = slice.toDataURL("image/jpeg", 0.96);
    if (page > 0) pdf.addPage();
    pdf.addImage(img, "JPEG", 0, 0, pageWidth, sliceH / pxPerMm, undefined, "MEDIUM");
    y = cut;
    page += 1;
  }
  return pdf.output("blob");
};

TIM.buildPdfBlob = async function () {
  const sheet = TIM.$(".sheet");
  const canvas = await TIM.renderReportCanvas();
  return TIM.buildPdfFromCanvas(canvas, TIM.pdfBreakPositions(sheet, canvas));
};

TIM.canvasToJpegBlob = function (canvas) {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.94));
};

TIM.buildPageImageFiles = async function (canvas, basename) {
  const pageWidth = canvas.width;
  const pageHeight = Math.round(canvas.width * (297 / 210));
  const files = [];
  let y = 0;
  let page = 1;
  while (y < canvas.height - 4) {
    const sliceH = Math.min(pageHeight, canvas.height - y);
    const slice = document.createElement("canvas");
    slice.width = pageWidth;
    slice.height = sliceH;
    slice.getContext("2d").drawImage(canvas, 0, y, pageWidth, sliceH, 0, 0, pageWidth, sliceH);
    const blob = await TIM.canvasToJpegBlob(slice);
    if (blob) files.push(new File([blob], basename + "_hal" + page + ".jpg", { type: "image/jpeg" }));
    y += pageHeight;
    page += 1;
    if (page > 8) break;
  }
  return files;
};

TIM.tryShareFiles = async function (files, title, text) {
  if (!navigator.share) return false;
  const payload = { files: files, title: title, text: text };
  try {
    if (navigator.canShare && !navigator.canShare({ files: files })) {
      if (files.length > 1) {
        return TIM.tryShareFiles([files[0]], title, text);
      }
      return false;
    }
    await navigator.share(payload);
    return true;
  } catch (err) {
    if (err && err.name === "AbortError") return true;
    if (files.length > 1) {
      try {
        await navigator.share({ files: [files[0]], title: title, text: text });
        return true;
      } catch (inner) {
        if (inner && inner.name === "AbortError") return true;
        return false;
      }
    }
    return false;
  }
};

TIM.downloadBlob = function (blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
};

TIM.normalizeWaPhone = function (value) {
  let phone = String(value || "").replace(/[^\d+]/g, "");
  if (phone.startsWith("+")) phone = phone.slice(1);
  if (phone.startsWith("0")) phone = "62" + phone.slice(1);
  if (phone.startsWith("8")) phone = "62" + phone;
  return phone;
};

TIM.downloadColoredPdf = async function () {
  TIM.toast("Menyiapkan PDF berwarna...", "info");
  try {
    await TIM.waitForImages(document);
    const blob = await TIM.buildPdfBlob();
    TIM.downloadBlob(blob, TIM.reportFileName(TIM.state.current));
    await TIM.chargeReportIfNeeded();
    TIM.toast("PDF berwarna berhasil diunduh", "success");
  } catch (err) {
    TIM.toast("Gagal membuat PDF berwarna. Membuka dialog cetak...", "error");
    window.print();
  }
};

TIM.openWhatsAppChat = function (phone, text) {
  const encoded = encodeURIComponent(text);
  const ua = navigator.userAgent || "";
  const isAndroid = /Android/i.test(ua);
  const appUrl = "whatsapp://send?phone=" + phone + "&text=" + encoded;
  const intentUrl =
    "intent://send?phone=" + phone + "&text=" + encoded +
    "#Intent;scheme=whatsapp;package=com.whatsapp;end";
  const url = isAndroid ? intentUrl : appUrl;
  const a = document.createElement("a");
  a.href = url;
  document.body.appendChild(a);
  a.click();
  a.remove();
};

TIM.uploadReportPdf = async function (blob, filename) {
  const res = await fetch("/api/upload-report", {
    method: "POST",
    headers: {
      "Content-Type": "application/pdf",
      "x-filename": filename
    },
    body: blob
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || "Gagal mengunggah PDF");
  }
  return data.url;
};

TIM.shareWhatsApp = async function () {
  if (!TIM.state.current) return;
  const phoneInput = TIM.$("#waPhone");
  if (phoneInput) TIM.state.waPhone = phoneInput.value;
  const phone = TIM.normalizeWaPhone(TIM.state.waPhone);
  if (!phone || phone.length < 10) {
    TIM.toast("Isi nomor WhatsApp tujuan dulu, contoh 0812xxxxxxx", "error");
    if (phoneInput) phoneInput.focus();
    return;
  }
  if (TIM.state.isDraft || TIM.state.dirty) {
    const saved = await TIM.saveCurrent(true);
    if (!saved) return;
  }
  TIM.toast("Menyiapkan PDF dan mengirim ke WhatsApp...", "info");
  try {
    const pdfBlob = await TIM.buildPdfBlob();
    const filename = TIM.reportFileName(TIM.state.current);
    const pdfFile = new File([pdfBlob], filename, { type: "application/pdf" });
    let fileUrl = "";
    try {
      fileUrl = await TIM.uploadReportPdf(pdfBlob, filename);
    } catch (uploadErr) {
      TIM.toast("Unggah file gagal, mencoba berbagi langsung...", "error");
    }

    const text = TIM.whatsappText(TIM.state.current) +
      (fileUrl ? "\n\nFile report PDF:\n" + fileUrl : "");

    if (fileUrl) {
      TIM.openWhatsAppChat(phone, text);
      await TIM.chargeReportIfNeeded();
      TIM.toast("Aplikasi WhatsApp dibuka. File PDF ada sebagai tautan di pesan.", "success");
      return;
    }

    TIM.downloadBlob(pdfBlob, filename);
    TIM.openWhatsAppChat(phone, text);
    await TIM.chargeReportIfNeeded();
    TIM.toast("Aplikasi WhatsApp dibuka. Lampirkan PDF yang baru diunduh.", "success");
  } catch (err) {
    TIM.toast("Gagal membuat PDF: " + (err && err.message ? err.message : err), "error");
  }
};

TIM.renderDashboard = function () {
  const bill = TIM.state.billing || {};
  const q = TIM.state.query.toLowerCase();
  const rows = TIM.state.inspections.filter((item) => {
    const blob = [item.platNomor, item.merk, item.model, item.tahun, item.lokasi, item.grade].join(" ").toLowerCase();
    return blob.includes(q);
  });
  return `
    <section class="hero">
      <div>
        <p class="eyebrow">Teman Inspeksi Mobil</p>
        <h1>Aplikasi Inspeksi Kendaraan</h1>
        <p>Isi data seperti sheet Excel, unggah foto, lalu cetak Report Inspeksi PDF.</p>
      </div>
      <button class="btn primary" data-action="new">+ Inspeksi Baru</button>
    </section>
    <div class="billing-box">
      <p><strong>Biaya report:</strong> Rp100.000 per report yang sudah dicetak PDF / dikirim WhatsApp (bukan saat draf disimpan).</p>
      <p>TIM / Anda: <strong>${TIM.escapeHtml(TIM.formatRupiah(bill.feeOwner || 0) || "Rp0")}</strong> · Inspector: <strong>${TIM.escapeHtml(TIM.formatRupiah(bill.feeInspector || 0) || "Rp0")}</strong> · ${bill.count || 0} report tertagih</p>
    </div>
    <div class="toolbar">
      <input id="search" type="search" placeholder="Cari plat, merk, model, lokasi..." value="${TIM.escapeHtml(TIM.state.query)}">
      <span>${rows.length} laporan</span>
    </div>
    <div class="cards">
      ${rows.map((item) => `
        <article class="card">
          <div class="card-top">
            <strong>${TIM.escapeHtml(item.platNomor || "Tanpa Plat")}</strong>
            <span class="grade-pill">${TIM.escapeHtml(item.grade || "-")}</span>
          </div>
          <h3>${TIM.escapeHtml(TIM.inspectionTitle(item))}</h3>
          <p>${TIM.escapeHtml(item.lokasi || "-")} · ${TIM.escapeHtml(TIM.formatTanggalLaporan(item.tanggal) || "-")}</p>
          <p class="muted">KM ${TIM.escapeHtml(TIM.formatKm(item.km) || "-")} · Estimasi ${TIM.escapeHtml(TIM.formatRupiah(TIM.collectHarga(item)) || "Rp0")}</p>
          <div class="card-actions">
            <button class="btn" data-action="edit" data-id="${item.id}">Isi Data</button>
            <button class="btn primary" data-action="report" data-id="${item.id}">Lihat Report</button>
            <button class="btn danger" data-action="delete" data-id="${item.id}">Hapus</button>
          </div>
        </article>
      `).join("") || `<div class="empty">Belum ada inspeksi. Buat laporan baru untuk mulai.</div>`}
    </div>
  `;
};

TIM.rowTable = function (group, columns) {
  const rows = TIM.state.current[group] || [];
  return `
    <div class="table-wrap">
      <table class="edit-table">
        <thead>
          <tr>${columns.map((col) => `<th>${col.label}</th>`).join("")}<th></th></tr>
        </thead>
        <tbody>
          ${rows.map((row, index) => `
            <tr data-row-group="${group}">
              ${columns.map((col) => {
                if (col.photo) {
                  const src = TIM.isPhotoSrc(row[col.key]) ? row[col.key] : "";
                  const view = col.key === "paintScanner" ? row.paintView : row.photoView;
                  const attrs = {
                    "data-row-group": group,
                    "data-index": String(index),
                    "data-photo-field": col.key
                  };
                  return `<td class="cell-photo">
                    ${TIM.photoWidget(src, attrs, view)}
                    <div class="photo-actions">
                      <label class="btn file-btn">Pilih Foto<input type="file" accept="image/*" data-row-photo="${group}" data-index="${index}" data-photo-field="${col.key}"></label>
                      ${src ? `<button type="button" class="btn danger" data-action="clear-row-photo" data-row-group="${group}" data-index="${index}" data-photo-field="${col.key}">Hapus</button>` : ""}
                    </div>
                  </td>`;
                }
                const value = row[col.key] || "";
                if (col.list) {
                  return `<td><select data-col="${col.key}">${TIM.optionHtml(col.list, value)}</select></td>`;
                }
                if (col.area) {
                  return `<td><textarea data-col="${col.key}" rows="2">${TIM.escapeHtml(value)}</textarea></td>`;
                }
                return `<td><input data-col="${col.key}" value="${TIM.escapeHtml(value)}"></td>`;
              }).join("")}
              <td><button type="button" class="icon-btn" data-action="remove-row" data-row-group="${group}" data-index="${index}" title="Hapus baris">×</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <button type="button" class="btn" data-action="add-row" data-row-group="${group}">+ Tambah Baris</button>
    </div>
  `;
};

TIM.photoEditor = function () {
  const photos = TIM.state.current.photos || {};
  return `<div class="photo-grid">${TIM.PHOTO_SLOTS.map((slot) => {
    const view = TIM.photoViewOf(TIM.state.current, slot.key);
    return `
    <article class="photo-card">
      <div class="photo-label-bar">${TIM.escapeHtml(slot.label)}</div>
      ${TIM.photoWidget(photos[slot.key], { "data-photo-key": slot.key }, view)}
      <div class="photo-actions">
        <label class="btn file-btn">Pilih Foto<input type="file" accept="image/*" data-photo="${slot.key}"></label>
        ${photos[slot.key] ? `<button type="button" class="btn danger" data-action="clear-photo" data-key="${slot.key}">Hapus</button>` : ""}
      </div>
      ${photos[slot.key] ? `<p class="photo-hint">Zoom +/− atau geser foto</p>` : ""}
    </article>`;
  }).join("")}</div>`;
};

TIM.renderEditor = function () {
  const d = TIM.state.current;
  const sections = [
    ["detail", "Detail Mobil"],
    ["dokumen", "Dokumen"],
    ["rangka", "Rangka"],
    ["temuan", "Temuan"],
    ["kesimpulan", "Kesimpulan"],
    ["foto", "Foto"]
  ];
  return `
    <div class="editor-top">
      <button class="btn" data-action="back">← Daftar</button>
      <div>
        <h2>${TIM.escapeHtml(TIM.inspectionTitle(d))}</h2>
        <p id="saveState" class="save-state">Tersimpan</p>
      </div>
      <div class="editor-actions">
        <button class="btn" data-action="duplicate">Duplikat</button>
        <button class="btn" data-action="save">Simpan</button>
        <button class="btn primary" data-action="preview">Lihat Report</button>
      </div>
    </div>
    <div class="editor-layout">
      <nav class="side-nav">
        ${sections.map(([id, label]) => `<button class="${TIM.state.section === id ? "active" : ""}" data-action="section" data-section="${id}">${label}</button>`).join("")}
      </nav>
      <div class="sheet-form">
        <div class="form-banner">
          <img src="assets/logo.png" alt="TIM">
          <div>
            <div class="mini">Tanggal inspeksi</div>
            <input data-field="tanggal" type="date" value="${TIM.escapeHtml(d.tanggal || "")}">
          </div>
          <label class="grade-box">Grade
            <select data-field="grade">${TIM.optionHtml(TIM.LISTS.grade, d.grade)}</select>
          </label>
        </div>

        <section class="block ${TIM.state.section === "detail" ? "" : "hidden-block"}" data-block="detail">
          <h3>Detail Mobil</h3>
          <div class="form-grid">
            ${TIM.field("Plat Nomor", "platNomor", d.platNomor)}
            ${TIM.field("KM (Jarak Tempuh)", "km", d.km)}
            ${TIM.field("Lokasi", "lokasi", d.lokasi, { list: TIM.LISTS.lokasi })}
            ${TIM.field("Tipe Bahan Bakar", "bahanBakar", d.bahanBakar, { list: TIM.LISTS.bahanBakar })}
            ${TIM.field("Warna Kendaraan", "warna", d.warna, { list: TIM.LISTS.warna })}
            ${TIM.field("No Rangka", "noRangka", d.noRangka)}
            ${TIM.field("No Mesin", "noMesin", d.noMesin)}
            ${TIM.field("Tipe Penggerak", "penggerak", d.penggerak, { list: TIM.LISTS.penggerak })}
            ${TIM.field("Tipe Body", "body", d.body, { list: TIM.LISTS.body })}
            ${TIM.field("Merk", "merk", d.merk)}
            ${TIM.field("Model", "model", d.model)}
            ${TIM.field("Tahun", "tahun", d.tahun)}
            ${TIM.field("Tipe/CC", "tipeCc", d.tipeCc)}
            ${TIM.field("Transmisi", "transmisi", d.transmisi, { list: TIM.LISTS.transmisi })}
            ${TIM.field("Jumlah Pintu", "jumlahPintu", d.jumlahPintu, { list: TIM.LISTS.pintu })}
          </div>
        </section>

        <section class="block ${TIM.state.section === "dokumen" ? "" : "hidden-block"}" data-block="dokumen">
          <h3>Dokumen</h3>
          <div class="form-grid">
            ${TIM.field("Kepemilikan", "kepemilikan", d.kepemilikan, { list: TIM.LISTS.kepemilikan })}
            ${TIM.field("Pajak (Bulan/Tahun)", "pajakTanggal", d.pajakTanggal, { type: "date" })}
            ${TIM.field("Kaleng / Keterangan Pajak", "pajakKaleng", d.pajakKaleng)}
            ${TIM.field("Nominal PKB", "nominalPkb", d.nominalPkb)}
            ${TIM.field("Jumlah Pemilik", "jumlahPemilik", d.jumlahPemilik, { list: TIM.LISTS.pemilik })}
            ${TIM.field("BPKB", "bpkb", d.bpkb, { list: TIM.LISTS.bpkb })}
            ${TIM.field("NO BPKB", "noBpkb", d.noBpkb)}
            ${TIM.field("Faktur", "faktur", d.faktur, { list: TIM.LISTS.dokumen })}
            ${TIM.field("Nik", "nik", d.nik, { list: TIM.LISTS.dokumen })}
            ${TIM.field("STNK", "stnk", d.stnk, { list: TIM.LISTS.dokumen })}
            ${TIM.field("Buku Manual", "bukuManual", d.bukuManual, { list: TIM.LISTS.dokumen })}
            ${TIM.field("Buku Service", "bukuService", d.bukuService, { list: TIM.LISTS.dokumen })}
            ${TIM.field("Kunci Serep", "kunciSerep", d.kunciSerep, { list: TIM.LISTS.dokumen })}
            ${TIM.field("Dongkrak", "dongkrak", d.dongkrak, { list: TIM.LISTS.dokumen })}
            ${TIM.field("Tools", "tools", d.tools, { list: TIM.LISTS.dokumen })}
            ${TIM.field("ETilang", "etilang", d.etilang)}
            ${TIM.field("E-samsat", "esamsat", d.esamsat)}
            ${TIM.field("No STNK", "noStnk", d.noStnk)}
            ${TIM.field("Akur Antar Dokumen", "akurDokumen", d.akurDokumen)}
            ${TIM.field("Keterangan Pajak", "keteranganPajak", d.keteranganPajak, { list: TIM.LISTS.pajak })}
            ${TIM.field("Yang Harus Dibayar", "pajakHarusBayar", d.pajakHarusBayar)}
          </div>
        </section>

        <section class="block ${TIM.state.section === "rangka" ? "" : "hidden-block"}" data-block="rangka">
          <h3>Rangka Kendaraan</h3>
          ${TIM.rowTable("rangka", [
            { key: "part", label: "Part" },
            { key: "status", label: "Status", list: TIM.LISTS.rangkaStatus },
            { key: "temuan", label: "Temuan", list: TIM.LISTS.rangkaTemuan },
            { key: "catatan", label: "Catatan", area: true }
          ])}
        </section>

        <section class="block ${TIM.state.section === "temuan" ? "" : "hidden-block"}" data-block="temuan">
          <h3>Fitur Interior</h3>
          ${TIM.rowTable("fiturInterior", [
            { key: "part", label: "Part", list: TIM.LISTS.fitur },
            { key: "photo", label: "Foto", photo: true },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Interior</h3>
          ${TIM.rowTable("interior", [
            { key: "part", label: "Part", list: TIM.LISTS.interior },
            { key: "photo", label: "Foto", photo: true },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Eksterior</h3>
          ${TIM.rowTable("eksterior", [
            { key: "part", label: "Part", list: TIM.LISTS.eksterior },
            { key: "paintScanner", label: "Foto Paint Scanner", photo: true },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Ban, Kaki-kaki, dan Velg</h3>
          ${TIM.rowTable("kakiKaki", [
            { key: "part", label: "Part", list: TIM.LISTS.kakiKaki },
            { key: "photo", label: "Foto", photo: true },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Mesin, Transmisi, dan Gardan</h3>
          ${TIM.rowTable("mesin", [
            { key: "part", label: "Part", list: TIM.LISTS.mesin },
            { key: "photo", label: "Foto", photo: true },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Performa Kendaraan</h3>
          ${TIM.rowTable("performa", [
            { key: "part", label: "Part", list: TIM.LISTS.performa },
            { key: "photo", label: "Foto", photo: true },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
        </section>

        <section class="block ${TIM.state.section === "kesimpulan" ? "" : "hidden-block"}" data-block="kesimpulan">
          <h3>Kesimpulan</h3>
          <div class="form-grid">
            ${TIM.field("Kesimpulan Tabrak", "kesimpulanTabrak", d.kesimpulanTabrak, { list: TIM.LISTS.tabrak })}
            ${TIM.field("Kesimpulan Banjir", "kesimpulanBanjir", d.kesimpulanBanjir, { list: TIM.LISTS.banjir })}
            ${TIM.field("Validasi KM", "kesimpulanKm", d.kesimpulanKm, { textarea: true, rows: 3 })}
            ${TIM.field("Catatan Khusus 1", "catatan1", d.catatan1, { textarea: true, rows: 4 })}
            ${TIM.field("Catatan Khusus 2", "catatan2", d.catatan2, { textarea: true, rows: 5 })}
          </div>
          <div class="total-box">Total Estimasi otomatis: <strong>${TIM.escapeHtml(TIM.formatRupiah(TIM.collectHarga(d)) || "Rp0")}</strong></div>
        </section>

        <section class="block ${TIM.state.section === "foto" ? "" : "hidden-block"}" data-block="foto">
          <h3>Foto Wajib</h3>
          ${TIM.photoEditor()}
        </section>
      </div>
    </div>
  `;
};

TIM.renderReportView = function () {
  const editId = TIM.state.isDraft ? "baru" : TIM.state.current.id;
  return `
    <div class="report-toolbar no-print">
      <button class="btn" data-action="edit" data-id="${editId}">← Edit Data</button>
      <button class="btn" data-action="back">Daftar</button>
      <button class="btn primary" data-action="print">Cetak / Simpan PDF</button>
      <input id="waPhone" type="tel" placeholder="No. WhatsApp, contoh 0812..." value="${TIM.escapeHtml(TIM.state.waPhone || "")}">
      <button class="btn wa" data-action="whatsapp">Kirim WhatsApp</button>
      <button class="btn" data-action="copy-link">Salin tautan report</button>
    </div>
    <p class="photo-hint no-print">Foto di report sudah terkunci sesuai pengaturan saat isi data.</p>
    <div class="report-stage">${TIM.renderReport(TIM.state.current)}</div>
  `;
};

TIM.render = function () {
  const app = TIM.$("#app");
  document.body.classList.toggle("report-mode", TIM.state.view === "report");
  if (TIM.state.view === "dashboard") app.innerHTML = TIM.renderDashboard();
  if (TIM.state.view === "edit") app.innerHTML = TIM.renderEditor();
  if (TIM.state.view === "report") app.innerHTML = TIM.renderReportView();
  TIM.bind();
  TIM.bindPhotoInteract();
};

TIM.bind = function () {
  const search = TIM.$("#search");
  if (search) {
    search.addEventListener("input", (e) => {
      TIM.state.query = e.target.value;
      TIM.render();
      const again = TIM.$("#search");
      if (again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    });
  }

  TIM.$$("[data-action]").forEach((el) => {
    el.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const action = el.dataset.action;
      if (action === "new") TIM.createNew();
      if (action === "edit") TIM.navigate("/edit/" + el.dataset.id);
      if (action === "report") TIM.navigate("/report/" + el.dataset.id);
      if (action === "delete") TIM.removeInspection(el.dataset.id);
      if (action === "back") TIM.leaveEditor();
      if (action === "save") await TIM.saveCurrent();
      if (action === "preview") {
        const saved = await TIM.saveCurrent(true);
        if (saved) TIM.navigate("/report/" + TIM.state.current.id);
      }
      if (action === "duplicate") {
        const saved = await TIM.saveCurrent(true);
        if (saved) TIM.duplicateCurrent();
      }
      if (action === "print") TIM.downloadColoredPdf();
      if (action === "whatsapp") TIM.shareWhatsApp();
      if (action === "copy-link") TIM.copyReportLink();
      if (action === "section") {
        TIM.collectForm();
        TIM.state.section = el.dataset.section;
        TIM.render();
      }
      if (action === "add-row") TIM.addRow(el.dataset.rowGroup);
      if (action === "remove-row") TIM.removeRow(el.dataset.rowGroup, Number(el.dataset.index));
      if (action === "clear-photo") TIM.clearPhoto(el.dataset.key);
      if (action === "clear-row-photo") TIM.clearRowPhoto(el.dataset.rowGroup, Number(el.dataset.index), el.dataset.photoField);
      if (action === "zoom-in") TIM.nudgeZoom(el, 0.25);
      if (action === "zoom-out") TIM.nudgeZoom(el, -0.25);
    });
  });

  TIM.$$("[data-field], [data-col]").forEach((el) => {
    el.addEventListener("input", TIM.markDirty);
    el.addEventListener("change", TIM.markDirty);
  });

  TIM.$$("[data-photo]").forEach((el) => {
    el.addEventListener("change", (e) => TIM.onPhoto(el.dataset.photo, e.target.files[0]));
  });

  TIM.$$("[data-row-photo]").forEach((el) => {
    el.addEventListener("change", (e) => TIM.onRowPhoto(el.dataset.rowPhoto, Number(el.dataset.index), el.dataset.photoField, e.target.files[0]));
  });

  const waPhone = TIM.$("#waPhone");
  if (waPhone) {
    waPhone.addEventListener("input", (e) => {
      TIM.state.waPhone = e.target.value;
    });
  }
};

TIM.boot = async function () {
  const app = TIM.$("#app");
  app.innerHTML = "<p>Memuat aplikasi inspeksi...</p>";
  try {
    await TIM.ensureSeed();
    const apply = async () => {
      const route = TIM.route();
      if (route.view === "edit") await TIM.openEditor(route.id);
      else if (route.view === "report") await TIM.openReport(route.id);
      else await TIM.loadDashboard();
    };
    window.addEventListener("hashchange", apply);
    window.addEventListener("beforeunload", (e) => {
      if (TIM.state.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    await apply();
  } catch (err) {
    app.innerHTML = "<p>Aplikasi gagal dimuat: " + TIM.escapeHtml(err && err.message ? err.message : String(err)) + "</p>";
    console.error(err);
  }
};

window.addEventListener("error", function (event) {
  const app = document.getElementById("app");
  if (app && !app.innerHTML.trim()) {
    app.innerHTML = "<p>Aplikasi gagal dimuat: " + (event.message || "kesalahan JavaScript") + "</p>";
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", TIM.boot);
} else {
  TIM.boot();
}
