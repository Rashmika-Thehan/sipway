"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/auth/form-message";
import { StatusBadge } from "@/components/admin/status-badge";
import { setCourseStatus } from "@/app/admin/courses/actions";

type Status = "draft" | "published" | "archived";

const HELP: Record<Status, string> = {
    draft: "Only admins can see this course. Publish it when it is ready.",
    published: "Visible in the catalog. Anyone can buy it.",
    archived: "Hidden from the catalog. People who bought it keep their access.",
};

export function StatusControls({ courseId, status }: { courseId: string; status: Status }) {
    const [state, action, pending] = useActionState(setCourseStatus, null);
    const [confirming, setConfirming] = useState(false);

    return (
        <form action={action} className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <input type="hidden" name="courseId" value={courseId} />

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <h2 className="title-2">Status</h2>
                    <StatusBadge status={status} />
                </div>
                <p className="body-6 text-muted-foreground">{HELP[status]}</p>
            </div>

            <FormMessage error={state?.error} message={state?.message} />

            {confirming ? (
                <div className="space-y-3 rounded-lg bg-muted p-4">
                    <p className="body-5">Archive this course? It disappears from the catalog. People who bought it keep access.</p>
                    <div className="flex gap-2">
                        <Button type="submit" name="status" value="archived" variant="destructive" disabled={pending}>
                            Archive course
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setConfirming(false)}>
                            Cancel
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {status !== "published" ? (
                        <Button
                            type="submit"
                            name="status"
                            value={status === "archived" ? "draft" : "published"}
                            disabled={pending}
                            className={status === "archived" ? undefined : "bg-brand text-brand-foreground hover:bg-brand/90"}
                            variant={status === "archived" ? "outline" : "default"}
                        >
                            {status === "archived" ? "Move to draft" : "Publish"}
                        </Button>
                    ) : (
                        <Button type="submit" name="status" value="draft" variant="outline" disabled={pending}>
                            Move to draft
                        </Button>
                    )}
                    {status !== "archived" ? (
                        <Button type="button" variant="outline" onClick={() => setConfirming(true)}>
                            Archive
                        </Button>
                    ) : null}
                </div>
            )}
        </form>
    );
}