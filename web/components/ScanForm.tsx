"use client";
import { useState } from "react";

export default function ScanForm({ onScan }: { onScan: (query: string) => void }) {
  const [input, setInput] = useState("btc,eth,sol");
  const [days, setDays] = useState("90");

  return (
    <form
      className="flex flex-col gap-3 md:flex-row md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        onScan(`assets=${encodeURIComponent(input)}&days=${days}`);
      }}
    >
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700">Semboller (virg?lle):</label>
        <input
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
          placeholder="btc,eth,sol"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">G?n:</label>
        <select
          className="mt-1 w-28 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
          value={days}
          onChange={(e) => setDays(e.target.value)}
        >
          <option value="30">30</option>
          <option value="60">60</option>
          <option value="90">90</option>
          <option value="180">180</option>
        </select>
      </div>
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 font-medium text-white hover:bg-gray-800"
      >
        Tara
      </button>
    </form>
  );
}
