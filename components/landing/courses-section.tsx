import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { CourseGrid, CourseGridSkeleton } from "@/components/courses/course-grid";

function SectionShell({ children }: { children: React.ReactNode }) {
    return (
        <section id="courses" aria-labelledby="courses-heading" className="mx-auto w-full max-w-6xl px-6 py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="courses-heading" className="heading-4 sm:heading-3 max-w-[680px] text-balance">
                    Courses on Sipway
                </h2>
                <Link
                    href="/courses"
                    className="button-sm flex items-center gap-2 rounded-lg border border-border px-3 py-2 transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-muted active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    View all courses
                    <ArrowRight size={16} weight="bold" />
                </Link>
            </div>
            <div className="mt-12">{children}</div>
        </section>
    );
}

export function CoursesSkeleton() {
    return (
        <SectionShell>
            <CourseGridSkeleton />
        </SectionShell>
    );
}

export function CoursesSection() {
    return (
        <SectionShell>
            <Suspense fallback={<CourseGridSkeleton />}>
                <CourseGrid limit={6} />
            </Suspense>
        </SectionShell>
    );
}