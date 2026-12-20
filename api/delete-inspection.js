const { del, list, readIndex, writeIndex } = require("../lib/store");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const id = String((req.body && req.body.id) || "").replace(/[^\w\-]/g, "");
    if (!id) {
      res.status(400).json({ error: "ID kosong" });
      return;
    }
    const { blobs } = await list({ prefix: "inspections/" + id, limit: 20 });
    await Promise.all((blobs || []).map((blob) => del(blob.url)));
    const index = await readIndex();
    index.items = (index.items || []).filter((row) => row.id !== id);
    await writeIndex(index);
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : String(err) });
  }
};
