import { Plus } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/reveal";
import { siteConfig } from "@/lib/site-config";

const FAQS = [
  {
    q: "How long do I keep a course?",
    a: `Your access has no expiry date. ${siteConfig.lifetimeTerms}`,
  },
  {
    q: "How do I pay?",
    a: "In Sri Lankan rupees, by card, on the PayHere checkout page. Sipway never sees or stores your card details.",
  },
  {
    q: "When do I get access after paying?",
    a: `Usually within moments. PayHere confirms the payment and the course appears under My courses. If it has not appeared after a few minutes, email ${siteConfig.supportEmail}.`,
  },
  {
    q: "Can I watch on my phone?",
    a: "Yes. Sipway works in any modern browser on phones, tablets and computers.",
  },
  {
    q: "Can I download the videos?",
    a: "Videos stream in your browser and cannot be downloaded. Documents such as PDFs can be downloaded when the course allows it.",
  },
  {
    q: "Can I try a course before buying?",
    a: "Each course page lists every lesson. Some courses also include preview lessons, marked Preview.",
  },
  {
    q: "Can I get a refund?",
    a: siteConfig.refundPolicy,
  },
  {
    q: "I never got my verification email.",
    a: `Check your spam folder, then use the resend button on the sign in page. Still nothing? Email ${siteConfig.supportEmail}.`,
  },
  {
    q: "Can I sign in with Google?",
    a: "Yes. Choose Continue with Google, or sign up with your email.",
  },
];

const schema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const CURVE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="mx-auto w-full max-w-6xl px-6 py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <Reveal>
        <h2 id="faq-heading" className="heading-4 sm:heading-3 max-w-[680px] text-balance">
          Frequently asked questions
        </h2>
      </Reveal>

      <Reveal delay={0.1} className="mt-12 max-w-[680px]">
        <div className="flex flex-col gap-2">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="group rounded-2xl border border-border bg-card">
              <summary
                className={`title-2 flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-6 transition-colors duration-300 ${CURVE} hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden`}
              >
                {q}
                <Plus
                  size={20}
                  className={`shrink-0 transition-transform duration-500 ${CURVE} group-open:rotate-45`}
                />
              </summary>
              <p className="body-3 text-pretty px-6 pb-6 text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}