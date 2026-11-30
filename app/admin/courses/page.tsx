import Link from "next/link";
import { BookOpen, Plus } from "@phosphor-icons/react/dist/ssr";
import { requireAdmin } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/admin/status-badge";

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Colombo" });

export default async function AdminCoursesPage() {
    const { supabase } = await requireAdmin();

    const [{ data: courses, error }, { data: lessons }] = await Promise.all([
        supabase
            .from("courses")
            .select("id, slug, title, status, price_cents, updated_at")
            .order("created_at", { ascending: false }),
        supabase.from("lessons").select("course_id"),
    ]);

    const counts = new Map<string, number>();
    for (const lesson of lessons ?? []) counts.set(lesson.course_id, (counts.get(lesson.course_id) ?? 0) + 1);

    return (
        <div className="space-y-8">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="heading-5">Courses</h1>
                <Link
                    href="/admin/courses/new"
                    className="button-sm flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-brand-foreground transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand/90 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus size={16} weight="bold" />
                    New course
                </Link>
            </header>

            {error ? (
                <p role="alert" className="body-3 text-destructive">
                    Courses could not be loaded. Refresh the page to try again.
                </p>
            ) : !courses || courses.length === 0 ? (
                <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6">
                    <span className="flex size-12 items-center justify-center rounded-lg bg-muted text-brand">
                        <BookOpen size={24} />
                    </span>
                    <div className="space-y-2">
                        <h2 className="heading-6">No courses yet</h2>
                        <p className="body-3 text-muted-foreground">Create your first course to get started.</p>
                    </div>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                    <table className="w-full min-w-[640px] text-left">
                        <thead>
                            <tr className="caption-1 text-muted-foreground">
                                <th scope="col" className="px-6 py-3 font-medium">Course</th>
                                <th scope="col" className="px-6 py-3 font-medium">Status</th>
                                <th scope="col" className="px-6 py-3 font-medium">Price</th>
                                <th scope="col" className="px-6 py-3 font-medium">Lessons</th>
                                <th scope="col" className="px-6 py-3 font-medium">Updated</th>
                            </tr>
                        </thead>
                        <tbody>
                            {courses.map((course) => (
                                <tr key={course.id} className="transition-colors duration-300 hover:bg-muted">
                                    <td className="px-6 py-4">
                                        <Link
                                            href={`/admin/courses/${course.id}`}
                                            className="body-4 rounded-lg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            {course.title}
                                        </Link>
                                        <p className="caption-2 text-muted-foreground">/courses/{course.slug}</p>
                                    </td>
                                    <td className="px-6 py-4"><StatusBadge status={course.status} /></td>
                                    <td className="body-6 px-6 py-4">{formatPrice(course.price_cents)}</td>
                                    <td className="body-6 px-6 py-4">{counts.get(course.id) ?? 0}</td>
                                    <td className="body-6 px-6 py-4 text-muted-foreground">{date.format(new Date(course.updated_at))}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}