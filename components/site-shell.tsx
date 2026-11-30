import { Suspense } from "react";
import { SiteNav } from "@/components/landing/site-nav";
import { NavBar } from "@/components/landing/nav-bar";
import { SiteFooter } from "@/components/site-footer";

export function SiteShell({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Suspense fallback={<NavBar signedIn={false} />}>
                <SiteNav />
            </Suspense>
            <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-6 pb-24 pt-24 outline-none">
                {children}
            </main>
            <SiteFooter />
        </>
    );
}