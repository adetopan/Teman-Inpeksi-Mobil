window.TIM = window.TIM || {};

TIM.LISTS = {
  grade: ["A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D"],
  lokasi: ["Jakarta Selatan", "Jakarta Timur", "Jakarta Barat", "Jakarta Utara", "Depok", "Bogor", "Tanggerang", "Tanggerang Selatan"],
  bahanBakar: ["Bensin", "Solar", "Listrik", "Gas"],
  warna: ["Hitam", "Putih", "Abu-Abu", "Silver", "Orange", "Hijau", "Biru", "Kuning", "Merah", "Pink", "Ungu", "Krem", "Coklat", "Emas"],
  penggerak: ["Penggerak Depan", "Penggerak Belakang", "4X4", "AWD"],
  body: ["Sedan", "Jeep", "Minibus", "Pick Up", "Double Cabin", "Van", "Light Truck/Delvan", "Mobil Barang"],
  transmisi: ["AUTO MATIC TRANSMISSION", "MANUAL TRANSMISSION"],
  pintu: ["4 dan Bagasi", "3 Dan Bagasi", "2 Dan Bagasi"],
  kepemilikan: ["Orang", "PT", "CV", "Koperasi", "Yayasan"],
  pemilik: ["1", "2 Balik Nama", "2 Belum Balik Nama", "3", "Tidak Terdetksi"],
  bpkb: ["Ada", "Tidak Ada", "Tidak Di Berikan", "Di Kirim By Foto", "Leasing", "Hilang"],
  dokumen: ["Ada", "Tidak Ada", "Tidak Di Berikan", "Di Kirim By Foto"],
  rangkaStatus: ["Aman", "Tidak Terjangkau"],
  rangkaTemuan: ["Penyok", "Ex Tabrak", "Kriting", "Repair", "Karat Oksidasi"],
  presentase: ["100%", "90%", "80%", "70%", "60%", "50%", "40%", "30%", "20%", "10%"],
  fitur: ["Kisi Kisi AC", "Head Unit", "Camera Mundur", "Sensor Parkir", "Tombol Knop AC", "Speed Blower", "Suhu AC", "Lampu Plafon", "Wiper", "Air Wahser", "Klakson", "Lampu Hazard", "Lampu Sein", "Lampu Kecil", "Lampu Utama", "Lampu Jauh", "Lampu Poglamp", "Lampu Rem", "Lampu Mundur", "Lampu Plat Nomer", "Power Window FR", "Power Window FL", "Power Window RR", "Power Window RL", "Lock Power Window", "Central Lock", "Motor Miror Kanan", "Motor Miror Kiri", "Retrack Spion", "Tombol Steer", "Jok Electric Kanan", "Jok Electric Kiri", "Panoramic", "Sun Roof", "Sleeding Door", "Power Back Door", "Headrest Monitor", "Monitor Plafon"],
  interior: ["Dasboard", "Steer", "Sunvisor", "Laci/Box", "Tuas Presneling", "Doortrim", "Plafon", "Kolong Dasboard", "Kolong Pedal", "Seat Bealt", "Kursi Pengemudi", "Kursi Depan Kiri", "Kursi Tengah Kanan Kiri", "Kursi Belakang Kanan Kiri", "Karpet Dasar", "Bagasi Belakang", "Cup Holder"],
  eksterior: ["Bumper Depan", "Fender Depan Kanan", "Pintu Depan Kanan", "Pintu Belakang Kanan", "Fender Belakang Kanan", "Atap", "Pintu Bagasi", "Fender Belakang Kiri", "Pintu Belakang Kiri", "Pintu Depan Kiri", "Fender Depan Kiri", "Bumper Belakang", "Grill", "Kap Mesin", "Spion Kanan Kiri", "List Plang Kanan Kiri", "Headlamp Kanan Kiri", "StopLamp Kanan Kiri"],
  kakiKaki: ["Shock Depan", "Link Stabil", "Ball Joint", "Tie Rod", "Long Tie Rod", "Bushing Arm", "Support Shock", "Ban Depan Kanan", "Ban Depan Kiri", "Ban Belakang Kanan", "Ban Belakang Kiri", "Velg", "Kampas Rem Depan", "Kampas Rem Belakang", "Shock Belakang", "Stelan Chamber", "Stelan Caster", "Booth As Roda", "Kondisi Ban", "Kondisi Kaki Kaki", "Rack Steer"],
  mesin: ["Minyak Rem", "Master Rem", "Sistem Rem", "Engine Mounting", "V Belt", "Pulley Idle Bearing", "Tensioner Bearing", "Pulley Ckrankshaft", "Coil Pengapian", "Selenoid VVT-i/Vtec", "Seal Camshaft", "Packing Cover Valve", "Packing Cover Timing", "Packing Cylinder Head", "Seal Ckrank Shaft Depan", "Seal Ckrank Shaft Belakang", "Packing Carter Mesin", "Packing Transmisi", "Pompa Power Steering", "Selang Power Steering", "Minyak Power Steering", "Turbo/Supercharged", "Intercooler Turbo", "Kompresor AC", "Magentic Clutch", "Selang Kompresor", "Kondensor AC", "Air Radiator", "Tutup Radiator", "Radiator", "Waterpump", "Thermostat", "Motor Fan/Viscp Fan", "T Conector Pendingin", "Altenator", "Accu/Battrei", "Selang Radiator"],
  performa: ["Perpindahan Kopling", "OLI Matic", "Hasil Test Jalan", "Lubang Oli", "Ngobos/Bocor Kompresi", "OLI Mesin", "Suara Mesin", "Getaran Mesin", "RPM Mesin", "Fungsi Rem", "Lampu Indikator", "Perpindahan Matic"],
  tabrak: ["Tabrak Depan Ringan", "Tabrak Depan Sedang", "Tabrak Depan Berat", "Tabrak Belakang", "Sundul Belakang", "Sundul Depan", "Sundul Serempet Samping", "Bukan Bekas Tabrak"],
  banjir: ["Bukan Bekas Banjir", "Bekas Banjir", "Banjir Ringan", "Bekas Trobos Genangan"],
  pajak: ["ON", "OFF", "Mepet", "Mati"]
};

TIM.RANGKA_PARTS = [
  "Penyangga Radiator Atas",
  "Penyangga Radiator Bawah",
  "Tiang Penyangga Bullhead",
  "Approne",
  "Chasis Kolong Body",
  "Chasis Cross Member",
  "Pilar A,B,C Dan Bagasi"
];

TIM.EKSTERIOR_PARTS = [
  "Bumper Depan",
  "Fender Depan Kanan",
  "Pintu Depan Kanan",
  "Pintu Belakang Kanan",
  "Fender Belakang Kanan",
  "Atap",
  "Pintu Bagasi",
  "Fender Belakang Kiri",
  "Pintu Belakang Kiri",
  "Pintu Depan Kiri",
  "Fender Depan Kiri",
  "Bumper Belakang",
  "Kap Mesin"
];

TIM.PHOTO_SLOTS = [
  { key: "fotoKendaraan", label: "Foto Kendaraan" },
  { key: "fotoDokumen", label: "Foto Dokumen" },
  { key: "rangka1", label: "Rangka 1" },
  { key: "rangka2", label: "Rangka 2" },
  { key: "rangka3", label: "Kolong Bagasi / Pilar Bagasi" },
  { key: "jok", label: "Kolong JOK" },
  { key: "pedal", label: "Kolong Pedal / Dashboard" },
  { key: "seatbelt", label: "Seat Belt / Cigarette Lighter" },
  { key: "rembesanMesin", label: "Rembesan Mesin" },
  { key: "rembesanTransmisi", label: "Rembesan Transmisi" },
  { key: "radiator", label: "Radiator" },
  { key: "spido", label: "Spido Meter" },
  { key: "scanSebelum", label: "Hasil Scan Sebelum" },
  { key: "scanSesudah", label: "Hasil Scan Sesudah" }
];

TIM.emptyRow = function (kind) {
  if (kind === "eksterior") return { part: "", paintScanner: "", paintView: { x: 50, y: 50, scale: 1 }, harga: "", kondisi: "" };
  if (kind === "rangka") return { part: "", status: "Aman", temuan: "", catatan: "" };
  return { part: "", photo: "", photoView: { x: 50, y: 50, scale: 1 }, harga: "", kondisi: "" };
};

TIM.createBlankInspection = function () {
  const today = new Date();
  return {
    id: TIM.uid(),
    createdAt: today.toISOString(),
    updatedAt: today.toISOString(),
    tanggal: today.toISOString().slice(0, 10),
    grade: "",
    platNomor: "",
    km: "",
    lokasi: "",
    bahanBakar: "Bensin",
    warna: "",
    noRangka: "",
    noMesin: "",
    penggerak: "Penggerak Depan",
    body: "Minibus",
    merk: "",
    model: "",
    tahun: "",
    tipeCc: "",
    transmisi: "AUTO MATIC TRANSMISSION",
    jumlahPintu: "4 dan Bagasi",
    kepemilikan: "Orang",
    pajakTanggal: "",
    pajakKaleng: "",
    nominalPkb: "",
    jumlahPemilik: "1",
    bpkb: "Ada",
    noBpkb: "",
    faktur: "Ada",
    nik: "Ada",
    stnk: "Ada",
    bukuManual: "Ada",
    bukuService: "Ada",
    kunciSerep: "Tidak Di Berikan",
    dongkrak: "Ada",
    tools: "Ada",
    etilang: "",
    esamsat: "",
    noStnk: "",
    akurDokumen: "Akur",
    keteranganPajak: "",
    pajakHarusBayar: "",
    rangka: TIM.RANGKA_PARTS.map((part) => ({ part, status: "Aman", temuan: "", catatan: "" })),
    fiturInterior: [TIM.emptyRow("fitur"), TIM.emptyRow("fitur")],
    interior: [TIM.emptyRow("interior")],
    eksterior: TIM.EKSTERIOR_PARTS.map((part) => ({ part, paintScanner: "", paintView: { x: 50, y: 50, scale: 1 }, harga: "", kondisi: "" })),
    kakiKaki: [TIM.emptyRow("kaki"), TIM.emptyRow("kaki"), TIM.emptyRow("kaki")],
    mesin: [TIM.emptyRow("mesin")],
    performa: [
      { part: "Hasil Test Jalan", photo: "", photoView: { x: 50, y: 50, scale: 1 }, harga: "", kondisi: "" },
      { part: "Lubang Oli", photo: "", photoView: { x: 50, y: 50, scale: 1 }, harga: "", kondisi: "" }
    ],
    kesimpulanTabrak: "Bukan Bekas Tabrak",
    kesimpulanBanjir: "Bukan Bekas Banjir",
    kesimpulanKm: "KM Secara Data Tidak Dapat di Validasi Karena Service Record pada buku service tidak tercatat",
    catatan1: "Saran Check Cooling System seperti Waterpump Dan Thermostat Karena Usia Unit sudah Mencapai waktunya Service dan Pembersihan",
    catatan2: "Khusus Transmisi Matic CVT, DCT untuk Saat ini normal Time Lag dan Shiftingnya. Tapi untuk Matic tidak bisa di prediksi usia bertahan beberapa lama. untuk menentuka usia perlu Overhaul/Bongkar kodisi Matic sedangkan Inspeksi tidak memngukinkan untuk pembongkaran",
    photos: {},
    photoFocus: {},
    billedAt: "",
    feeOwner: 0,
    feeInspector: 0
  };
};

TIM.isBlankInspection = function (item) {
  if (!item) return true;
  const photos = item.photos || {};
  const hasPhoto = Object.keys(photos).some((key) => photos[key]);
  return !String(item.platNomor || "").trim()
    && !String(item.merk || "").trim()
    && !String(item.model || "").trim()
    && !String(item.noRangka || "").trim()
    && !hasPhoto;
};

TIM.isPhotoSrc = function (value) {
  const src = String(value || "");
  return src.startsWith("data:image") || src.startsWith("blob:") || src.startsWith("http") || src.startsWith("assets/");
};

TIM.normalizePhotoView = function (view) {
  const x = view && view.x != null ? Number(view.x) : 50;
  const y = view && view.y != null ? Number(view.y) : 50;
  const scale = view && view.scale != null ? Number(view.scale) : 1;
  return {
    x: Math.max(0, Math.min(100, Number.isFinite(x) ? x : 50)),
    y: Math.max(0, Math.min(100, Number.isFinite(y) ? y : 50)),
    scale: Math.max(1, Math.min(4, Number.isFinite(scale) ? scale : 1))
  };
};

TIM.photoViewOf = function (inspection, key, rowView) {
  if (rowView) return TIM.normalizePhotoView(rowView);
  const focus = inspection && inspection.photoFocus && inspection.photoFocus[key];
  return TIM.normalizePhotoView(focus);
};

TIM.photoFocusOf = function (inspection, key) {
  return TIM.photoViewOf(inspection, key);
};

TIM.photoTransformStyle = function (view) {
  const v = TIM.normalizePhotoView(view);
  return "object-position:" + v.x + "% " + v.y + "%;transform:scale(" + v.scale + ");transform-origin:" + v.x + "% " + v.y + "%;";
};

TIM.uid = function () {
  return "insp_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
};

TIM.parseNumber = function (value) {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return value;
  const cleaned = String(value).replace(/[Rp\s.]/gi, "").replace(",", ".");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
};

TIM.formatRupiah = function (value) {
  const num = TIM.parseNumber(value);
  if (!num) return value ? String(value) : "";
  return "Rp" + Math.round(num).toLocaleString("id-ID");
};

TIM.formatKm = function (value) {
  if (value === null || value === undefined || value === "") return "";
  const raw = String(value).replace(/km/gi, "").trim();
  const num = TIM.parseNumber(raw);
  if (!num) return String(value);
  return Math.round(num).toLocaleString("id-ID");
};

TIM.formatPercent = function (value) {
  if (value === null || value === undefined || value === "") return "";
  const str = String(value).trim();
  if (str.endsWith("%")) return str;
  const num = Number(str);
  if (Number.isFinite(num) && num <= 1) return Math.round(num * 100) + "%";
  if (Number.isFinite(num)) return Math.round(num) + "%";
  return str;
};

TIM.formatDateId = function (iso) {
  if (!iso) return "";
  const date = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, "-");
};

TIM.formatTanggalLaporan = function (iso) {
  if (!iso) return "";
  const date = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  if (Number.isNaN(date.getTime())) return iso;
  const hari = date.toLocaleDateString("id-ID", { weekday: "long" });
  const tanggal = date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  return hari.charAt(0).toUpperCase() + hari.slice(1) + " " + tanggal;
};

TIM.collectHarga = function (inspection) {
  const groups = ["fiturInterior", "interior", "eksterior", "kakiKaki", "mesin", "performa"];
  let total = TIM.parseNumber(inspection.pajakHarusBayar);
  groups.forEach((key) => {
    (inspection[key] || []).forEach((row) => {
      total += TIM.parseNumber(row.harga);
    });
  });
  return total;
};

TIM.inspectionTitle = function (inspection) {
  const parts = [inspection.merk, inspection.model, inspection.tahun, inspection.platNomor].filter(Boolean);
  return parts.join(" ") || "Inspeksi Baru";
};

TIM.sampleInspection = function () {
  const data = TIM.createBlankInspection();
  Object.assign(data, {
    id: "sample_livina_2015",
    tanggal: "2026-12-19",
    grade: "B-",
    platNomor: "B 2051 SKX",
    km: "106656",
    lokasi: "Bogor",
    bahanBakar: "Bensin",
    warna: "Silver",
    noRangka: "MHBG3CG1CFJ035767",
    noMesin: "HR15724990T",
    penggerak: "Penggerak Depan",
    body: "Minibus",
    merk: "Nissan",
    model: "Grand Livina",
    tahun: "2015",
    tipeCc: "1.5 SV",
    transmisi: "AUTO MATIC TRANSMISSION",
    jumlahPintu: "4 dan Bagasi",
    kepemilikan: "Orang",
    pajakTanggal: "2026-08-20",
    pajakKaleng: "Kaleng 2026",
    nominalPkb: "2541000",
    jumlahPemilik: "1",
    bpkb: "Ada",
    noBpkb: "M-09023702",
    faktur: "Ada",
    nik: "Ada",
    stnk: "Ada",
    bukuManual: "Ada",
    bukuService: "Ada",
    kunciSerep: "Tidak Di Berikan",
    dongkrak: "Ada",
    tools: "Ada",
    etilang: "Data Tidak Di Temukan",
    esamsat: "Di Blokir ( Wajib BBN )",
    noStnk: "15047122.D",
    akurDokumen: "Akur",
    keteranganPajak: "OFF",
    pajakHarusBayar: "2684000",
    rangka: [
      { part: "Penyangga Radiator Atas", status: "Aman", temuan: "", catatan: "" },
      { part: "Penyangga Radiator Bawah", status: "Aman", temuan: "Penyok", catatan: "Ex Sundul belakang" },
      { part: "Tiang Penyangga Bullhead", status: "Aman", temuan: "", catatan: "" },
      { part: "Approne", status: "Aman", temuan: "", catatan: "" },
      { part: "Chasis Kolong Body", status: "Aman", temuan: "", catatan: "" },
      { part: "Chasis Cross Member", status: "Aman", temuan: "", catatan: "" },
      { part: "Pilar A,B,C Dan Bagasi", status: "Aman", temuan: "", catatan: "" }
    ],
    fiturInterior: [
      { part: "Lampu Plat Nomer", presentase: "", harga: "", kondisi: "Kedip Sebelah" },
      { part: "Monitor Plafon", presentase: "", harga: "", kondisi: "Tidak rapat di double tip" }
    ],
    interior: [
      { part: "Kursi Tengah Kanan Kiri", presentase: "", harga: "", kondisi: "Sedikit Kotor" }
    ],
    eksterior: [
      { part: "Bumper Depan", paintScanner: "-", harga: "", kondisi: "Baret dalam" },
      { part: "Fender Depan Kanan", paintScanner: "0,11 mm", harga: "", kondisi: "" },
      { part: "Pintu Depan Kanan", paintScanner: "0,12 mm", harga: "", kondisi: "" },
      { part: "Pintu Belakang Kanan", paintScanner: "0,57 mm", harga: "", kondisi: "Ex repaint sebagian" },
      { part: "Fender Belakang Kanan", paintScanner: "0,87 mm", harga: "", kondisi: "Dempulan sebagian cat kurang rapih" },
      { part: "Atap", paintScanner: "0,13 mm", harga: "", kondisi: "" },
      { part: "Pintu Bagasi", paintScanner: "1,34 mm", harga: "", kondisi: "Dempulan Sebagian , Sealent bagasi belakang retak sedikit bekas sundul" },
      { part: "Fender Belakang Kiri", paintScanner: "0,14 mm", harga: "", kondisi: "Baret" },
      { part: "Pintu Belakang Kiri", paintScanner: "0,14 mm", harga: "", kondisi: "" },
      { part: "Pintu Depan Kiri", paintScanner: "0,13 mm", harga: "", kondisi: "Penyok lesung 2 titik" },
      { part: "Fender Depan Kiri", paintScanner: "0,14 mm", harga: "", kondisi: "" },
      { part: "Bumper Belakang", paintScanner: "-", harga: "", kondisi: "Retak" },
      { part: "Kap Mesin", paintScanner: "0,14 mm", harga: "", kondisi: "" }
    ],
    kakiKaki: [
      { part: "Kondisi Ban", presentase: "90%", harga: "", kondisi: "Kode Produksi 2024 All" },
      { part: "Kondisi Kaki Kaki", presentase: "80%", harga: "", kondisi: "Secara Visual tidak ada yang pecah karetnya" },
      { part: "Kampas Rem Depan", presentase: "60%", harga: "", kondisi: "masih bisa pakai" }
    ],
    mesin: [
      { part: "Packing Cover Timing", presentase: "70%", harga: "", kondisi: "Mulai basah masih bisa pakai" }
    ],
    performa: [
      { part: "Hasil Test Jalan", presentase: "", harga: "", kondisi: "Maju Mundur Di Lokasi" },
      { part: "Lubang Oli", presentase: "", harga: "3500000", kondisi: "Sedikit berkerak untuk saat ini pompa oli masih bekerja dengan baik, namun untuk jangka panjang tidak bisa di prediksi beberapa lama" }
    ],
    kesimpulanTabrak: "Bukan Bekas Tabrak",
    kesimpulanBanjir: "Bukan Bekas Banjir",
    kesimpulanKm: "KM Secara Data Tidak Dapat di Validasi Karena Service Record pada buku service tidak tercatat",
    photos: {
      fotoKendaraan: "assets/sample/foto-kendaraan.jpg",
      fotoDokumen: "assets/sample/foto-dokumen.jpg",
      rangka1: "assets/sample/rangka-1.jpg",
      rangka2: "assets/sample/rangka-2.jpg",
      rangka3: "assets/sample/rangka-3.jpg",
      jok: "assets/sample/jok.jpg",
      pedal: "assets/sample/pedal.jpg",
      seatbelt: "assets/sample/seatbelt.jpg",
      rembesanMesin: "assets/sample/rembesan-mesin.jpg",
      rembesanTransmisi: "assets/sample/rembesan-transmisi.jpg",
      radiator: "assets/sample/radiator.jpg",
      spido: "assets/sample/spido.jpg",
      scanSebelum: "assets/sample/scan-sebelum.jpg",
      scanSesudah: "assets/sample/scan-sesudah.jpg"
    }
  });
  return data;
};
