import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteShell } from "@/components/site-shell";
import { CourseGrid, CourseGridSkeleton } from "@/components/courses/course-grid";

export const metadata: Metadata = {
    title: "Courses | Sipway",
    description: "Browse Sipway courses. Pay once in rupees and keep every course for life.",
    alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
    return (
        <SiteShell>
            <header className="space-y-4">
                <h1 className="heading-4 sm:heading-3 max-w-[680px] text-balance">Courses</h1>
                <p className="body-3 max-w-[680px] text-pretty text-muted-foreground">
                    Pay once in rupees and keep every course for life.
                </p>
            </header>
            <div className="mt-12">
                <Suspense fallback={<CourseGridSkeleton />}>
                    <CourseGrid />
                </Suspense>
            </div>
        </SiteShell>
    );
}