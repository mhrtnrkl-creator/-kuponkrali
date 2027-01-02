export default async function handler(req, res) {
  const yol = String(req.query.yol || "");
  const izinli = /^(football|basketball|volleyball|handball|hockey|american-football|tennis)\/(matches|odds)$/.test(yol);
  if (!izinli) {
    return res.status(400).json({ message: "Gecersiz yol" });
  }
  const anahtar = process.env.HIGHLIGHTLY_KEY;
  if (!anahtar) {
    return res.status(500).json({ message: "Anahtar yok" });
  }
  const sorgu = new URLSearchParams();
  Object.entries(req.query).forEach(([k, v]) => {
    if (k !== "yol") sorgu.set(k, v);
  });
  const adres = "https://sports.highlightly.net/" + yol + "?" + sorgu.toString();
  try {
    const cevap = await fetch(adres, { headers: { "x-rapidapi-key": anahtar } });
    const veri = await cevap.json();
    if (!cevap.ok) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(cevap.status).json(veri);
    }
    const bugun = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    const sure = !req.query.date ? 900 : req.query.date < bugun ? 604800 : req.query.date > bugun ? 21600 : 900;
    res.setHeader("Cache-Control", "public, s-maxage=" + sure + ", stale-while-revalidate=86400");
    return res.status(cevap.status).json(veri);
  } catch (e) {
    return res.status(502).json({ message: "Baglanti hatasi: " + e.message });
  }
}
