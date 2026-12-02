"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import type { createClient } from "@/lib/supabase/client";

export const checks = {
  company_identity: "Company identity",
  representative_authority: "Representative authority",
  volume_and_units: "Volume and units",
  delivery_terms: "Delivery terms",
} as const;

const statuses = {
  pending: "Pending",
  confirmed: "Confirmed",
  follow_up: "Needs follow-up",
} as const;

type Check = keyof typeof checks;
type Status = keyof typeof statuses;
type Entry = {
  id: number;
  status: Status;
  evidence_note: string;
  reviewer_id: string;
  reviewer_email: string | null;
  reviewed_at: string;
};

export const checkKeys = Object.keys(checks) as Check[];
const statusKeys = Object.keys(statuses) as Status[];
const fields = "id,status,evidence_note,reviewer_id,reviewer_email,reviewed_at";
const inputClass = "mt-1 w-full rounded-lg border border-green-200 bg-white px-3 py-2";

export default function InquiryVerification({
  inquiryId,
  supabase,
}: {
  inquiryId: string;
  supabase: ReturnType<typeof createClient>;
}) {
  const [check, setCheck] = useState<Check>("company_identity");
  const [status, setStatus] = useState<Status>("pending");
  const [note, setNote] = useState("");
  const [history, setHistory] = useState<Partial<Record<Check, Entry[]>>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [revision, setRevision] = useState(0);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const results = await Promise.all(checkKeys.map(async (key) => {
          const { data, error } = await supabase
            .from("inquiry_verification_events")
            .select(fields)
            .eq("inquiry_id", inquiryId)
            .eq("check_key", key)
            .order("id", { ascending: false })
            .limit(20);
          if (error) throw error;
          return [key, data as Entry[]] as const;
        }));
        if (active) setHistory(Object.fromEntries(results));
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [inquiryId, revision, supabase]);

  function reload() {
    setLoading(true);
    setLoadError(false);
    setRevision((value) => value + 1);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const evidenceNote = note.trim();
    if (saving.current || loading || loadError || !evidenceNote) return;
    saving.current = true;
    setIsSaving(true);
    setFeedback("");
    try {
      const { error } = await supabase.from("inquiry_verification_events").insert({
        inquiry_id: inquiryId,
        check_key: check,
        status,
        evidence_note: evidenceNote,
      });
      if (error) throw error;
      setNote("");
      setFeedback("Verification entry saved.");
      reload();
    } catch {
      setFeedback("Could not confirm the save. Refresh the history before trying again.");
      reload();
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  const entries = history[check] ?? [];

  return (
    <section className="mt-6 rounded-xl border border-green-200 p-5" aria-labelledby="verification-heading">
      <h3 id="verification-heading" className="font-bold text-green-950">Verification record</h3>
      <p className="mt-1 text-sm text-slate-600">
        Record what you reviewed or what needs follow-up. Entries are stored separately from the inquiry and its pipeline status.
      </p>
      {loading && <p className="mt-3 text-sm" role="status">Loading verification history…</p>}
      {loadError && (
        <p className="mt-3 text-sm text-red-800" role="alert">
          Verification history is unavailable. The database migration may still need to be installed.
        </p>
      )}
      {!loading && (
        <button type="button" onClick={reload} disabled={isSaving} className="mt-2 min-h-11 text-sm font-semibold text-green-800 underline">
          Refresh history
        </button>
      )}
      {!loading && !loadError && (
        <dl className="my-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {checkKeys.map((key) => {
            const latest = history[key]?.[0];
            return (
              <div key={key} className="rounded-lg bg-green-50 p-3 text-sm">
                <dt className="font-semibold">{checks[key]}</dt>
                <dd>{latest ? statuses[latest.status] : "Pending · no entry"}</dd>
              </div>
            );
          })}
        </dl>
      )}
      <form onSubmit={save} className="mt-3">
        <fieldset disabled={loading || loadError || isSaving} className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Check
              <select value={check} onChange={(event) => setCheck(event.target.value as Check)} className={inputClass}>
                {checkKeys.map((key) => <option key={key} value={key}>{checks[key]}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Result
              <select value={status} onChange={(event) => setStatus(event.target.value as Status)} className={inputClass}>
                {statusKeys.map((key) => <option key={key} value={key}>{statuses[key]}</option>)}
              </select>
            </label>
          </div>
          <label className="text-sm font-semibold">
            Evidence or follow-up note
            <textarea value={note} onChange={(event) => setNote(event.target.value)} className={inputClass} required maxLength={2000} rows={3} />
          </label>
          <button type="submit" disabled={!note.trim()} className="min-h-11 justify-self-start rounded-lg bg-green-800 px-4 font-semibold text-white disabled:opacity-50">
            {isSaving ? "Saving…" : "Record verification"}
          </button>
        </fieldset>
      </form>
      <p aria-live="polite" className="mt-2 text-sm">{feedback}</p>
      {!loading && !loadError && (
        <div className="mt-4">
          <h4 className="font-semibold">Recent history for {checks[check].toLowerCase()}</h4>
          {entries.length === 0 && <p className="mt-1 text-sm text-slate-600">No entries yet.</p>}
          <ul className="mt-2 divide-y divide-green-100">
            {entries.map((entry) => (
              <li key={entry.id} className="py-3 text-sm [overflow-wrap:anywhere]">
                <p className="font-semibold">{statuses[entry.status]}</p>
                <p className="mt-1 whitespace-pre-wrap">{entry.evidence_note}</p>
                <p className="mt-1 text-slate-600">{entry.reviewer_email || entry.reviewer_id} · {new Date(entry.reviewed_at).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
