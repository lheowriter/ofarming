"use client";

import { useState } from "react";

type Market = "International" | "Domestic";
type Match = {
  id: string;
  market: Market;
  product: string;
  location: string;
  terms: string;
  demand: number;
  available: number;
  unit: string;
  checks: readonly { label: string; complete: boolean; detail: string }[];
};

const matches: readonly Match[] = [
  {
    id: "INT-101",
    market: "International",
    product: "EN590 10 ppm diesel",
    location: "Rotterdam",
    terms: "CIF",
    demand: 25_000,
    available: 30_000,
    unit: "MT / month",
    checks: [
      { label: "Company identity", complete: true, detail: "Both sample companies are marked reviewed." },
      { label: "Representative authority", complete: false, detail: "Supplier authorization is outstanding." },
      { label: "Delivery terms", complete: true, detail: "Both sample parties indicate CIF Rotterdam." },
    ],
  },
  {
    id: "DOM-201",
    market: "Domestic",
    product: "Ultra-low sulfur diesel",
    location: "Amarillo, Texas",
    terms: "Rack pickup",
    demand: 40_000,
    available: 60_000,
    unit: "gal / week",
    checks: [
      { label: "Company identity", complete: true, detail: "Both sample companies are marked reviewed." },
      { label: "Representative authority", complete: true, detail: "Both sample representatives are marked authorized." },
      { label: "Delivery terms", complete: true, detail: "Both sample parties indicate weekly rack pickup." },
    ],
  },
  {
    id: "DOM-202",
    market: "Domestic",
    product: "Regular unleaded gasoline",
    location: "Texas Panhandle",
    terms: "Delivered",
    demand: 20_000,
    available: 12_000,
    unit: "gal / week",
    checks: [
      { label: "Company identity", complete: true, detail: "Both sample companies are marked reviewed." },
      { label: "Representative authority", complete: true, detail: "Both sample representatives are marked authorized." },
      { label: "Delivery terms", complete: false, detail: "The sample supplier has yet to confirm delivery to the buyer’s site." },
    ],
  },
];

const markets = ["All markets", "International", "Domestic"] as const;
type MarketFilter = (typeof markets)[number];
const format = new Intl.NumberFormat("en-US");

function isReady(match: Match) {
  return match.available >= match.demand && match.checks.every((check) => check.complete);
}

export default function CommandCenter() {
  const [market, setMarket] = useState<MarketFilter>("All markets");
  const [selectedId, setSelectedId] = useState(matches[0].id);
  const visible = matches.filter((match) => market === "All markets" || match.market === market);
  const selected = visible.find((match) => match.id === selectedId) ?? visible[0];
  const ready = visible.filter(isReady).length;
  const shortfall = Math.max(0, selected.demand - selected.available);

  return (
    <main className="min-h-screen bg-[#f2f4ee] text-[#102b24]">
      <header className="bg-[#081d18] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="font-semibold tracking-wide text-[#e5cc97]">LHEO Global Energy</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            Commercial Intelligence Command Center
          </h1>
          <p className="mt-4 max-w-2xl text-[#dbe8df]">
            Demo mode uses fictional deals to show how volume and verification affect introduction readiness.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8">
        <label className="flex flex-wrap items-center gap-3 font-semibold">
          Market
          <select
            value={market}
            onChange={(event) => setMarket(event.target.value as MarketFilter)}
            className="min-h-11 rounded-md border border-[#769083] bg-white px-3"
          >
            {markets.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>

        <dl aria-live="polite" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ["Candidate matches", visible.length],
            ["Ready for introduction", ready],
            ["Needs review", visible.length - ready],
          ].map(([label, count]) => (
            <div key={label} className="rounded-lg border border-[#cbd8ce] bg-white p-4">
              <dt className="text-sm font-semibold text-[#3e554a]">{label}</dt>
              <dd className="mt-1 text-3xl font-bold">{count}</dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
          <section className="rounded-lg border border-[#cbd8ce] bg-white p-5" aria-labelledby="match-list">
            <h2 id="match-list" className="text-xl font-semibold">Candidate matches</h2>
            <ul className="mt-4 grid gap-2">
              {visible.map((match) => (
                <li key={match.id}>
                  <button
                    type="button"
                    aria-pressed={match.id === selected.id}
                    onClick={() => setSelectedId(match.id)}
                    className="w-full rounded-md border border-[#cbd8ce] px-3 py-3 text-left hover:bg-[#f2f4ee] aria-pressed:border-[#315646] aria-pressed:bg-[#e3eee6]"
                  >
                    <span className="block font-semibold">{match.product}</span>
                    <span className="mt-1 block text-sm text-[#3e554a]">
                      {match.id} · {match.location} · {isReady(match) ? "Ready" : "Needs review"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-[#cbd8ce] bg-white p-5" aria-labelledby="match-detail">
            <p className="text-sm font-semibold text-[#3e554a]">{selected.id} · {selected.market}</p>
            <h2 id="match-detail" className="mt-1 text-xl font-semibold">{selected.product}</h2>
            <p className="mt-1 text-[#3e554a]">{selected.location} · {selected.terms}</p>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div><dt className="text-sm">Buyer demand</dt><dd className="font-semibold">{format.format(selected.demand)} {selected.unit}</dd></div>
              <div><dt className="text-sm">Supplier availability</dt><dd className="font-semibold">{format.format(selected.available)} {selected.unit}</dd></div>
            </dl>
            <p className="mt-4 rounded-md bg-[#f2f4ee] p-3 font-semibold" role="status">
              {shortfall > 0
                ? `Volume shortfall of ${format.format(shortfall)} ${selected.unit}`
                : isReady(selected) ? "Ready for introduction" : "Verification review required"}
            </p>
            <h3 className="mt-5 font-semibold">Verification checklist</h3>
            <ul className="mt-1 divide-y divide-[#d8e0da]">
              {selected.checks.map((check) => (
                <li key={check.label} className="py-3">
                  <p className="font-medium">{check.label} · {check.complete ? "Reviewed" : "Pending"}</p>
                  <p className="mt-1 text-sm text-[#3e554a]">{check.detail}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
