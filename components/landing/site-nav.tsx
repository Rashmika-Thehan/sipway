import { createClient } from "@/lib/supabase/server";
import { NavBar } from "@/components/landing/nav-bar";

export async function SiteNav() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    return <NavBar signedIn={Boolean(data?.claims)} />;
}