import Link from "next/link";
import { ArrowRight, Infinity as InfinityIcon, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/reveal";
import { HeroVisual } from "@/components/landing/hero-visual";

export function Hero() {
    return (
        <section className="mx-auto w-full max-w-6xl px-6 pb-24 pt-24">
            <Reveal onMount>
                <h1 className="text-gradient-hero heading-4 sm:heading-2 lg:heading-1 max-w-[680px] pb-2">
                    <span className="block">Buy a course once.</span>
                    <span className="block">Watch it for life.</span>
                </h1>
            </Reveal>

            <Reveal onMount delay={0.1} className="mt-6">
                <p className="title-2 max-w-[680px] text-muted-foreground">
                    Sipway is an online course platform made for learners in Sri Lanka. Pay in rupees by card,
                    then stream the videos and download the documents whenever you like.
                </p>
            </Reveal>

            <Reveal onMount delay={0.2} className="mt-8">
                <Link
                    href="/#courses"
                    className="button-md inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-brand-foreground transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand/90 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                    Browse courses
                    <ArrowRight size={20} weight="bold" />
                </Link>
            </Reveal>

            <Reveal onMount delay={0.3} className="mt-6">
                <ul className="body-6 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
                    <li className="flex items-center gap-2">
                        <InfinityIcon size={16} />
                        Lifetime access on every course
                    </li>
                    <li className="flex items-center gap-2">
                        <ShieldCheck size={16} />
                        Secure card payment through PayHere
                    </li>
                </ul>
            </Reveal>

            <Reveal onMount delay={0.4} className="mt-16">
                <HeroVisual />
            </Reveal>
        </section>
    );
}