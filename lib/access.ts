import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type AccessState = "guest" | "signed_in" | "owner";

export const getAccessState = cache(async (courseId: string): Promise<AccessState> => {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (!claims) return "guest";

    const { data: enrollment } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", claims.sub)
        .eq("course_id", courseId)
        .is("revoked_at", null)
        .maybeSingle();

    return enrollment ? "owner" : "signed_in";
});