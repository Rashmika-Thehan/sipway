import { DownloadSimple, Eye, Infinity as InfinityIcon, PlayCircle } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/reveal";

const BENEFITS = [
    {
        icon: InfinityIcon,
        title: "Pay once, own it",
        body: "One payment in rupees gives you the course for good. There is no subscription and no renewal date.",
    },
    {
        icon: PlayCircle,
        title: "Pick up where you stopped",
        body: "Videos remember your place, so you can move between your phone and your computer without hunting for the spot.",
    },
    {
        icon: DownloadSimple,
        title: "Keep the documents",
        body: "Download the PDFs and notes that come with a course, where the course allows it, and read them offline.",
    },
    {
        icon: Eye,
        title: "See what you get first",
        body: "Every course page lists each lesson before you pay, and some courses open preview lessons for free.",
    },
];

export function Benefits() {
    return (
        <section aria-labelledby="benefits-heading" className="mx-auto w-full max-w-6xl px-6 py-24">
            <Reveal>
                <h2 id="benefits-heading" className="heading-4 sm:heading-3 max-w-[680px] text-balance">
                    What you get with Sipway
                </h2>
            </Reveal>

            <ul className="mt-12 grid gap-4 md:grid-cols-2">
                {BENEFITS.map(({ icon: Icon, title, body }, index) => (
                    <li key={title}>
                        <Reveal delay={index * 0.06} className="h-full">
                            <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6">
                                <Icon size={24} className="text-brand" />
                                <div className="space-y-2">
                                    <h3 className="heading-6">{title}</h3>
                                    <p className="body-3 text-pretty text-muted-foreground">{body}</p>
                                </div>
                            </article>
                        </Reveal>
                    </li>
                ))}
            </ul>
        </section>
    );
}