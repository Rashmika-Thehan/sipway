"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    CustomEase.create("base", "0.22, 1, 0.36, 1");
}

// Two sentences, each on its own line group, so the line breaks fall where the thought breaks.
const SENTENCES = [
    "Pay one time, in rupees.",
    "Your course stays in your account for life, ready whenever you are.",
];

export function Tagline() {
    const root = useRef<HTMLElement>(null);

    useEffect(() => {
        const element = root.current;
        if (!element) return;

        const media = gsap.matchMedia();

        // With reduced motion on, nothing here runs and the words stay at full colour.
        media.add("(prefers-reduced-motion: no-preference)", () => {
            const words = gsap.utils.toArray<HTMLElement>("[data-word]", element);
            gsap.set(words, { opacity: 0.3 });
            gsap.to(words, {
                opacity: 1,
                ease: "base",
                duration: 1.2,
                stagger: 1,
                scrollTrigger: {
                    trigger: element,
                    start: "top 75%",
                    end: "bottom 45%",
                    scrub: true,
                },
            });
        }, element);

        return () => media.revert();
    }, []);

    return (
        <section ref={root} aria-label="Our promise" className="mx-auto w-full max-w-6xl px-6 py-24">
            <p className="heading-4 sm:heading-3 lg:heading-2 max-w-[680px] text-balance">
                {SENTENCES.map((sentence, s) => (
                    <span key={s} className="block">
                        {sentence.split(" ").map((word, w) => (
                            <span key={w}>
                                <span data-word className="inline-block">
                                    {word}
                                </span>{" "}
                            </span>
                        ))}
                    </span>
                ))}
            </p>
        </section>
    );
}