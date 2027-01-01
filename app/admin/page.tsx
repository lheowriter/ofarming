"use client";

import { isDomesticFuelInquiry } from "@/lib/domestic-fuel";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";
import InquiryVerification from "./inquiry-verification";
import { SupplierImport, SupplierSources } from "./supplier-import";
import MatchReview from "./match-review";
import { createClient } from "@/lib/supabase/client";

type Inquiry = {
  id: string;
  type: string;
  company: string;
  contact: string;
  email: string;
  product: string;
  volume: string;
  geography: string;
  terms: string;
  notes: string;
  status: string;
  created_at: string;
};

const stages = [
  "New",
  "Screening",
  "NCNDA",
  "IMFPA",
  "SPA Pending",
  "LC Pending",
  "Match Ready",
  "Active Deal",
  "Closed",
  "Dead",
];

const fieldList =
  "id,type,company,contact,email,product,volume,geography,terms,notes,status,created_at";

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {label}
        </p>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="mt-3 text-4xl font-bold text-green-950">
        {value}
      </p>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 whitespace-pre-wrap break-words font-medium text-slate-900">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function AdminPage() {
  const [supabase] = useState(() => createClient());

  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selected, setSelected] = useState<Inquiry | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [newStatus, setNewStatus] = useState("New");

  const clearPrivateData = useCallback(() => {
    setAuthorized(false);
    setInquiries([]);
    setSelected(null);
    setAdminEmail("");
    setNotice("");
  }, []);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: queryError } = await supabase
        .from("intake_submissions")
        .select(fieldList)
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;

      setInquiries((data || []) as Inquiry[]);
    } catch (err) {
      console.error("Inquiry loading failed", err);
      setError("Unable to load inquiries. Please refresh.");
      setInquiries([]);
      setSelected(null);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const checkAccess = useCallback(async () => {
    setChecking(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        clearPrivateData();
        return;
      }

      const { data: admin, error: adminError } =
        await supabase
          .from("ofarming_admins")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

      if (adminError || !admin) {
        clearPrivateData();
        setError(
          "This account is not authorized to access the Broker Command Center."
        );
        return;
      }

      setAdminEmail(user.email || "");
      setAuthorized(true);
      await loadInquiries();
    } catch (err) {
      console.error("Authorization check failed", err);
      clearPrivateData();
      setError("Unable to verify administrator access.");
    } finally {
      setChecking(false);
    }
  }, [supabase, clearPrivateData, loadInquiries]);

  useEffect(() => {
    void checkAccess();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        clearPrivateData();
        setChecking(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [checkAccess, supabase, clearPrivateData]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      setPassword("");

      if (loginError) {
        setError("Login failed. Check your email and password.");
        return;
      }

      await checkAccess();
    } catch (err) {
      console.error("Login failed", err);
      setError("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    clearPrivateData();
    setPassword("");
    setError("");

    const { error: logoutError } =
      await supabase.auth.signOut();

    if (logoutError) {
      setError("Sign-out could not be confirmed. Close this browser on shared devices.");
    }
  }

  function openInquiry(inquiry: Inquiry) {
    setSelected(inquiry);
    setNewStatus(inquiry.status || "New");
    setNotice("");
    setError("");
  }

  async function updateStatus() {
    if (!selected || saving || !authorized) return;

    if (!stages.includes(newStatus)) {
      setError("Please select a valid pipeline status.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const { data, error: updateError } = await supabase
        .from("intake_submissions")
        .update({ status: newStatus })
        .eq("id", selected.id)
        .select(fieldList)
        .single();

      if (updateError) throw updateError;

      const updated = data as Inquiry;

      setSelected(updated);
      setInquiries((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setNotice("Inquiry status updated successfully.");
    } catch (err) {
      console.error("Status update failed", err);
      setError("Unable to update this inquiry.");
    } finally {
      setSaving(false);
    }
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return inquiries.filter((item) => {
      const roleMatch =
        roleFilter === "All" ||
        item.type === roleFilter;

      const statusMatch =
        statusFilter === "All" ||
        item.status === statusFilter;

      const textMatch = [
        item.company,
        item.contact,
        item.email,
        item.product,
        item.volume,
        item.geography,
        item.terms,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);

      return roleMatch && statusMatch && textMatch;
    });
  }, [inquiries, search, roleFilter, statusFilter]);

  const buyers = inquiries.filter(
    (item) => item.type === "Buyer"
  ).length;

  const sellers = inquiries.filter(
    (item) => item.type === "Seller"
  ).length;

  const newInquiries = inquiries.filter(
    (item) => item.status === "New"
  ).length;

  const active = inquiries.filter(
    (item) => item.status === "Active Deal"
  ).length;

  const closed = inquiries.filter(
    (item) => item.status === "Closed"
  ).length;

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#063b23] p-6 text-white">
        <div className="text-center">
          <h1 className="text-3xl font-bold">
            LHEO GLOBAL ENERGY
          </h1>
          <p className="mt-4 text-lime-300">
            Verifying administrator access...
          </p>
        </div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#032619] to-[#12643d] px-4 py-12">

        <div className="w-full max-w-md">

          <div className="mb-8 text-center text-white">
            <div className="mb-4 text-5xl">🌐</div>

            <h1 className="text-4xl font-bold tracking-tight">
              LHEO
            </h1>

            <h2 className="mt-1 text-2xl font-bold tracking-widest text-lime-400">
              GLOBAL ENERGY
            </h2>

            <p className="mt-4 text-green-100">
              Broker Command Center
            </p>

          </div>

          <form
            onSubmit={signIn}
            className="rounded-3xl bg-white p-8 text-slate-900 shadow-2xl"
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-green-950">
                Administrator Login
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Authorized personnel only.
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {error}
              </div>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold">
                Business Email
              </span>

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter administrator email"
                className="w-full rounded-xl border border-green-200 px-4 py-3 outline-none focus:border-green-700"
              />
            </label>

            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-semibold">
                Password
              </span>

              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-green-200 px-4 py-3 outline-none focus:border-green-700"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-xl bg-green-800 px-6 py-4 font-bold text-white hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Secure Sign In →"}
            </button>

            <Link
              href="/"
              className="mt-5 block text-center text-sm font-medium text-green-800"
            >
              ← Return to LHEO Global Energy
            </Link>

          </form>

          <p className="mt-6 text-center text-xs text-green-200">
            Private international petroleum trade operations
          </p>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f0f8f2] text-slate-900">

      {/* HEADER */}

      <header className="bg-[#063b23] text-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-6">

          <div>
            <h1 className="text-2xl font-bold">
              LHEO GLOBAL
              <span className="text-lime-400">
                {" "}ENERGY
              </span>
            </h1>

            <p className="mt-1 text-sm text-green-200">
              Broker Command Center
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">

            <div className="text-sm">
              <p className="font-semibold text-lime-300">
                Authorized Administrator
              </p>
              <p className="text-green-100">
                {adminEmail}
              </p>
            </div>

            <Link
              href="/demo"
              prefetch={false}
              className="rounded-lg border border-green-400 px-4 py-2 text-sm font-bold hover:bg-white/10"
            >
              Command Center Demo
            </Link>

            <button
              onClick={signOut}
              className="rounded-lg border border-green-400 px-4 py-2 text-sm font-bold hover:bg-white/10"
            >
              Sign Out
            </button>

          </div>

        </div>

      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">

        {/* DASHBOARD TITLE */}

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-green-700">
              Private Broker Operations
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-950">
              Operations Dashboard
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Manage commercial inquiries and transaction progress.
            </p>
          </div>

          <button
            onClick={loadInquiries}
            disabled={loading || saving}
            className="rounded-xl bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "↻ Refresh Records"}
          </button>

        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="mb-6 rounded-xl bg-green-100 p-4 text-sm font-semibold text-green-900">
            {notice}
          </div>
        )}

        {/* LIVE METRICS */}

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">

          <Metric
            label="Total Inquiries"
            value={inquiries.length}
            icon="📥"
          />

          <Metric
            label="Buyers"
            value={buyers}
            icon="🤝"
          />

          <Metric
            label="Suppliers"
            value={sellers}
            icon="🏭"
          />

          <Metric
            label="New Inquiries"
            value={newInquiries}
            icon="🔔"
          />

          <Metric
            label="Active Deals"
            value={active}
            icon="💼"
          />

          <Metric
            label="Closed Deals"
            value={closed}
            icon="✅"
          />

        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Document Intelligence Center</h2>
          <p className="mt-2 text-sm text-slate-600">Review the fictional-data pilot for KYC, counterparty document extraction, and compliance workflows. No production records are connected. Do not upload sensitive documents.</p>
          <Link href="/due-diligence-preview.html" className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-3 font-semibold text-amber-200">Open review pilot</Link>
        </section>

        <SupplierImport supabase={supabase} onImported={loadInquiries} />

        <MatchReview inquiries={inquiries} supabase={supabase} />

        {/* PIPELINE */}

        <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-green-950">
            Commercial Pipeline
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Click a stage to filter inquiries.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">

            {stages.map((stage) => (
              <button
                key={stage}
                onClick={() =>
                  setStatusFilter(
                    statusFilter === stage ? "All" : stage
                  )
                }
                className={`rounded-xl border p-4 text-left transition ${
                  statusFilter === stage
                    ? "border-green-800 bg-green-800 text-white"
                    : "border-green-100 bg-green-50 text-green-950 hover:border-green-600"
                }`}
              >
                <p className="text-sm font-medium">
                  {stage}
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {
                    inquiries.filter(
                      (item) => item.status === stage
                    ).length
                  }
                </p>
              </button>
            ))}

          </div>

        </section>

        {/* INQUIRY MANAGEMENT */}

        <section className="mt-8 rounded-2xl border border-green-100 bg-white p-5 shadow-sm md:p-6">

          <div className="mb-6">

            <h2 className="text-xl font-bold text-green-950">
              Buyer &amp; Supplier Management
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Live submissions from the LHEO Global Energy Commercial Intake Portal.
            </p>

          </div>

          <div className="mb-6 grid gap-3 md:grid-cols-3">

            <input
              aria-label="Search inquiries"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, product, contact..."
              className="rounded-xl border border-green-200 px-4 py-3 text-sm outline-none focus:border-green-700"
            />

            <select
              aria-label="Filter by business role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-green-200 bg-white px-4 py-3 text-sm"
            >
              <option value="All">All Business Roles</option>
              <option value="Buyer">Buyers Only</option>
              <option value="Seller">Suppliers Only</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-green-200 bg-white px-4 py-3 text-sm"
            >
              <option value="All">All Pipeline Stages</option>

              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}

            </select>

          </div>

          <p className="mb-4 text-sm text-slate-500">
            Showing {filtered.length} of {inquiries.length} inquiries
          </p>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[780px] text-left text-sm">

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

                    <td className="p-4 font-semibold text-green-950">
                      {item.company}
                    </td>

                    <td className="p-4">
                      {item.type === "Seller"
                        ? "Supplier"
                        : isDomesticFuelInquiry(item.terms) ? "Domestic Buyer" : item.type}
                    </td>

                    <td className="p-4">
                      {item.product}
                    </td>

                    <td className="p-4">
                      {item.volume}
                    </td>

                    <td className="p-4">
                      <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                        {item.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openInquiry(item)}
                        disabled={saving}
                        className="rounded-lg bg-green-800 px-4 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        View Details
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
                      {loading
                        ? "Loading inquiries..."
                        : "No matching inquiries found."}
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </section>

        {/* SELECTED INQUIRY */}

        {selected && (
          <section className="mt-8 rounded-2xl border border-green-200 bg-white p-6 shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                  Commercial Inquiry Details
                </p>

                <h2 className="mt-2 text-2xl font-bold text-green-950">
                  {selected.company}
                </h2>
              </div>

              <button
                disabled={saving}
                onClick={() => setSelected(null)}
                className="rounded-lg border border-green-200 px-4 py-2 text-sm font-semibold"
              >
                Close Details
              </button>

            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">

              <Detail label="Company" value={selected.company}/>

              <Detail label="Business Role" value={selected.type}/>

              <Detail label="Representative" value={selected.contact}/>

              <Detail label="Business Email" value={selected.email}/>

              <Detail label="Product" value={selected.product}/>

              <Detail label="Volume" value={selected.volume}/>

              <Detail label="Geography" value={selected.geography}/>

              <Detail label="Commercial Terms" value={selected.terms}/>

              <Detail
                label="Received"
                value={
                  selected.created_at
                    ? new Date(selected.created_at).toLocaleString()
                    : ""
                }
              />

            </div>

            <div className="mt-5">
              <Detail
                label="Transaction Notes"
                value={selected.notes}
              />
            </div>

            {selected.type === "Seller" && (
              <SupplierSources key={selected.id} inquiryId={String(selected.id)} supabase={supabase} />
            )}

            <InquiryVerification key={selected.id} inquiryId={String(selected.id)} supabase={supabase} />

            <div className="mt-6 rounded-xl border border-green-100 bg-green-50 p-5">

              <h3 className="font-bold text-green-950">
                Update Pipeline Status
              </h3>

              <div className="mt-4 flex flex-wrap gap-3">

                <select
                  aria-label="New inquiry status"
                  value={newStatus}
                  disabled={saving}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="min-w-[200px] flex-1 rounded-xl border border-green-200 bg-white px-4 py-3"
                >

                  {stages.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}

                </select>

                <button
                  onClick={updateStatus}
                  disabled={saving}
                  className="rounded-xl bg-green-800 px-6 py-3 font-bold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Status"}
                </button>

              </div>

              <p className="mt-3 text-xs text-slate-500">
                Status changes are saved to the LHEO Global Energy database.
              </p>

            </div>

          </section>
        )}

        {/* FUTURE MODULES */}

        <section className="mt-8 rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

          <h2 className="text-xl font-bold text-green-950">
            Upcoming Operations Modules
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            These modules are planned and not yet operational.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {[
              ["🔗", "Commercial Matching Engine"],
              ["📄", "NCNDA Management"],
              ["📑", "IMFPA Management"],
              ["🏦", "SPA & LC Tracking"],
              ["💰", "Commission Ledger"],
              ["🔔", "Automatic Lead Notifications"],
            ].map(([icon, label]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <span className="text-2xl">{icon}</span>

                <h3 className="mt-3 font-bold text-slate-700">
                  {label}
                </h3>

                <span className="mt-3 inline-block rounded-full bg-slate-200 px-3 py-1 text-xs text-slate-600">
                  Planned
                </span>
              </div>
            ))}

          </div>

        </section>

      </div>

      <footer className="mt-8 bg-[#032619] px-6 py-8 text-center text-white">

        <p className="font-bold">
          LHEO GLOBAL ENERGY
        </p>

        <p className="mt-2 text-sm text-green-200">
          Private Broker Operations
        </p>

        <p className="mt-3 text-sm text-lime-300">
          Connect. Verify. Facilitate.
        </p>

        <p className="mt-5 text-xs text-green-200">
          Confidential — Authorized Personnel Only
        </p>

      </footer>

    </main>
  );
}
