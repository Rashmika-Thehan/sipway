import { cn } from "@/lib/utils";

const STYLES = {
    draft: "bg-muted text-muted-foreground",
    published: "bg-brand text-brand-foreground",
    archived: "bg-muted text-muted-foreground",
} as const;

const LABELS = { draft: "Draft", published: "Published", archived: "Archived" } as const;

export function StatusBadge({ status }: { status: keyof typeof STYLES }) {
    return <span className={cn("caption-3 inline-block rounded-lg px-2 py-0.5", STYLES[status])}>{LABELS[status]}</span>;
}