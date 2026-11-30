import "server-only";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";

// For pages. Anyone who is not an admin gets the normal 404, so /admin looks like it does not exist.
export async function requireAdmin() {
    const { supabase, claims } = await requireUser("/admin");
    const { data: profile } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", claims.sub)
        .single();
    if (profile?.role !== "admin") notFound();
    return { supabase, userId: claims.sub, name: profile.full_name ?? claims.email ?? "Admin" };
}

// For server actions. Every action checks again, because the browser can call an action directly.
export async function assertAdmin() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (!claims) return null;
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", claims.sub).single();
    if (profile?.role !== "admin") return null;
    return { supabase, userId: claims.sub };
}