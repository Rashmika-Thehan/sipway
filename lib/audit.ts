import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export async function logAudit(
    adminId: string,
    action: string,
    target: string,
    details?: Record<string, unknown>,
) {
    const { error } = await createAdminClient()
        .from("audit_log")
        .insert({ admin_id: adminId, action, target, details: details ?? null });
    if (error) console.error("audit log failed", error.message);
}