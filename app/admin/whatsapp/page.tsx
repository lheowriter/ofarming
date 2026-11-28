"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const roles = [
  "Buyer",
  "Supplier",
  "Mandate",
  "Intermediary",
  "Unclear",
];

const statuses = [
  "Unverified",
  "Screening",
  "Contacted",
  "Qualified",
  "Rejected",
  "Converted",
];

const emptyLead = {
  raw_message: "",
  classification: "Unclear",
  company: "",
  contact: "",
  phone: "",
  email: "",
  product: "",
  volume: "",
  geography: "",
  terms: "",
  price: "",
  notes: "",
  status: "Unverified",
};

type Lead = typeof emptyLead;

type SavedLead = Lead & {
  id: string;
  created_at: string;
};

const inputStyle =
  "w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100";

const buttonStyle =
  "rounded-xl bg-green-800 px-5 py-3 font-bold text-white hover:bg-green-700 disabled:opacity-50";

const secondaryButton =
  "rounded-xl border border-green-300 bg-white px-5 py-3 font-semibold text-green-900 hover:bg-green-50 disabled:opacity-50";

export default function WhatsAppLeadEngine() {
  const [supabase] = useState(() => createClient());

  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);

  const [lead, setLead] = useState<Lead>({
    ...emptyLead,
  });

  const [leads, setLeads] = useState<SavedLead[]>([]);
  const [editingId, setEditingId] = useState("");
  const [analyzed, setAnalyzed] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadLeads() {
    const { data, error: dbError } = await supabase
      .from("whatsapp_leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (dbError) {
      setError("Unable to load WhatsApp leads.");
      setLeads([]);
      return;
    }

    setLeads((data || []) as SavedLead[]);
  }

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active || !user) return;

        const { data: admin, error: adminError } =
          await supabase
            .from("ofarming_admins")
            .select("user_id")
            .eq("user_id", user.id)
            .maybeSingle();

        if (!active || adminError || !admin) return;

        setAuthorized(true);
        await loadLeads();
      } catch {
        setError("Unable to verify administrator access.");
      } finally {
        if (active) setChecking(false);
      }
    }

    void checkAccess();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthorized(false);
        setLeads([]);
        setLead({ ...emptyLead });
        setAnalyzed(false);
        setEditingId("");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  function changeField(field: keyof Lead, value: string) {
    setLead((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function analyzeMessage() {
    const message = lead.raw_message.trim();

    setNotice("");
    setError("");

    if (!message) {
      setError("Paste a WhatsApp trading message first.");
      return;
    }

    const buyerPattern =
      /\b(wtb|wanted|looking to buy|seeking to buy|need to purchase|buyer looking|buyer requires)\b/i;

    const sellerPattern =
      /\b(wts|available|selling|supply offer|ready to supply|direct buyers welcome)\b/i;

    const buyer = buyerPattern.test(message);
    const seller = sellerPattern.test(message);

    let classification = "Unclear";

    if (buyer && !seller) classification = "Buyer";
    if (seller && !buyer) classification = "Supplier";

    const product =
      message.match(
        /\bEN\s?590(?:\s*10\s*PPM)?\b|\bJET\s*A[- ]?1\b|\bD6\b|\bLNG\b|\bLPG\b|\bcrude oil\b|\bULSD\b/i
      )?.[0] || "";

    const volume =
      message.match(
        /\b\d[\d,.]*\s*(?:MT|metric tons|tonnes|barrels|BBL)(?:\s*(?:monthly|per month|\/month))?/i
      )?.[0] || "";

    const geography =
      message.match(
        /\b(?:Rotterdam|Houston|Fujairah|Singapore|Antwerp|Jebel Ali|Jurong|Qingdao|Tanjung Pelepas|Dubai|Malaysia|Turkey|United States|Netherlands)\b/i
      )?.[0] || "";

    const terms = [
      ...new Set(
        (
          message.match(
            /\b(?:FOB|CIF|TTT|TTV|LC|SBLC|DLC|MT103|MT760)\b/gi
          ) || []
        ).map((item) => item.toUpperCase())
      ),
    ].join(" / ");

    const price =
      message.match(
        /(?:USD\s*|\$\s*)\d[\d,.]*(?:\s*\/\s*(?:MT|BBL))?/i
      )?.[0] || "";

    const email =
      message.match(
        /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i
      )?.[0] || "";

    const phone =
      message.match(
        /\+\d(?:[\d ()-]){7,18}\d/
      )?.[0] || "";

    const company =
      message.match(
        /(?:company|company name|supplier name)\s*:\s*([^\n]+)/i
      )?.[1]?.trim() || "";

    const contact =
      message.match(
        /(?:contact person|representative|contact name)\s*:\s*([^\n]+)/i
      )?.[1]?.trim() || "";

    setLead((previous) => ({
      ...previous,
      classification,
      product,
      volume,
      geography,
      terms,
      price,
      email,
      phone,
      company: company || previous.company,
      contact: contact || previous.contact,
    }));

    setAnalyzed(true);
    setNotice(
      "Message analyzed. Review and correct the extracted information before saving."
    );
  }

  const warnings = [
    "Company identity and representative authority require independent verification.",
    "Product availability and commercial documents remain unverified.",
    ...(!lead.company
      ? ["Registered company name is missing."]
      : []),
    ...(!lead.volume
      ? ["Commercial volume was not identified."]
      : []),
    ...(!lead.price
      ? ["Commercial price was not identified."]
      : []),
    ...(lead.classification === "Unclear"
      ? ["Buyer or supplier classification requires manual review."]
      : []),
    ...(/\b(upfront|advance fee|activation fee|registration fee|tank extension fee)\b/i.test(
      lead.raw_message
    )
      ? [
          "Possible advance-payment request detected. Investigate independently before committing funds.",
        ]
      : []),
  ];

  const duplicate = leads.some(
    (item) =>
      item.id !== editingId &&
      item.raw_message.trim().toLowerCase() ===
        lead.raw_message.trim().toLowerCase()
  );

  async function saveLead() {
    if (!authorized || busy) return;

    setNotice("");
    setError("");

    if (!lead.raw_message.trim()) {
      setError("A commercial message is required.");
      return;
    }

    if (duplicate) {
      setError("This message appears to have been captured already.");
      return;
    }

    setBusy(true);

    try {
      const payload = {
        ...lead,
        raw_message: lead.raw_message.trim(),
      };

      const result = editingId
        ? await supabase
            .from("whatsapp_leads")
            .update(payload)
            .eq("id", editingId)
            .select("id")
            .single()
        : await supabase
            .from("whatsapp_leads")
            .insert(payload)
            .select("id")
            .single();

      if (result.error) throw result.error;

      setNotice(
        editingId
          ? "Lead updated successfully."
          : "WhatsApp lead saved successfully."
      );

      setLead({ ...emptyLead });
      setEditingId("");
      setAnalyzed(false);

      await loadLeads();
    } catch (err) {
      console.error("WhatsApp lead save failed", err);
      setError(
        "Unable to save this lead. Check database permissions or duplicate records."
      );
    } finally {
      setBusy(false);
    }
  }

  function openLead(item: SavedLead) {
    const { id, created_at, ...fields } = item;

    setLead({
      raw_message: fields.raw_message || "",
      classification: fields.classification || "Unclear",
      company: fields.company || "",
      contact: fields.contact || "",
      phone: fields.phone || "",
      email: fields.email || "",
      product: fields.product || "",
      volume: fields.volume || "",
      geography: fields.geography || "",
      terms: fields.terms || "",
      price: fields.price || "",
      notes: fields.notes || "",
      status: fields.status || "Unverified",
    });

    setEditingId(id);
    setAnalyzed(true);
    setNotice("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function clearForm() {
    setLead({ ...emptyLead });
    setEditingId("");
    setAnalyzed(false);
    setNotice("");
    setError("");
  }

  const roleQuery =
    lead.classification === "Buyer"
      ? "?role=buyer"
      : lead.classification === "Supplier"
        ? "?role=seller"
        : "";

  const response = `Greetings from LHEO Global Energy, powered by OFarming.

Thank you for sharing your commercial inquiry regarding ${
    lead.product || "petroleum products"
  }.

We would welcome the opportunity to conduct a preliminary commercial review.

Please provide your registered company details, authorized representative information, product specifications, volume and commercial terms through our official intake portal:

https://ofarming.xyz/intake${roleQuery}

All opportunities are subject to independent verification and commercial review.

LHEO Global Energy
Connect. Verify. Facilitate.
lheoglobalenergy@gmail.com
https://ofarming.xyz`;

  async function copyResponse() {
    try {
      await navigator.clipboard.writeText(response);
      setNotice("Professional response copied.");
    } catch {
      setError("Unable to copy automatically. Select and copy the response manually.");
    }
  }

  function openWhatsApp() {
    const number = lead.phone.replace(/\D/g, "");

    if (number.length < 8 || number.length > 15) {
      setError(
        "Enter a valid international WhatsApp number, including country code."
      );
      return;
    }

    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(response)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const filtered = leads.filter((item) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      item.company,
      item.contact,
      item.product,
      item.raw_message,
      item.geography,
    ]
      .join(" ")
      .toLowerCase()
      .includes(term);

    return (
      matchesSearch &&
      (filter === "All" || item.status === filter)
    );
  });

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#063b23] text-white">
        Verifying administrator access...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#063b23] p-6 text-white">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-bold">
            Private Operations
          </h1>

          <p className="mt-4 text-green-100">
            Administrator authorization is required.
          </p>

          <Link
            href="/admin"
            className="mt-6 inline-block rounded-xl bg-lime-400 px-6 py-4 font-bold text-green-950"
          >
            Return to Administrator Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f0f8f2] text-slate-900">

      <header className="bg-[#063b23] px-6 py-6 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              LHEO GLOBAL
              <span className="text-lime-400"> ENERGY</span>
            </h1>

            <p className="mt-2 text-sm text-green-200">
              WhatsApp Lead Acquisition Engine
            </p>

            <p className="mt-1 text-xs text-green-300">
              Powered by OFarming
            </p>
          </div>

          <Link
            href="/admin"
            className="rounded-xl border border-green-400 px-5 py-3 font-semibold"
          >
            ← Command Center
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-green-700">
              Private Broker Intelligence
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-950">
              WhatsApp Lead Management
            </h2>
          </div>

          <a
            href="https://web.whatsapp.com"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyle}
          >
            Open WhatsApp Web ↗
          </a>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-5 rounded-xl bg-green-100 p-4 font-medium text-green-900"
          >
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl bg-red-50 p-4 text-red-800"
          >
            {error}
          </div>
        )}

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["Captured Leads", leads.length],
            [
              "Buyer Leads",
              leads.filter(
                (item) => item.classification === "Buyer"
              ).length,
            ],
            [
              "Supplier Leads",
              leads.filter(
                (item) => item.classification === "Supplier"
              ).length,
            ],
            [
              "Qualified Leads",
              leads.filter(
                (item) => item.status === "Qualified"
              ).length,
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {label}
              </p>

              <p className="mt-3 text-4xl font-bold text-green-950">
                {value}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-green-950">
            {editingId
              ? "Edit Captured Lead"
              : "01 — Capture Trading Message"}
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Copy a relevant commercial message from WhatsApp
            and paste it below. Only capture information you
            are authorized to retain.
          </p>

          <textarea
            value={lead.raw_message}
            onChange={(e) => {
              changeField("raw_message", e.target.value);
              setAnalyzed(false);
            }}
            rows={9}
            placeholder="Paste a buyer requirement, supplier offer or mandate message here..."
            className={`${inputStyle} mt-5`}
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={analyzeMessage}
              disabled={busy}
              className={buttonStyle}
            >
              Analyze Message
            </button>

            <button
              disabled={busy}
              onClick={() => {
                clearForm();
                setLead({
                  ...emptyLead,
                  raw_message:
                    "EN590 10 PPM available.\nQuantity: 100,000 MT monthly.\nFOB Rotterdam.\nPrice: USD 520/MT.\nDirect buyers welcome.\nCompany: TEST Supplier",
                });
              }}
              className={secondaryButton}
            >
              Load Test Message
            </button>

            <button
              onClick={clearForm}
              disabled={busy}
              className={secondaryButton}
            >
              Clear
            </button>
          </div>
        </section>

        {analyzed && (
          <>
            <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

              <h2 className="text-xl font-bold text-green-950">
                02 — Review Commercial Information
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Automatically extracted information must be
                reviewed for accuracy.
              </p>

              <fieldset disabled={busy}>
                <div className="mt-6 grid gap-5 md:grid-cols-2">

                  <label>
                    <span className="mb-2 block text-sm font-bold">
                      Lead Classification
                    </span>

                    <select
                      value={lead.classification}
                      onChange={(e) =>
                        changeField(
                          "classification",
                          e.target.value
                        )
                      }
                      className={inputStyle}
                    >
                      {roles.map((role) => (
                        <option key={role}>{role}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span className="mb-2 block text-sm font-bold">
                      Lead Status
                    </span>

                    <select
                      value={lead.status}
                      onChange={(e) =>
                        changeField("status", e.target.value)
                      }
                      className={inputStyle}
                    >
                      {statuses.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </label>

                  {(
                    [
                      ["company", "Registered Company"],
                      ["contact", "Representative"],
                      ["phone", "WhatsApp International Number"],
                      ["email", "Business Email"],
                      ["product", "Petroleum Product"],
                      ["volume", "Commercial Volume"],
                      ["geography", "Port / Geography"],
                      ["terms", "Commercial Terms"],
                      ["price", "Quoted Price"],
                    ] as [keyof Lead, string][]
                  ).map(([field, label]) => (
                    <label key={field}>
                      <span className="mb-2 block text-sm font-bold">
                        {label}
                      </span>

                      <input
                        value={lead[field]}
                        onChange={(e) =>
                          changeField(field, e.target.value)
                        }
                        className={inputStyle}
                      />
                    </label>
                  ))}
                </div>

                <label className="mt-6 block">
                  <span className="mb-2 block text-sm font-bold">
                    Private Broker Notes
                  </span>

                  <textarea
                    rows={4}
                    value={lead.notes}
                    onChange={(e) =>
                      changeField("notes", e.target.value)
                    }
                    className={inputStyle}
                  />
                </label>
              </fieldset>

              {duplicate && (
                <p className="mt-4 rounded-lg bg-amber-50 p-4 font-semibold text-amber-900">
                  Possible duplicate message detected.
                </p>
              )}

              <button
                disabled={busy || duplicate}
                onClick={saveLead}
                className={`${buttonStyle} mt-6`}
              >
                {busy
                  ? "Saving..."
                  : editingId
                    ? "Save Lead Changes"
                    : "Save to Lead Database"}
              </button>
            </section>

            <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <h2 className="text-xl font-bold text-amber-950">
                03 — Preliminary Risk Screening
              </h2>

              <div className="mt-5 space-y-3">
                {warnings.map((warning) => (
                  <p
                    key={warning}
                    className="rounded-lg bg-white p-3 text-sm text-amber-950"
                  >
                    ⚠ {warning}
                  </p>
                ))}
              </div>

              <p className="mt-5 text-xs text-amber-800">
                These are basic screening indicators, not
                fraud determinations or independent
                verification.
              </p>
            </section>

            <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

              <h2 className="text-xl font-bold text-green-950">
                04 — Professional WhatsApp Response
              </h2>

              <textarea
                readOnly
                rows={15}
                value={response}
                className={`${inputStyle} mt-5`}
              />

              <div className="mt-4 flex flex-wrap gap-3">

                <button
                  onClick={copyResponse}
                  className={buttonStyle}
                >
                  Copy Response
                </button>

                <button
                  onClick={openWhatsApp}
                  className={secondaryButton}
                >
                  Open WhatsApp Message
                </button>

              </div>

              <p className="mt-4 text-xs text-slate-500">
                Messages are prepared for your review.
                Nothing is sent automatically.
              </p>

            </section>
          </>
        )}

        <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-green-950">
              Saved WhatsApp Leads
            </h2>

            <button
              onClick={loadLeads}
              className={secondaryButton}
            >
              Refresh Leads
            </button>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">

            <input
              aria-label="Search leads"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, product or message..."
              className={inputStyle}
            />

            <select
              aria-label="Filter leads"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={inputStyle}
            >
              <option value="All">All Lead Statuses</option>

              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>

          </div>

          <div className="mt-6 overflow-x-auto">

            <table className="w-full min-w-[800px] text-left text-sm">

              <thead className="bg-green-950 text-white">
                <tr>
                  <th className="p-4">Company</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Volume</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-green-100 hover:bg-green-50"
                  >
                    <td className="p-4 font-semibold">
                      {item.company || "Unidentified"}
                    </td>

                    <td className="p-4">
                      {item.classification}
                    </td>

                    <td className="p-4">{item.product}</td>

                    <td className="p-4">{item.volume}</td>

                    <td className="p-4">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-900">
                        {item.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openLead(item)}
                        className="rounded-lg bg-green-800 px-4 py-2 font-semibold text-white"
                      >
                        View / Edit
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-10 text-center text-slate-500"
                    >
                      No matching WhatsApp leads.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </section>
      </div>

      <footer className="mt-8 bg-[#032619] px-6 py-10 text-center text-white">
        <p className="text-xl font-bold">
          LHEO GLOBAL ENERGY
        </p>

        <p className="mt-2 text-sm text-green-200">
          WhatsApp Lead Intelligence · Powered by OFarming
        </p>

        <p className="mt-3 text-lime-400">
          Connect. Verify. Facilitate.
        </p>

        <p className="mt-5 text-xs text-green-200">
          Confidential — Authorized Personnel Only
        </p>
      </footer>
    </main>
  );
}
