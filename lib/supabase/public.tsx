import { createClient } from "@supabase/supabase-js";

// For public data only. It acts as a visitor, so the database access rules apply.
export function createPublicClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        { auth: { persistSession: false, autoRefreshToken: false } },
    );
}