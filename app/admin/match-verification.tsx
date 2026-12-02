"use client";

import { useEffect, useState } from "react";
import type { createClient } from "@/lib/supabase/client";
import { checks, checkKeys } from "./inquiry-verification";

type Result = { role: string; check: string; status: string | undefined };

export default function MatchVerification({
  buyerId,
  supplierId,
  supabase,
}: {
  buyerId: string;
  supplierId: string;
  supabase: ReturnType<typeof createClient>;
}) {
  const [results, setResults] = useState<Result[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const parties = [["Buyer", buyerId], ["Supplier", supplierId]] as const;
        const latest = await Promise.all(parties.flatMap(([role, id]) => checkKeys.map(async (key) => {
          const { data, error } = await supabase.from("inquiry_verification_events")
            .select("status")
            .eq("inquiry_id", id)
            .eq("check_key", key)
            .order("id", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          return { role, check: checks[key], status: data?.status };
        })));
        if (active) setResults(latest);
      } catch {
        if (active) setFailed(true);
      }
    }

    void load();
    return () => { active = false; };
  }, [buyerId, supplierId, supabase]);

  if (failed) return <p role="status">Verification status is unavailable. Check the inquiry records before proceeding.</p>;
  if (!results) return <p role="status">Checking verification records…</p>;

  const unresolved = results.filter((result) => result.status !== "confirmed");
  if (!unresolved.length) return <p>All listed verification checks have recorded confirmations. Review the commercial terms before proceeding.</p>;

  return (
    <div role="status">
      <p className="mt-2 font-semibold">Unresolved verification checks</p>
      <ul className="ml-5 list-disc">
        {unresolved.map(({ role, check, status }) => (
          <li key={`${role}-${check}`}>
            {role} · {check} · {status === "follow_up" ? "Needs follow-up" : status === "pending" ? "Pending" : "No confirmation recorded"}
          </li>
        ))}
      </ul>
    </div>
  );
}
