// Node.js, api/check.js, Vercel serverless, Node 20
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method not allowed' });
  }
  const raw = String(req.body?.phone || '').replace(/\D/g, '');
  if (raw.length < 8 || raw.length > 15) {
    return res.status(400).json({ error: 'bad number' });
  }
  try {
    const url = `https://web.whatsapp.com/check?phone=${encodeURIComponent(raw)}`;
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Accept': 'application/json'
      }
    });
    if (!r.ok) {
      return res.status(502).json({ error: `whatsapp http ${r.status}` });
    }
    const text = await r.text();
    const live = text.includes('"exists":true') || text.includes('true');
    res.json({
      phone: raw,
      status: live ? 'live' : 'not_on_whatsapp',
      reason: null,
      banned_at: null,
      appeal_at: null,
      checked_at: new Date().toISOString()
    });
  } catch (e) {
    res.status(502).json({ error: 'check failed', detail: e.message });
  }
}
