import ClientSection from "@/components/ClientSection";

export default function Page() {
  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">Piyasa Taray?c? Ajan</h1>
      <p className="text-gray-600">G?nl?k verileri analiz eder, basit indikat?rlerle i?lem fikirleri ?retir. (Kaynak: CoinGecko)</p>
      <ClientSection />
    </main>
  );
}
