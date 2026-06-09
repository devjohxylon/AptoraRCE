"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type WaitlistState = { ok: boolean; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function joinWaitlist(
  _prev: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const serverPop = String(formData.get("server_pop") ?? "").trim() || null;
  const referral = String(formData.get("referral") ?? "").trim() || null;

  if (!EMAIL_RE.test(email)) {
    return { ok: false, message: "Enter a valid email address." };
  }

  if (!isSupabaseConfigured()) {
    // Demo mode: accept without persisting so the UI is fully clickable.
    return { ok: true, message: "You're on the list! (demo mode — connect Supabase to persist)" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("waitlist")
    .insert({ email, server_pop: serverPop, referral });

  if (error) {
    if (error.code === "23505") {
      return { ok: true, message: "You're already on the list — see you soon!" };
    }
    return { ok: false, message: "Something went wrong. Try again in a moment." };
  }

  return { ok: true, message: "You're on the list! We'll be in touch." };
}
