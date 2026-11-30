import Link from "next/link";
import { Logo } from "@/components/logo";
import { PrimaryCta } from "@/components/landing/primary-cta";

export default function NotFound() {
    return (
        <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center gap-8 p-6">
            <Link href="/" aria-label="Sipway home" className="self-start">
                <Logo className="h-8 w-auto" />
            </Link>
            <div className="space-y-4">
                <p className="caption-1 text-muted-foreground">Error 404</p>
                <h1 className="heading-4 sm:heading-3 text-balance">We could not find that page</h1>
                <p className="body-3 text-pretty text-muted-foreground">
                    The link may be broken, or the page may have moved. Head back and pick a course from the list.
                </p>
            </div>
            <div>
                <PrimaryCta />
            </div>
        </main>
    );
}