const { put } = require("@vercel/blob");

module.exports.config = {
  api: { bodyParser: false }
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const rawName = String(req.headers["x-filename"] || "foto.jpg");
    const filename = rawName.replace(/[^\w.\-]+/g, "_").slice(0, 80) || "foto.jpg";
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const buffer = Buffer.concat(chunks);
    if (!buffer.length) {
      res.status(400).json({ error: "File kosong" });
      return;
    }
    const blob = await put("photos/" + Date.now() + "-" + filename, buffer, {
      access: "public",
      contentType: req.headers["content-type"] || "image/jpeg",
      addRandomSuffix: true
    });
    res.status(200).json({ url: blob.url });
  } catch (err) {
    res.status(500).json({ error: err && err.message ? err.message : String(err) });
  }
};
