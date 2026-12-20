window.TIM = window.TIM || {};

TIM.escapeHtml = function (value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

TIM.photoSrc = function (inspection, key) {
  const src = (inspection.photos && inspection.photos[key]) || "";
  if (!src) return "";
  try {
    return new URL(src, window.location.href).href;
  } catch (err) {
    return src;
  }
};

TIM.photoCell = function (src, alt, key, inspection) {
  if (!src) return `<div class="photo-empty">${TIM.escapeHtml(alt || "Foto")}</div>`;
  const focus = TIM.photoFocusOf(inspection, key);
  return `<div class="photo-frame" data-photo-key="${TIM.escapeHtml(key || "")}">
    <img src="${src}" alt="${TIM.escapeHtml(alt || "")}" draggable="false" style="object-position:${focus.x}% ${focus.y}%">
  </div>`;
};

TIM.renderFindingRows = function (rows, kind) {
  const filled = (rows || []).filter((row) => row.part || row.kondisi || row.harga || row.presentase || row.paintScanner);
  if (!filled.length) {
    return `<tr><td class="label"></td><td class="value"></td><td class="value"></td><td class="note"></td></tr>`;
  }
  return filled.map((row) => {
    const mid = kind === "eksterior" ? row.paintScanner : TIM.formatPercent(row.presentase);
    return `<tr>
      <td class="label">${TIM.escapeHtml(row.part)}</td>
      <td class="value">${TIM.escapeHtml(mid)}</td>
      <td class="value">${row.harga ? TIM.escapeHtml(TIM.formatRupiah(row.harga)) : ""}</td>
      <td class="note">${TIM.escapeHtml(row.kondisi)}</td>
    </tr>`;
  }).join("");
};

TIM.findingTable = function (title, rows, kind, midLabel) {
  return `
    <table class="grid four">
      <tr><td class="section" colspan="4">${title}</td></tr>
      <tr>
        <td class="colhead">Part</td>
        <td class="colhead">${midLabel}</td>
        <td class="colhead">Harga</td>
        <td class="colhead">Kondisi</td>
      </tr>
      ${TIM.renderFindingRows(rows, kind)}
    </table>`;
};

TIM.renderReport = function (inspection) {
  const total = TIM.collectHarga(inspection);
  const detailRows = [
    ["KM (Jarak Tempuh)", TIM.formatKm(inspection.km)],
    ["Lokasi", inspection.lokasi],
    ["Tipe Bahan Bakar", inspection.bahanBakar],
    ["Warna Kendaraan", inspection.warna],
    ["No Rangka", inspection.noRangka],
    ["No Mesin", inspection.noMesin],
    ["Tipe Penggerak", inspection.penggerak],
    ["Tipe Body", inspection.body],
    ["Merk", inspection.merk],
    ["Model", inspection.model],
    ["Tahun", inspection.tahun],
    ["Tipe/CC", inspection.tipeCc],
    ["Transmisi", inspection.transmisi],
    ["Jumlah Pintu", inspection.jumlahPintu]
  ];
  const dokumenRows = [
    ["Nominal PKB", inspection.nominalPkb ? TIM.formatRupiah(inspection.nominalPkb) : ""],
    ["Jumlah Pemilik", inspection.jumlahPemilik],
    ["BPKB", inspection.bpkb],
    ["NO BPKB", inspection.noBpkb],
    ["Faktur", inspection.faktur],
    ["Nik", inspection.nik],
    ["STNK", inspection.stnk],
    ["Buku Manual", inspection.bukuManual],
    ["Buku Service", inspection.bukuService],
    ["Kunci Serep", inspection.kunciSerep],
    ["Dongkrak", inspection.dongkrak],
    ["Tools", inspection.tools],
    ["ETilang", inspection.etilang],
    ["E-samsat", inspection.esamsat],
    ["No STNK", inspection.noStnk],
    ["Akur Antar Dokumen", inspection.akurDokumen]
  ];

  return `
  <article class="sheet">
    <div class="side left"></div>
    <div class="side right"></div>
    <header class="report-head">
      <div class="logo-cell"><img src="assets/logo.png" alt="TIM Teman Inspeksi Mobil"></div>
      <div class="head-main">
        <div class="tanggal">Tanggal : ${TIM.escapeHtml(TIM.formatTanggalLaporan(inspection.tanggal))}</div>
        <div class="title">Report Inspeksi</div>
      </div>
    </header>

    <table class="grid detail">
      <tr>
        <td class="section" colspan="2">Detail Mobil</td>
        <td class="section">Grade</td>
        <td class="grade">${TIM.escapeHtml(inspection.grade)}</td>
      </tr>
      <tr>
        <td class="label">Plat Nomor</td>
        <td class="value">${TIM.escapeHtml(inspection.platNomor)}</td>
        <td class="photo-title" colspan="2">Foto Kendaraan</td>
      </tr>
      ${detailRows.map((item, idx) => `
        <tr>
          <td class="label">${item[0]}</td>
          <td class="value">${TIM.escapeHtml(item[1])}</td>
          ${idx === 0 ? `<td class="photo-box" colspan="2" rowspan="14">${TIM.photoCell(TIM.photoSrc(inspection, "fotoKendaraan"), "Foto Kendaraan", "fotoKendaraan", inspection)}</td>` : ""}
        </tr>
      `).join("")}
    </table>

    <table class="grid dokumen">
      <tr><td class="section" colspan="4">Dokumen</td></tr>
      <tr>
        <td class="label">Kepemilikan</td>
        <td class="value" colspan="2">${TIM.escapeHtml(inspection.kepemilikan)}</td>
        <td class="photo-title">Foto Dokumen</td>
      </tr>
      <tr>
        <td class="label">Pajak (Bulan/Tahun)</td>
        <td class="value">${TIM.escapeHtml(TIM.formatDateId(inspection.pajakTanggal))}</td>
        <td class="value">${TIM.escapeHtml(inspection.pajakKaleng)}</td>
        <td class="photo-box" rowspan="17">${TIM.photoCell(TIM.photoSrc(inspection, "fotoDokumen"), "Foto Dokumen", "fotoDokumen", inspection)}</td>
      </tr>
      ${dokumenRows.map((item) => `
        <tr>
          <td class="label">${item[0]}</td>
          <td class="value" colspan="2">${TIM.escapeHtml(item[1])}</td>
        </tr>
      `).join("")}
      <tr>
        <td class="label">Keterangan Pajak</td>
        <td class="value">${TIM.escapeHtml(inspection.keteranganPajak)}</td>
        <td class="value">${inspection.pajakHarusBayar ? TIM.escapeHtml(TIM.formatRupiah(inspection.pajakHarusBayar)) : ""}</td>
        <td class="note">( +- Yang Harus Di Bayar )</td>
      </tr>
    </table>

    <table class="grid four">
      <tr><td class="section" colspan="4">Rangka Kendaraan</td></tr>
      ${(inspection.rangka || []).map((row) => `
        <tr>
          <td class="label">${TIM.escapeHtml(row.part)}</td>
          <td class="safe">${TIM.escapeHtml(row.status)}</td>
          <td class="warn">${TIM.escapeHtml(row.temuan)}</td>
          <td class="note">${TIM.escapeHtml(row.catatan)}</td>
        </tr>
      `).join("")}
    </table>

    ${TIM.findingTable("FITUR INTERIOR", inspection.fiturInterior, "std", "Presentase")}
    ${TIM.findingTable("INTERIOR", inspection.interior, "std", "Presentase")}
    ${TIM.findingTable("Eksterior", inspection.eksterior, "eksterior", "Paint Scanner")}
    ${TIM.findingTable("Ban Kaki kaki Dan Velg", inspection.kakiKaki, "std", "Presentase")}
    ${TIM.findingTable("Mesin, Transmisi, Dan Gardan", inspection.mesin, "std", "Presentase")}
    ${TIM.findingTable("Performa Kendaraan", inspection.performa, "std", "Presentase")}

    <table class="grid kesimpulan">
      <tr>
        <td class="concl-head">Kesimpulan</td>
        <td class="concl-head">Total Estimasi</td>
        <td class="concl-head">Catatan Khusus</td>
      </tr>
      <tr>
        <td class="concl">${TIM.escapeHtml(inspection.kesimpulanTabrak)}</td>
        <td class="total" rowspan="3">${total ? TIM.escapeHtml(TIM.formatRupiah(total)) : ""}</td>
        <td class="special">${TIM.escapeHtml(inspection.catatan1)}</td>
      </tr>
      <tr>
        <td class="concl">${TIM.escapeHtml(inspection.kesimpulanBanjir)}</td>
        <td class="special">${TIM.escapeHtml(inspection.catatan2)}</td>
      </tr>
      <tr>
        <td class="concl">${TIM.escapeHtml(inspection.kesimpulanKm)}</td>
        <td class="value"></td>
      </tr>
    </table>

    <table class="grid photos">
      <tr><td class="photo-banner" colspan="4">Foto Wajib Tabrak, Banjir, Mesin, Transmisi, Kelistrikan</td></tr>
      <tr>
        <td class="photo-label">Rangka</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "rangka1"), "Rangka", "rangka1", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "rangka2"), "Rangka", "rangka2", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "rangka3"), "Kolong Bagasi / Pilar Bagasi", "rangka3", inspection)}</td>
      </tr>
      <tr>
        <td class="photo-label">Kolong Jok Pedal, Seatbelt</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "jok"), "Kolong JOK", "jok", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "pedal"), "Kolong Pedal / Dashboard", "pedal", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "seatbelt"), "Seat Belt", "seatbelt", inspection)}</td>
      </tr>
      <tr>
        <td class="photo-label">Area Mesin Transmisi</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "rembesanMesin"), "Rembesan Mesin", "rembesanMesin", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "rembesanTransmisi"), "Rembesan Transmisi", "rembesanTransmisi", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "radiator"), "Radiator", "radiator", inspection)}</td>
      </tr>
      <tr>
        <td class="photo-label">Kelistrikan/Scan Ecu OBD</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "spido"), "Spido Meter", "spido", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "scanSebelum"), "Hasil Scan Sebelum", "scanSebelum", inspection)}</td>
        <td class="photo-slot">${TIM.photoCell(TIM.photoSrc(inspection, "scanSesudah"), "Hasil Scan Sesudah", "scanSesudah", inspection)}</td>
      </tr>
    </table>
  </article>`;
};

TIM.waitForImages = function (root) {
  const images = Array.from((root || document).querySelectorAll("img"));
  return Promise.all(images.map((img) => {
    if (img.complete) return Promise.resolve();
    return new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });
  }));
};
