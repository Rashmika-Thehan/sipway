import Link from "next/link";
import { FileText, Infinity as InfinityIcon, PlayCircle } from "@phosphor-icons/react/dist/ssr";
import { getAccessState } from "@/lib/access";
import { formatPrice, plural } from "@/lib/format";

const BUTTON =
    "button-md flex w-full items-center justify-center rounded-lg px-3 py-2 transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function PurchaseSkeleton() {
    return (
        <div className="space-y-6 rounded-2xl border border-border bg-card p-6" aria-hidden="true">
            <div className="h-10 w-1/2 rounded-lg bg-muted" />
            <div className="h-10 w-full rounded-lg bg-muted" />
            <div className="h-16 w-full rounded-lg bg-muted" />
        </div>
    );
}

export async function PurchasePanel({
    courseId,
    slug,
    priceCents,
    videoCount,
    documentCount,
}: {
    courseId: string;
    slug: string;
    priceCents: number;
    videoCount: number;
    documentCount: number;
}) {
    const access = await getAccessState(courseId);

    return (
        <aside aria-label="Buy this course" className="rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
            <div className="space-y-6">
                <div className="space-y-1">
                    <p className="heading-4">{formatPrice(priceCents)}</p>
                    <p className="caption-2 text-muted-foreground">One payment. Lifetime access.</p>
                </div>

                {access === "guest" ? (
                    <Link
                        href={`/login?next=${encodeURIComponent(`/courses/${slug}`)}`}
                        className={`${BUTTON} bg-brand text-brand-foreground hover:bg-brand/90`}
                    >
                        Sign in to buy
                    </Link>
                ) : null}

                {access === "signed_in" ? (
                    <div className="space-y-2">
                        <button
                            type="button"
                            disabled
                            className={`${BUTTON} cursor-not-allowed bg-muted text-muted-foreground`}
                        >
                            Buy now
                        </button>
                        <p className="caption-2 text-muted-foreground">Checkout is not available yet.</p>
                    </div>
                ) : null}

                {access === "owner" ? (
                    <div className="space-y-2">
                        <Link href="/my-courses" className={`${BUTTON} bg-brand text-brand-foreground hover:bg-brand/90`}>
                            Go to course
                        </Link>
                        <p className="caption-2 text-muted-foreground">You own this course.</p>
                    </div>
                ) : null}

                <ul className="body-6 space-y-3">
                    <li className="flex items-center gap-3">
                        <InfinityIcon size={20} className="text-brand" />
                        Lifetime access
                    </li>
                    {videoCount > 0 ? (
                        <li className="flex items-center gap-3">
                            <PlayCircle size={20} className="text-brand" />
                            {plural(videoCount, "video lesson")}
                        </li>
                    ) : null}
                    {documentCount > 0 ? (
                        <li className="flex items-center gap-3">
                            <FileText size={20} className="text-brand" />
                            {plural(documentCount, "document")}
                        </li>
                    ) : null}
                </ul>
            </div>
        </aside>
    );
}