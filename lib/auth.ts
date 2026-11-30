import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Use at the top of any page that needs a signed in user.
// getClaims() checks the token signature, so a forged cookie does not pass.
export async function requireUser(nextPath = "/my-courses") {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return { supabase, claims: data.claims };
}
