const { readByPrefix, writeJson } = require("../lib/store");

async function readLedger() {
  const data = await readByPrefix("meta/billing.json");
  if (data && Array.isArray(data.entries)) return data;
  return { entries: [] };
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const ledger = await readLedger();
      const owner = ledger.entries.reduce((sum, row) => sum + Number(row.feeOwner || 0), 0);
      const inspector = ledger.entries.reduce((sum, row) => sum + Number(row.feeInspector || 0), 0);
      res.status(200).json({
        entries: ledger.entries,
        count: ledger.entries.length,
        feeOwner: owner,
        feeInspector: inspector,
        feeTotal: owner + inspector
      });
      return;
    }
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }
    const body = req.body || {};
    if (!body.id) {
      res.status(400).json({ error: "ID kosong" });
      return;
    }
    const ledger = await readLedger();
    if (ledger.entries.some((row) => row.id === body.id)) {
      res.status(200).json({ ok: true, duplicate: true });
      return;
    }
    ledger.entries.unshift({
      id: body.id,
      platNomor: body.platNomor || "",
      billedAt: body.billedAt || new Date().toISOString(),
      feeOwner: 50000,
      feeInspector: 50000
    });
    await writeJson("meta/billing.json", ledger);
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : String(err) });
  }
};
