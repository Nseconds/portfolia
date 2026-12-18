// TEMPORARY diagnostic: which Gemini models answer, how fast, and with what error. Remove after debugging.
// Only answers on this deployment's own URL, never on the public domain.
export default async function handler(req: any, res: any) {
  if (!process.env.VERCEL_URL || req.headers.host !== process.env.VERCEL_URL) return res.status(404).end();
  const key = process.env.GEMINI_API_KEY ?? '';
  const out: unknown[] = [{ keyPrefix: key.slice(0, 4), keyLength: key.length }];
  for (const model of ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-2.5-flash']) {
    const t0 = Date.now();
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Say OK.' }] }], generationConfig: { maxOutputTokens: 50, thinkingConfig: { thinkingLevel: 'low' } } }),
        signal: AbortSignal.timeout(12_000),
      });
      out.push({ model, status: r.status, ms: Date.now() - t0, body: (await r.text()).slice(0, 300) });
    } catch (e) {
      out.push({ model, error: String(e), ms: Date.now() - t0 });
    }
  }
  res.status(200).json(out);
}
