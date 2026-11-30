import { CreditCard, PlayCircle, UserPlus } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/reveal";

const STEPS = [
    {
        icon: UserPlus,
        title: "Create a free account",
        body: "Sign up with Google or your email. We send you a link to verify it.",
    },
    {
        icon: CreditCard,
        title: "Buy the course you want",
        body: "Pay in rupees by card on the PayHere checkout. Access opens as soon as the payment is confirmed.",
    },
    {
        icon: PlayCircle,
        title: "Learn for as long as you like",
        body: "Watch the videos, download the documents, and come back any time. Your access has no end date.",
    },
];

export function HowItWorks() {
    return (
        <section
            id="how-it-works"
            aria-labelledby="how-heading"
            className="mx-auto w-full max-w-6xl px-6 py-24"
        >
            <Reveal>
                <h2 id="how-heading" className="heading-4 sm:heading-3 max-w-[680px] text-balance">
                    How it works
                </h2>
            </Reveal>

            <ol className="mt-12 grid gap-4 md:grid-cols-3">
                {STEPS.map(({ icon: Icon, title, body }, index) => (
                    <li key={title}>
                        <Reveal delay={index * 0.06} className="h-full">
                            <div className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6">
                                <div className="flex items-center justify-between">
                                    <span className="flex size-12 items-center justify-center rounded-lg bg-muted text-brand">
                                        <Icon size={24} />
                                    </span>
                                    <span className="caption-1 text-muted-foreground">Step {index + 1}</span>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="heading-6">{title}</h3>
                                    <p className="body-3 text-pretty text-muted-foreground">{body}</p>
                                </div>
                            </div>
                        </Reveal>
                    </li>
                ))}
            </ol>
        </section>
    );
}