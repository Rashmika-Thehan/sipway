export default function AdminLoading() {
    return (
        <div className="space-y-8" role="status">
            <span className="sr-only">Loading</span>
            <div className="h-8 w-1/4 rounded-lg bg-muted" aria-hidden="true" />
            <div className="h-64 w-full rounded-2xl border border-border bg-card" aria-hidden="true" />
        </div>
    );
}