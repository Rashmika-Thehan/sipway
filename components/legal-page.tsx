import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";
import { createPublicClient } from "@/lib/supabase/public";

async function LegalBody({ slug }: { slug: string }) {
    const supabase = createPublicClient();
    const { data, error } = await supabase
        .from("pages")
        .select("title, body, updated_at")
        .eq("slug", slug)
        .maybeSingle();

    if (error) {
        return (
            <p role="alert" className="body-3 text-destructive">
                This page could not be loaded. Refresh to try again.
            </p>
        );
    }
    if (!data) notFound();

    const updated = new Intl.DateTimeFormat("en-GB", {
        dateStyle: "long",
        timeZone: "Asia/Colombo",
    }).format(new Date(data.updated_at));

    return (
        <article className="space-y-8">
            <header className="space-y-2">
                <h1 className="heading-4 sm:heading-3 text-balance">{data.title}</h1>
                <p className="caption-2 text-muted-foreground">Last updated {updated}</p>
            </header>
            <div className="space-y-4">
                {data.body
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((paragraph: string, index: number) => (
                        <p key={index} className="body-3 text-pretty whitespace-pre-line">
                            {paragraph}
                        </p>
                    ))}
            </div>
        </article>
    );
}

function LegalSkeleton() {
    return (
        <div className="space-y-4" aria-hidden="true">
            <div className="h-10 w-2/3 rounded-lg bg-muted" />
            <div className="h-4 w-1/4 rounded-lg bg-muted" />
            <div className="h-4 w-full rounded-lg bg-muted" />
            <div className="h-4 w-5/6 rounded-lg bg-muted" />
        </div>
    );
}

export function LegalPage({ slug }: { slug: string }) {
    return (
        <>
            <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 pt-6">
                <Link href="/" aria-label="Sipway home">
                    <Logo className="h-8 w-auto" />
                </Link>
                <Link
                    href="/"
                    className="body-5 flex items-center gap-2 text-muted-foreground transition-colors duration-300 hover:text-foreground"
                >
                    <ArrowLeft size={16} />
                    Back to home
                </Link>
            </header>
            <main id="main" className="mx-auto w-full max-w-3xl px-6 py-16">
                <Suspense fallback={<LegalSkeleton />}>
                    <LegalBody slug={slug} />
                </Suspense>
            </main>
            <SiteFooter />
        </>
    );
}