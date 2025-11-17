import { NextRequest } from "next/server";
import { fetchDailyPrices, findAssetId } from "@/lib/coingecko";
import { rsi, simpleMovingAverage } from "@/lib/indicators";

export const runtime = "edge"; // fast and scalable

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const assetsParam = searchParams.get("assets") ?? "btc,eth,sol";
  const days = Math.min(365, Math.max(30, Number(searchParams.get("days") ?? 90)));
  const vs = (searchParams.get("vs") ?? "usd").toLowerCase();

  const queries = assetsParam.split(",").map((s) => s.trim()).filter(Boolean);
  const ids: (string | null)[] = await Promise.all(queries.map((q) => findAssetId(q)));

  const results = await Promise.all(
    ids.map(async (id, idx) => {
      if (!id) return { error: `Varl?k bulunamad?: ${queries[idx]}` };
      try {
        const series = await fetchDailyPrices(id, vs, days);
        const prices = series.map((p) => p.price);
        const sma14 = simpleMovingAverage(prices, 14);
        const sma50 = simpleMovingAverage(prices, 50);
        const rsi14 = rsi(prices, 14);
        const last = prices[prices.length - 1];
        const m = {
          price: last,
          sma14: sma14[sma14.length - 1],
          sma50: sma50[sma50.length - 1],
          rsi14: rsi14[rsi14.length - 1],
        } as { price: number; sma14: number | null; sma50: number | null; rsi14: number | null };

        const signals = evaluateSignals(m);
        const idea = generateIdea(signals, m);

        const meta = await fetchAssetMeta(id);

        return {
          asset: { id, symbol: meta.symbol, name: meta.name },
          metrics: m,
          signals,
          idea,
        };
      } catch (e: any) {
        return { error: `Hata: ${queries[idx]} (${e.message ?? e})` };
      }
    })
  );

  return Response.json(
    {
      results: results.filter((r) => !("error" in r)),
      errors: results.filter((r) => "error" in r),
      meta: { vs, days },
    },
    { status: 200 }
  );
}

function evaluateSignals(m: { price: number; sma14: number | null; sma50: number | null; rsi14: number | null }) {
  const trend = m.sma50 && m.price > m.sma50 ? "yukar?" : "a?a??";
  const momentum = m.sma14 && m.sma50 && m.sma14 > m.sma50 ? "g??l?" : "zay?f";
  const regime = typeof m.rsi14 === "number" ? (m.rsi14 > 70 ? "a??r? al?m" : m.rsi14 < 30 ? "a??r? sat?m" : "n?tr") : "bilinmiyor";
  return { trend, momentum, regime };
}

function generateIdea(signals: { trend: string; momentum: string; regime: string }, m: { price: number; sma14: number | null; sma50: number | null; rsi14: number | null }) {
  if (signals.regime === "a??r? al?m") {
    return "A??r? al?m b?lgesi: yeni uzun pozisyon i?in sab?r, geri ?ekilmeleri bekle.";
  }
  if (signals.regime === "a??r? sat?m") {
    return "A??r? sat?m b?lgesi: kademeli al?m i?in f?rsat; tetikleyici olarak SMA14 ?zeri kapan??.";
  }
  if (signals.trend === "yukar?" && signals.momentum === "g??l?") {
    return "Yukar? trend ve g??l? momentum: desteklere yak?n kademeli al?m, SMA50 alt? zarar-kes.";
  }
  if (signals.trend === "a?a??") {
    return "A?a?? trend: risk azalt, yaln?zca tepki y?kseli?lerinde k?sa vadeli i?lemler d???n.";
  }
  return "N?tr g?r?nt?: net bir avantaj yok, bekle-g?r.";
}

async function fetchAssetMeta(id: string): Promise<{ symbol: string; name: string }> {
  const res = await fetch(`https://api.coingecko.com/api/v3/coins/${encodeURIComponent(id)}`);
  if (!res.ok) return { symbol: id, name: id } as any;
  const j = await res.json();
  return { symbol: j.symbol, name: j.name };
}
