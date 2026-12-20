window.TIM = window.TIM || {};

TIM.state = {
  view: "dashboard",
  inspections: [],
  current: null,
  query: "",
  section: "detail",
  dirty: false,
  isDraft: false,
  waPhone: ""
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

TIM.loadDashboard = async function () {
  await TIM.cleanupBlankInspections();
  TIM.state.inspections = await TIM.getAllInspections();
  TIM.state.view = "dashboard";
  TIM.state.isDraft = false;
  TIM.render();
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
    const rows = [];
    TIM.$$(`tr[data-row-group="${group}"]`).forEach((tr) => {
      const row = {};
      tr.querySelectorAll("[data-col]").forEach((el) => {
        row[el.dataset.col] = el.value;
      });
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
  TIM.state.current.photoFocus[key] = { x: 50, y: 50 };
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

TIM.setPhotoFocus = function (key, x, y) {
  if (!TIM.state.current) return;
  TIM.state.current.photoFocus = TIM.state.current.photoFocus || {};
  TIM.state.current.photoFocus[key] = {
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y))
  };
};

TIM.bindPhotoDrag = function () {
  TIM.$$(".photo-frame[data-photo-key]").forEach((frame) => {
    const key = frame.dataset.photoKey;
    if (!key) return;
    frame.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const img = frame.querySelector("img");
      if (!img) return;
      const start = TIM.photoFocusOf(TIM.state.current, key);
      const originX = e.clientX;
      const originY = e.clientY;
      frame.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const dx = ((ev.clientX - originX) / frame.clientWidth) * 100;
        const dy = ((ev.clientY - originY) / frame.clientHeight) * 100;
        const nextX = start.x - dx;
        const nextY = start.y - dy;
        TIM.setPhotoFocus(key, nextX, nextY);
        img.style.objectPosition = TIM.state.current.photoFocus[key].x + "% " + TIM.state.current.photoFocus[key].y + "%";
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
    "Total Estimasi: " + (TIM.formatRupiah(TIM.collectHarga(inspection)) || "Rp0")
  ].join("\n");
};

TIM.renderReportCanvas = async function () {
  const sheet = TIM.$(".sheet");
  if (!sheet) throw new Error("Report belum tampil");
  await TIM.waitForImages(sheet);
  return html2canvas(sheet, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff"
  });
};

TIM.buildPdfFromCanvas = function (canvas) {
  const img = canvas.toDataURL("image/jpeg", 0.92);
  const pdf = new window.jspdf.jsPDF("p", "mm", "a4");
  const pageWidth = 210;
  const pageHeight = 297;
  const imgHeight = (canvas.height * pageWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;
  pdf.addImage(img, "JPEG", 0, position, pageWidth, imgHeight);
  heightLeft -= pageHeight;
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(img, "JPEG", 0, position, pageWidth, imgHeight);
    heightLeft -= pageHeight;
  }
  return pdf.output("blob");
};

TIM.buildPdfBlob = async function () {
  const canvas = await TIM.renderReportCanvas();
  return TIM.buildPdfFromCanvas(canvas);
};

TIM.canvasToJpegBlob = function (canvas) {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.86));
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
    const canvas = await TIM.renderReportCanvas();
    const blob = TIM.buildPdfFromCanvas(canvas);
    TIM.downloadBlob(blob, TIM.reportFileName(TIM.state.current));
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
    const canvas = await TIM.renderReportCanvas();
    const pdfBlob = TIM.buildPdfFromCanvas(canvas);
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
      TIM.toast("Aplikasi WhatsApp dibuka. File PDF ada sebagai tautan di pesan.", "success");
      return;
    }

    TIM.downloadBlob(pdfBlob, filename);
    TIM.openWhatsAppChat(phone, text);
    TIM.toast("Aplikasi WhatsApp dibuka. Lampirkan PDF yang baru diunduh.", "success");
  } catch (err) {
    TIM.toast("Gagal membuat PDF: " + (err && err.message ? err.message : err), "error");
  }
};

TIM.renderDashboard = function () {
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

TIM.rowTable = function (group, columns, lists = {}) {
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
    const focus = TIM.photoFocusOf(TIM.state.current, slot.key);
    return `
    <article class="photo-card">
      <div class="photo-label-bar">${TIM.escapeHtml(slot.label)}</div>
      <div class="photo-preview">${photos[slot.key]
        ? `<div class="photo-frame" data-photo-key="${slot.key}"><img src="${photos[slot.key]}" alt="${TIM.escapeHtml(slot.label)}" draggable="false" style="object-position:${focus.x}% ${focus.y}%"></div>`
        : `<em>Unggah foto</em>`}</div>
      <div class="photo-actions">
        <label class="btn file-btn">Pilih Foto<input type="file" accept="image/*" data-photo="${slot.key}"></label>
        ${photos[slot.key] ? `<button type="button" class="btn danger" data-action="clear-photo" data-key="${slot.key}">Hapus</button>` : ""}
      </div>
      ${photos[slot.key] ? `<p class="photo-hint">Geser foto</p>` : ""}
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
            { key: "presentase", label: "Presentase", list: TIM.LISTS.presentase },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Interior</h3>
          ${TIM.rowTable("interior", [
            { key: "part", label: "Part", list: TIM.LISTS.interior },
            { key: "presentase", label: "Presentase", list: TIM.LISTS.presentase },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Eksterior</h3>
          ${TIM.rowTable("eksterior", [
            { key: "part", label: "Part", list: TIM.LISTS.eksterior },
            { key: "paintScanner", label: "Paint Scanner" },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Ban, Kaki-kaki, dan Velg</h3>
          ${TIM.rowTable("kakiKaki", [
            { key: "part", label: "Part", list: TIM.LISTS.kakiKaki },
            { key: "presentase", label: "Presentase", list: TIM.LISTS.presentase },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Mesin, Transmisi, dan Gardan</h3>
          ${TIM.rowTable("mesin", [
            { key: "part", label: "Part", list: TIM.LISTS.mesin },
            { key: "presentase", label: "Presentase", list: TIM.LISTS.presentase },
            { key: "harga", label: "Harga" },
            { key: "kondisi", label: "Kondisi", area: true }
          ])}
          <h3>Performa Kendaraan</h3>
          ${TIM.rowTable("performa", [
            { key: "part", label: "Part", list: TIM.LISTS.performa },
            { key: "presentase", label: "Presentase", list: TIM.LISTS.presentase },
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
    </div>
    <p class="photo-hint no-print">Geser foto di laporan untuk mengatur bagian yang tampil di kolom.</p>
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
  TIM.bindPhotoDrag();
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
      if (action === "section") {
        TIM.collectForm();
        TIM.state.section = el.dataset.section;
        TIM.render();
      }
      if (action === "add-row") TIM.addRow(el.dataset.rowGroup);
      if (action === "remove-row") TIM.removeRow(el.dataset.rowGroup, Number(el.dataset.index));
      if (action === "clear-photo") TIM.clearPhoto(el.dataset.key);
    });
  });

  TIM.$$("[data-field], [data-col]").forEach((el) => {
    el.addEventListener("input", TIM.markDirty);
    el.addEventListener("change", TIM.markDirty);
  });

  TIM.$$("[data-photo]").forEach((el) => {
    el.addEventListener("change", (e) => TIM.onPhoto(el.dataset.photo, e.target.files[0]));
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
