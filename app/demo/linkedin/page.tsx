import { createServerClient } from "@supabase/ssr";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LinkedInDesk from "./linkedin-desk";

export const metadata: Metadata = {
  title: "LinkedIn Intelligence & Broker Academy | LHEO Global Energy",
  robots: { index: false, follow: false },
};

async function hasDemoAccess() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;

  try {
    const supabase = createServerClient(url, key, {
      cookies: { getAll: () => cookieStore.getAll() },
    });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return false;

    const { data: admin, error: adminError } = await supabase
      .from("ofarming_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    return !adminError && admin?.user_id === user.id;
  } catch {
    return false;
  }
}

export default async function LinkedInPage() {
  if (!(await hasDemoAccess())) redirect("/admin");

  return <LinkedInDesk />;
}
