"use client";
import { useState } from "react";
import ScanForm from "@/components/ScanForm";

export default function ClientSection() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  const runScan = async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/scan?${query}`);
      if (!res.ok) throw new Error("Tarama ba?ar?s?z oldu");
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message ?? "Hata");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <ScanForm onScan={runScan} />
      {loading && <div className="text-gray-600">Taran?yor...</div>}
      {error && <div className="text-red-600">{error}</div>}
      {data && (
        <div className="space-y-4">
          {data.results.map((r: any) => (
            <div key={r.asset.id} className="rounded-md border p-4">
              <div className="flex items-center justify-between">
                <div className="font-medium">
                  {r.asset.symbol.toUpperCase()} ? {r.asset.name}
                </div>
                <div className="text-sm text-gray-600">Son fiyat: ${r.metrics.price.toFixed(2)}</div>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-4 text-sm text-gray-700 md:grid-cols-4">
                <div>SMA14: {r.metrics.sma14?.toFixed(2) ?? "-"}</div>
                <div>SMA50: {r.metrics.sma50?.toFixed(2) ?? "-"}</div>
                <div>RSI14: {r.metrics.rsi14?.toFixed(1) ?? "-"}</div>
                <div>Trend: {r.signals.trend}</div>
              </div>
              <div className="mt-3 text-gray-800">
                <span className="font-semibold">Fikir:</span> {r.idea}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
