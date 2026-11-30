import "server-only";
import { createClient } from "@supabase/supabase-js";

// Uses the secret key, so it ignores the database access rules.
// Only import this in server code, and only after checking the person is an admin.
export function createAdminClient() {
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!key) throw new Error("SUPABASE_SECRET_KEY is not set");
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}