import { Reveal } from "@/components/landing/reveal";
import { PrimaryCta } from "@/components/landing/primary-cta";
import { siteConfig } from "@/lib/site-config";

export function FinalCta() {
    return (
        <section aria-labelledby="cta-heading" className="mx-auto w-full max-w-6xl px-6 pb-24">
            <Reveal>
                <div className="flex flex-col items-start gap-6 rounded-2xl border border-border bg-card p-8 md:p-12">
                    <div className="space-y-4">
                        <h2 id="cta-heading" className="heading-4 sm:heading-3 max-w-[680px] text-balance">
                            Buy a course once. Watch it for life.
                        </h2>
                        <p className="body-3 max-w-[680px] text-pretty text-muted-foreground">
                            Check every lesson before you pay. {siteConfig.refundPolicyShort}
                        </p>
                    </div>
                    <PrimaryCta />
                </div>
            </Reveal>
        </section>
    );
}