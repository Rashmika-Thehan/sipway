"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const CURVE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const FOCUS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const LINKS = [
    { label: "Courses", href: "/courses" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "FAQ", href: "/#faq" },
];

function isCurrent(pathname: string | null, href: string) {
    return pathname !== null && href === "/courses" && pathname.startsWith("/courses");
}

function DesktopLinksView({ pathname }: { pathname: string | null }) {
    return (
        <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((link) => {
                const current = isCurrent(pathname, link.href);
                return (
                    <li key={link.href}>
                        <Link
                            href={link.href}
                            aria-current={current ? "page" : undefined}
                            className={cn(
                                "title-4 block rounded-lg px-3 py-2 text-muted-foreground transition-colors duration-300",
                                CURVE,
                                "hover:bg-muted hover:text-foreground",
                                current && "bg-muted text-foreground",
                                FOCUS,
                            )}
                        >
                            {link.label}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

// Reads the URL. Kept in its own component so the rest of the bar can be prerendered.
function DesktopLinks() {
    const pathname = usePathname();
    return <DesktopLinksView pathname={pathname} />;
}

function MobileLinks({
    onNavigate,
    step,
    rise,
}: {
    onNavigate: () => void;
    step: (index: number) => number;
    rise: number;
}) {
    const pathname = usePathname();
    return (
        <ul className="flex flex-col gap-2">
            {LINKS.map((link, index) => (
                <motion.li
                    key={link.href}
                    initial={{ opacity: 0, y: rise }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: step(index) }}
                >
                    <Link
                        href={link.href}
                        onClick={onNavigate}
                        aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                        className={cn("heading-4 block rounded-lg py-2", FOCUS)}
                    >
                        {link.label}
                    </Link>
                </motion.li>
            ))}
        </ul>
    );
}

export function NavBar({ signedIn }: { signedIn: boolean }) {
    const [open, setOpen] = useState(false);
    const reduce = useReducedMotion();
    const rise = reduce ? 0 : 24;
    const account = signedIn
        ? { label: "My courses", href: "/my-courses" }
        : { label: "Sign in", href: "/login" };

    // Lock page scroll while the mobile menu is open. Escape closes it.
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const step = (index: number) => Math.min(0.1 + index * 0.06, 0.4);

    return (
        <>
            <a
                href="#main"
                className={cn(
                    "button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-border focus:bg-background focus:px-3 focus:py-2",
                    FOCUS,
                )}
            >
                Skip to content
            </a>

            <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
                <nav
                    aria-label="Main"
                    className="flex w-full items-center justify-between gap-6 rounded-2xl border border-border bg-background/70 py-2 pl-4 pr-2 backdrop-blur-md md:w-fit"
                >
                    <Link href="/" aria-label="Sipway home" className={cn("rounded-lg", FOCUS)}>
                        <Logo className="h-8 w-auto" />
                    </Link>

                    <Suspense fallback={<DesktopLinksView pathname={null} />}>
                        <DesktopLinks />
                    </Suspense>

                    <div className="hidden items-center gap-2 md:flex">
                        <ThemeToggle className="rounded-lg" />
                        <Link
                            href={account.href}
                            className={cn(
                                "button-sm rounded-lg border border-border px-3 py-2 transition-[transform,background-color] duration-300",
                                CURVE,
                                "hover:bg-muted active:scale-98",
                                FOCUS,
                            )}
                        >
                            {account.label}
                        </Link>
                    </div>

                    <button
                        type="button"
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        aria-label={open ? "Close menu" : "Open menu"}
                        onClick={() => setOpen((value) => !value)}
                        className={cn(
                            "flex size-10 items-center justify-center rounded-lg transition-colors duration-300 hover:bg-muted md:hidden",
                            CURVE,
                            FOCUS,
                        )}
                    >
                        <span className="flex flex-col gap-1">
                            <span
                                className={cn(
                                    "block h-0.5 w-5 rounded-full bg-foreground transition-transform duration-500",
                                    CURVE,
                                    open && "translate-y-0.75 rotate-45",
                                )}
                            />
                            <span
                                className={cn(
                                    "block h-0.5 w-5 rounded-full bg-foreground transition-transform duration-500",
                                    CURVE,
                                    open && "-translate-y-0.75 -rotate-45",
                                )}
                            />
                        </span>
                    </button>
                </nav>
            </header>

            <AnimatePresence>
                {open ? (
                    <motion.div
                        id="mobile-menu"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="fixed inset-0 z-40 flex flex-col justify-between bg-background/95 px-6 pb-8 pt-24 backdrop-blur-xl md:hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: EASE }}
                    >
                        <MobileLinks onNavigate={() => setOpen(false)} step={step} rise={rise} />

                        <motion.div
                            className="flex items-center gap-2"
                            initial={{ opacity: 0, y: rise }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, ease: EASE, delay: step(LINKS.length) }}
                        >
                            <Link
                                href={account.href}
                                onClick={() => setOpen(false)}
                                className={cn(
                                    "button-md flex-1 rounded-lg bg-brand px-3 py-2 text-center text-brand-foreground transition-[transform,background-color] duration-300",
                                    CURVE,
                                    "hover:bg-brand/90 active:scale-98",
                                    FOCUS,
                                )}
                            >
                                {account.label}
                            </Link>
                            <ThemeToggle className="rounded-lg" />
                        </motion.div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </>
    );
}