import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { SiteShell } from "@/components/site-shell";
import { Curriculum, CurriculumSkeleton } from "@/components/courses/curriculum";
import { PurchasePanel, PurchaseSkeleton } from "@/components/courses/purchase-panel";
import { getCourseDetail } from "@/lib/courses";
import { formatDuration, plural } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const { course } = await getCourseDetail(slug);
    if (!course) return { title: "Course not found | Sipway" };

    return {
        title: `${course.title} | Sipway`,
        description: course.summary ?? undefined,
        alternates: { canonical: `/courses/${course.slug}` },
        openGraph: { title: course.title, description: course.summary ?? undefined },
    };
}

async function CourseContent({ params }: Props) {
    const { slug } = await params;
    const { course, failed } = await getCourseDetail(slug);

    if (failed) {
        return (
            <p role="alert" className="body-3 text-destructive">
                This course could not be loaded. Refresh the page to try again.
            </p>
        );
    }
    if (!course) notFound();

    const lessons = course.sections.flatMap((section) => section.lessons);
    const videoCount = lessons.filter((lesson) => lesson.type === "video").length;
    const documentCount = lessons.filter((lesson) => lesson.type === "document").length;
    const totalSeconds = lessons.reduce((sum, lesson) => sum + (lesson.duration_seconds ?? 0), 0);

    const schema = {
        "@context": "https://schema.org",
        "@type": "Course",
        name: course.title,
        description: course.summary ?? undefined,
        provider: { "@type": "Organization", name: siteConfig.name, sameAs: siteConfig.url },
        offers: {
            "@type": "Offer",
            price: (course.price_cents / 100).toFixed(2),
            priceCurrency: "LKR",
            availability: "https://schema.org/InStock",
            url: `${siteConfig.url}/courses/${course.slug}`,
        },
    };

    return (
        <article>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
            />

            <Link
                href="/courses"
                className="body-5 inline-flex items-center gap-2 rounded-lg text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <ArrowLeft size={16} />
                All courses
            </Link>

            <div className="mt-8 grid gap-12 lg:grid-cols-[2fr_1fr]">
                <div className="space-y-12">
                    <header className="space-y-4">
                        <h1 className="heading-4 sm:heading-3 text-balance">{course.title}</h1>
                        {course.summary ? (
                            <p className="title-2 max-w-[680px] text-pretty text-muted-foreground">{course.summary}</p>
                        ) : null}
                        <p className="caption-1 text-muted-foreground">
                            {plural(lessons.length, "lesson")}
                            {totalSeconds > 0 ? ` · ${formatDuration(totalSeconds)} of video` : ""}
                        </p>
                    </header>

                    {course.description ? (
                        <section aria-labelledby="about-heading" className="space-y-4">
                            <h2 id="about-heading" className="heading-5">
                                About this course
                            </h2>
                            <div className="max-w-[680px] space-y-4">
                                {course.description
                                    .split(/\n{2,}/)
                                    .filter(Boolean)
                                    .map((paragraph, index) => (
                                        <p key={index} className="body-3 text-pretty whitespace-pre-line">
                                            {paragraph}
                                        </p>
                                    ))}
                            </div>
                        </section>
                    ) : null}

                    <section aria-labelledby="lessons-heading" className="space-y-4">
                        <h2 id="lessons-heading" className="heading-5">
                            What is inside
                        </h2>
                        <Suspense fallback={<CurriculumSkeleton />}>
                            <Curriculum courseId={course.id} sections={course.sections} />
                        </Suspense>
                    </section>
                </div>

                <div>
                    <Suspense fallback={<PurchaseSkeleton />}>
                        <PurchasePanel
                            courseId={course.id}
                            slug={course.slug}
                            priceCents={course.price_cents}
                            videoCount={videoCount}
                            documentCount={documentCount}
                        />
                    </Suspense>
                </div>
            </div>
        </article>
    );
}

export default function CoursePage({ params }: Props) {
    return (
        <SiteShell>
            <Suspense
                fallback={
                    <div className="space-y-4" aria-hidden="true">
                        <div className="h-10 w-2/3 rounded-lg bg-muted" />
                        <div className="h-6 w-1/2 rounded-lg bg-muted" />
                    </div>
                }
            >
                <CourseContent params={params} />
            </Suspense>
        </SiteShell>
    );
}