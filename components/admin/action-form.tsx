"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Trash } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/auth/form-message";
import type { ActionState } from "@/app/admin/courses/content-actions";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

// A small form that shows its own error or confirmation message.
export function ActionForm({
    action,
    fields,
    className,
    children,
}: {
    action: Action;
    fields: Record<string, string>;
    className?: string;
    children: React.ReactNode;
}) {
    const [state, formAction] = useActionState(action, null);
    return (
        <form action={formAction} className={className}>
            {Object.entries(fields).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
            ))}
            {children}
            <FormMessage error={state?.error} message={state?.message} />
        </form>
    );
}

export function PendingButton({
    children,
    label,
    disabled,
}: {
    children: React.ReactNode;
    label?: string;
    disabled?: boolean;
}) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" variant="outline" size="sm" disabled={pending || disabled} aria-label={label}>
            {children}
        </Button>
    );
}

// Two steps: first click asks, second click does it.
export function ConfirmDelete({ label, prompt }: { label: string; prompt: string }) {
    const [confirming, setConfirming] = useState(false);
    const { pending } = useFormStatus();

    if (!confirming) {
        return (
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(true)}>
                <Trash size={16} />
                {label}
            </Button>
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-muted p-3">
            <p className="body-6">{prompt}</p>
            <Button type="submit" variant="destructive" size="sm" disabled={pending}>
                {pending ? "Deleting…" : "Yes, delete"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(false)}>
                Cancel
            </Button>
        </div>
    );
}