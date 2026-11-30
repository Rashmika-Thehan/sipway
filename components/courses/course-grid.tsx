import { BookOpen } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/landing/reveal";
import { CourseCard } from "@/components/courses/course-card";
import { getPublishedCourses } from "@/lib/courses";

export function CourseGridSkeleton() {
    return (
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
    );
}

export async function CourseGrid({ limit }: { limit?: number }) {
    const { courses, failed } = await getPublishedCourses(limit);

    if (failed) {
        return (
            <p role="alert" className="body-3 text-destructive">
                Courses could not be loaded. Refresh the page to try again.
            </p>
        );
    }

    if (courses.length === 0) {
        return (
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
        );
    }

    return (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) => (
                <li key={course.id}>
                    <Reveal delay={index * 0.06} className="h-full">
                        <CourseCard course={course} />
                    </Reveal>
                </li>
            ))}
        </ul>
    );
}