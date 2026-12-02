"use client";

import { type FormEvent, useState } from "react";
import type { createClient } from "@/lib/supabase/client";

type Database = ReturnType<typeof createClient>;
type SupplierRecord = {
  company: string;
  contact: { name: string; email: string };
  gmail_thread_id: string;
  reported: { products: string[]; ports: string[]; terms?: string };
  messages: { gmail_message_id: string; subject: string; body: string }[];
  commercial_offer: { filename: string };
};

const control = "mt-1 block w-full rounded-lg border border-green-200 bg-white p-2 text-sm";
const button = "min-h-11 rounded-lg bg-green-800 px-4 font-semibold text-white disabled:opacity-50";

function validRecord(record: SupplierRecord | null): record is SupplierRecord {
  return Boolean(record && typeof record.company === "string" && record.company.trim()
    && typeof record.contact?.name === "string" && record.contact.name.trim()
    && typeof record.contact?.email === "string" && record.contact.email.trim()
    && /^[a-f0-9]{8,64}$/.test(record.gmail_thread_id)
    && Array.isArray(record.reported?.products) && record.reported.products.every((value) => typeof value === "string")
    && Array.isArray(record.reported?.ports) && record.reported.ports.every((value) => typeof value === "string")
    && Array.isArray(record.messages) && record.messages.length > 0 && record.messages.length <= 100
    && record.messages.every((message) => typeof message?.gmail_message_id === "string" && typeof message?.body === "string")
    && typeof record.commercial_offer?.filename === "string");
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SupplierImport({ supabase, onImported }: { supabase: Database; onImported: () => Promise<void> }) {
  const [preview, setPreview] = useState<{ record: SupplierRecord; pdf: string } | null>(null);
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState("");

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const recordFile = form.get("record");
    const offer = form.get("offer");
    setPreview(null);
    setNotice("");
    setWorking(true);
    try {
      if (!(recordFile instanceof File) || recordFile.size > 1048576 || !recordFile.size
        || !(offer instanceof File) || !offer.size || offer.size > 5242880) {
        throw new Error("Choose a record JSON up to 1 MB and an offer PDF up to 5 MB.");
      }
      const record: SupplierRecord | null = JSON.parse(await recordFile.text());
      if (!validRecord(record)) throw new Error("The JSON is missing required supplier or email information.");
      if (offer.name !== record.commercial_offer.filename || await offer.slice(0, 5).text() !== "%PDF-") {
        throw new Error("Choose the original PDF listed in the supplier record.");
      }
      const bytes = new Uint8Array(await offer.arrayBuffer());
      let binary = "";
      for (let offset = 0; offset < bytes.length; offset += 16384) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
      }
      setPreview({ record, pdf: btoa(binary) });
    } catch (error) {
      setNotice(error instanceof SyntaxError ? "The supplier record is not valid JSON." : error instanceof Error ? error.message : "Could not read the package.");
    } finally {
      setWorking(false);
    }
  }

  async function save() {
    if (!preview || working) return;
    setWorking(true);
    setNotice("");
    try {
      const { data, error } = await supabase.rpc("import_supplier_thread", {
        p_record: preview.record, p_pdf: preview.pdf,
      });
      if (error || !data) {
        setNotice(error?.code === "PGRST202"
          ? "The import database migration is not available in this environment."
          : "The import could not be confirmed. Retrying the same thread will reuse its existing record.");
        return;
      }
      setNotice(`Supplier import available in the pipeline · inquiry ${data}`);
      setPreview(null);
      await onImported();
    } catch {
      setNotice("The import could not be confirmed. Retrying the same thread will reuse its existing record.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <details className="mt-8 rounded-xl border border-green-200 bg-white p-5">
      <summary className="cursor-pointer font-bold text-green-950">Import a supplier email thread</summary>
      <p className="mt-2 text-sm text-slate-600">
        Unzip the import package, then choose the record JSON and original offer PDF. Review them before saving.
      </p>
      <form className="mt-3" onSubmit={prepare} onChange={() => { setPreview(null); setNotice(""); }}>
        <fieldset disabled={working} className="grid gap-3">
          <label>Supplier record JSON<input name="record" type="file" accept=".json,application/json" required className={control} /></label>
          <label>Original offer PDF<input name="offer" type="file" accept=".pdf,application/pdf" required className={control} /></label>
          <button className={`${button} justify-self-start`} type="submit">Preview import</button>
        </fieldset>
      </form>
      {preview && (
        <div className="mt-4 rounded-lg border border-green-100 bg-green-50 p-4 [overflow-wrap:anywhere]">
          <p className="font-bold">{preview.record.company} · Screening · Pending verification</p>
          <p>{preview.record.contact.name} · {preview.record.contact.email}</p>
          <p>{preview.record.reported.products.join(", ")} · {preview.record.reported.ports.join(", ")}</p>
          <p>{preview.record.messages.length} emails · {preview.record.commercial_offer.filename}</p>
          <button className={`${button} mt-3`} type="button" onClick={save} disabled={working}>
            {working ? "Saving…" : "Save supplier import"}
          </button>
        </div>
      )}
      <p aria-live="polite" className="mt-2 text-sm">{notice}</p>
    </details>
  );
}

export function SupplierSources({ supabase, inquiryId }: { supabase: Database; inquiryId: string }) {
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);

  async function fetchSource(kind: "record" | "offer") {
    setWorking(true);
    setNotice("");
    try {
      const fields = kind === "record" ? "source_record" : "offer_filename,offer_base64";
      const { data, error } = await supabase.from("supplier_thread_imports").select(fields).eq("inquiry_id", inquiryId).maybeSingle();
      if (error) throw error;
      if (!data) {
        setNotice("No supplier email thread is linked to this inquiry.");
      } else if (kind === "record" && "source_record" in data) {
        download(new Blob([JSON.stringify(data.source_record, null, 2)], { type: "application/json" }), "supplier-email-record.json");
      } else if ("offer_base64" in data && "offer_filename" in data
        && typeof data.offer_base64 === "string" && typeof data.offer_filename === "string") {
        const bytes = Uint8Array.from(atob(data.offer_base64), (character) => character.charCodeAt(0));
        download(new Blob([bytes], { type: "application/pdf" }), data.offer_filename);
      }
    } catch {
      setNotice("Could not retrieve the supplier source records.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <details className="mt-5 rounded-lg border border-green-200 p-4">
      <summary className="cursor-pointer font-semibold text-green-950">Imported supplier source records</summary>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={button} disabled={working} onClick={() => fetchSource("record")}>Download email record</button>
        <button type="button" className={button} disabled={working} onClick={() => fetchSource("offer")}>Download offer PDF</button>
      </div>
      <p role="status" className="mt-2 text-sm">{notice}</p>
    </details>
  );
}
