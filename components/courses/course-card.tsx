import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { formatPrice } from "@/lib/format";
import type { CourseSummary } from "@/lib/courses";

export function CourseCard({ course }: { course: CourseSummary }) {
    return (
        <Link
            href={`/courses/${course.slug}`}
            className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-muted active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
            <div className="space-y-2">
                <h3 className="heading-6 text-balance">{course.title}</h3>
                {course.summary ? (
                    <p className="body-6 line-clamp-3 text-pretty text-muted-foreground">{course.summary}</p>
                ) : null}
            </div>
            <div className="flex items-end justify-between gap-4">
                <p className="title-1">{formatPrice(course.price_cents)}</p>
                <span className="caption-1 flex items-center gap-1 text-muted-foreground">
                    View course
                    <ArrowRight size={16} />
                </span>
            </div>
        </Link>
    );
}