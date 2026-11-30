import { BookOpen } from "@phosphor-icons/react/dist/ssr";
import { createPublicClient } from "@/lib/supabase/public";
import { Reveal } from "@/components/landing/reveal";

function formatPrice(cents: number) {
    const amount = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(cents / 100);
    return `Rs ${amount}`;
}

function SectionShell({ children }: { children: React.ReactNode }) {
    return (
        <section
            id="courses"
            aria-labelledby="courses-heading"
            className="mx-auto w-full max-w-6xl px-6 py-24"
        >
            <h2 id="courses-heading" className="heading-4 sm:heading-3 max-w-[680px] text-balance">
                Courses on Sipway
            </h2>
            <div className="mt-12">{children}</div>
        </section>
    );
}

export function CoursesSkeleton() {
    return (
        <SectionShell>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                {[0, 1, 2].map((item) => (
                    <div key={item} className="space-y-4 rounded-2xl border border-border bg-card p-6">
                        <div className="h-6 w-2/3 rounded-lg bg-muted" />
                        <div className="space-y-2">
                            <div className="h-4 w-full rounded-lg bg-muted" />
                            <div className="h-4 w-5/6 rounded-lg bg-muted" />
                        </div>
                        <div className="h-6 w-1/3 rounded-lg bg-muted" />
                    </div>
                ))}
            </div>
        </SectionShell>
    );
}

export async function CoursesSection() {
    const supabase = createPublicClient();
    const { data: courses, error } = await supabase
        .from("courses")
        .select("id, slug, title, summary, price_cents")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(6);

    if (error) {
        return (
            <SectionShell>
                <p role="alert" className="body-3 text-destructive">
                    Courses could not be loaded. Refresh the page to try again.
                </p>
            </SectionShell>
        );
    }

    if (!courses || courses.length === 0) {
        return (
            <SectionShell>
                <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6">
                    <span className="flex size-12 items-center justify-center rounded-lg bg-muted text-brand">
                        <BookOpen size={24} />
                    </span>
                    <div className="space-y-2">
                        <h3 className="heading-6">The first courses are on their way</h3>
                        <p className="body-3 max-w-[680px] text-pretty text-muted-foreground">
                            Courses will appear here as soon as they are published.
                        </p>
                    </div>
                </div>
            </SectionShell>
        );
    }

    return (
        <SectionShell>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course, index) => (
                    <li key={course.id}>
                        <Reveal delay={index * 0.06} className="h-full">
                            <article className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6">
                                <div className="space-y-2">
                                    <h3 className="heading-6">{course.title}</h3>
                                    {course.summary ? (
                                        <p className="body-6 line-clamp-3 text-pretty text-muted-foreground">
                                            {course.summary}
                                        </p>
                                    ) : null}
                                </div>
                                <div className="flex items-end justify-between gap-4">
                                    <p className="title-1">{formatPrice(course.price_cents)}</p>
                                    <p className="caption-2 text-muted-foreground">Lifetime access</p>
                                </div>
                            </article>
                        </Reveal>
                    </li>
                ))}
            </ul>
        </SectionShell>
    );
}