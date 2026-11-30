import Link from "next/link";
import { Logo } from "@/components/logo";
import { siteConfig } from "@/lib/site-config";

const LINK =
    "body-6 rounded-lg text-muted-foreground transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const EXPLORE = [
    { label: "Courses", href: "/#courses" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "FAQ", href: "/#faq" },
    { label: "Sign in", href: "/login" },
];

const LEGAL = [
    { label: "Terms of service", href: "/terms" },
    { label: "Privacy policy", href: "/privacy" },
    { label: "Refund policy", href: "/refunds" },
];

export function SiteFooter() {
    const hasEmail = !siteConfig.supportEmail.includes("{{");

    return (
        <footer className="border-t border-border">
            <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-16 md:grid-cols-[2fr_1fr_1fr]">
                <div className="space-y-4">
                    <Logo className="h-8 w-auto" />
                    <p className="body-6 max-w-xs text-pretty text-muted-foreground">
                        Online courses made for learners in Sri Lanka.
                    </p>
                    <p className="body-6 text-muted-foreground">
                        Support:{" "}
                        {hasEmail ? (
                            <a href={`mailto:${siteConfig.supportEmail}`} className="text-foreground underline underline-offset-4">
                                {siteConfig.supportEmail}
                            </a>
                        ) : (
                            siteConfig.supportEmail
                        )}
                    </p>
                </div>

                <nav aria-label="Explore" className="space-y-3">
                    <p className="title-4">Explore</p>
                    <ul className="space-y-2">
                        {EXPLORE.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className={LINK}>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav aria-label="Legal" className="space-y-3">
                    <p className="title-4">Legal</p>
                    <ul className="space-y-2">
                        {LEGAL.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className={LINK}>
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            <div className="mx-auto w-full max-w-6xl px-6 pb-8">
                <p className="caption-2 text-muted-foreground">© Sipway</p>
            </div>
        </footer>
    );
}