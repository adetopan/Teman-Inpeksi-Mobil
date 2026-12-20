const { readIndex } = require("../lib/store");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const index = await readIndex();
    res.status(200).json(index);
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : String(err) });
  }
};
