const BASE = "https://finnhub.io/api/v1";

export async function fetchForexCandles({ symbol, resolution, from, to }) {
    const token = import.meta.env.VITE_FINNHUB_TOKEN;
    if (!token) throw new Error("Missing VITE_FINNHUB_TOKEN in .env.local");

    const url =
    \`\${BASE}/forex/candle?symbol=\${encodeURIComponent(symbol)}\` +
    \`&resolution=\${encodeURIComponent(resolution)}\` +
    \`&from=\${from}&to=\${to}\`;

  const res = await fetch(url, { headers: { "X-Finnhub-Token": token } });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(\`Finnhub error \${res.status}: \${txt}\`);
  }

  const data = await res.json();

  // expected: { c,h,l,o,t,s,v } and s="ok"
  if (!data || data.s !== "ok") {
    throw new Error(\`Finnhub non-ok response: \${JSON.stringify(data)}\`);
  }

  // convert to lightweight-charts format
  return data.t.map((time, i) => ({
    time, // unix seconds
    open: data.o[i],
    high: data.h[i],
    low: data.l[i],
    close: data.c[i]
  }));
}
