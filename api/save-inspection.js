const { writeJson, readIndex, writeIndex, summary } = require("../lib/store");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const item = req.body;
    if (!item || !item.id) {
      res.status(400).json({ error: "Data inspeksi tidak valid" });
      return;
    }
    await writeJson("inspections/" + item.id + ".json", item);
    const index = await readIndex();
    index.items = (index.items || []).filter((row) => row.id !== item.id);
    index.items.unshift(summary(item));
    await writeIndex(index);
    res.status(200).json({ ok: true, id: item.id });
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : String(err) });
  }
};
