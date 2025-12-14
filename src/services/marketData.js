const TWELVE_KEY = import.meta.env.VITE_TWELVE_API_KEY;

export function toTwelveInterval(tf) {
    if (tf === "M1") return "1min";
    if (tf === "M5") return "5min";
    if (tf === "M15") return "15min";
    if (tf === "M30") return "30min";
    if (tf === "H1") return "1h";
    if (tf === "D1") return "1day";
    return "15min";
}

export async function fetchFxCandlesTwelve({
    symbol,
    interval,
    outputsize = 1000
}) {
    if (!TWELVE_KEY) {
        throw new Error("Missing VITE_TWELVE_API_KEY");
    }

    const url =
        `https://api.twelvedata.com/time_series` +
        `?symbol=${encodeURIComponent(symbol)}` +
        `&interval=${interval}` +
        `&outputsize=${outputsize}` +
        `&timezone=UTC` +
        `&apikey=${TWELVE_KEY}`;

    const res = await fetch(url);
    const data = await res.json();

    if (data?.status === "error") {
        throw new Error(data.message || "Twelve Data error");
    }

    if (!data?.values?.length) {
        throw new Error("No data returned from Twelve Data");
    }

    return [...data.values].reverse().map(v => ({
        time: Math.floor(new Date(v.datetime + "Z").getTime() / 1000),
        open: Number(v.open),
        high: Number(v.high),
        low: Number(v.low),
        close: Number(v.close),
        volume: Number(v.volume || 0)
    }));
}
