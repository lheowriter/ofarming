"use client";

import { useState } from "react";

type Inquiry = {
  id: string;
  type: string;
  company: string;
  product: string;
  volume: string;
  geography: string;
  terms: string;
  status: string;
};

export function normalizeProduct(value: string | null | undefined) {
  return (value ?? "").normalize("NFKC").toLowerCase().replace(/[\s-]+/g, "");
}

const inactiveStages = new Set(["active deal", "closed", "dead"]);

export default function MatchReview({ inquiries }: { inquiries: readonly Inquiry[] }) {
  const [buyerId, setBuyerId] = useState("");
  const open = inquiries.filter((item) => !inactiveStages.has(item.status?.trim().toLowerCase()));
  const buyers = open.filter((item) => item.type === "Buyer");
  const buyer = buyers.find((item) => item.id === buyerId);
  const product = normalizeProduct(buyer?.product);
  const candidates = product
    ? open.filter((item) => item.type === "Seller" && normalizeProduct(item.product) === product)
    : [];

  return (
    <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm" aria-labelledby="match-review-title">
      <h2 id="match-review-title" className="text-xl font-bold text-green-950">Buyer–supplier match review</h2>
      <p className="mt-2 max-w-3xl text-sm text-slate-600">
        Compare open inquiries from the current dashboard by reported product. A candidate requires broker review before an introduction.
      </p>
      {buyers.length === 0 ? (
        <p className="mt-4 text-sm text-slate-600">No open buyer inquiries are loaded.</p>
      ) : (
        <label className="mt-4 block max-w-xl text-sm font-semibold text-green-950">
          Buyer inquiry
          <select
            className="mt-2 min-h-11 w-full rounded-lg border border-green-300 bg-white px-3"
            value={buyer?.id ?? ""}
            onChange={(event) => setBuyerId(event.target.value)}
          >
            <option value="">Choose a buyer inquiry</option>
            {buyers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.company || "Unnamed company"} · {item.product || "Product missing"} · {item.id.slice(0, 8)}
              </option>
            ))}
          </select>
        </label>
      )}

      {buyer && (
        <div className="mt-5">
          <p role="status" className="font-semibold text-green-950">
            {!product
              ? "The buyer inquiry needs a product before candidates can be shown."
              : `${candidates.length} supplier candidates for ${buyer.product}`}
          </p>
          {candidates.length > 0 && (
            <p className="mt-2 text-sm text-slate-600">
              Confirm company identity, representative authority, product specification, quantity and units,
              supply frequency, delivery location, timing and terms before making an introduction.
              The table displays the original intake text.
            </p>
          )}
          <ul className="mt-3 grid gap-2">
            {candidates.map((supplier) => (
              <li key={supplier.id} className="rounded-lg border border-green-200 px-4">
                <details>
                  <summary className="min-h-11 cursor-pointer py-3 font-semibold text-green-950">
                    {supplier.company || "Unnamed supplier"} · {supplier.id.slice(0, 8)} · Review required
                  </summary>
                  <table className="mb-4 w-full table-fixed border-collapse text-left text-sm break-words">
                    <caption className="sr-only">Buyer and supplier reported values</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="w-1/4 py-2 pr-2">Field</th>
                        <th scope="col" className="py-2 pr-2">Buyer</th>
                        <th scope="col" className="py-2">Supplier</th>
                      </tr>
                    </thead>
                    <tbody>
                      {([
                        ["Company", "company"],
                        ["Product", "product"],
                        ["Volume", "volume"],
                        ["Location", "geography"],
                        ["Terms", "terms"],
                      ] as const).map(([label, field]) => (
                        <tr key={field} className="border-t border-green-100 align-top">
                          <th scope="row" className="py-2 pr-2 font-medium">{label}</th>
                          <td className="py-2 pr-2">{buyer[field]?.trim() || "Missing"}</td>
                          <td className="py-2">{supplier[field]?.trim() || "Missing"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
