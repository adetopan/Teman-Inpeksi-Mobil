const { readByPrefix } = require("../lib/store");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const id = String((req.query && req.query.id) || "").replace(/[^\w\-]/g, "");
    if (!id) {
      res.status(400).json({ error: "ID kosong" });
      return;
    }
    const item = await readByPrefix("inspections/" + id + ".json");
    if (!item) {
      res.status(404).json({ error: "Tidak ditemukan" });
      return;
    }
    res.status(200).json(item);
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : String(err) });
  }
};
