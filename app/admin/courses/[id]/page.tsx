import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { requireAdmin } from "@/lib/admin";
import { CourseForm } from "@/components/admin/course-form";
import { StatusControls } from "@/components/admin/status-controls";
import { CourseContent, type AdminLesson } from "@/components/admin/course-content";
import { updateCourse } from "@/app/admin/courses/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!UUID.test(id)) notFound();

    const { supabase } = await requireAdmin();

    const [{ data: course }, { data: sections }, { data: lessons }] = await Promise.all([
        supabase
            .from("courses")
            .select("id, slug, title, summary, description, price_cents, status")
            .eq("id", id)
            .maybeSingle(),
        supabase.from("sections").select("id, title").eq("course_id", id).order("position").order("created_at"),
        supabase
            .from("lessons")
            .select("id, section_id, title, type, duration_seconds, is_free_preview, is_published, file_key")
            .eq("course_id", id)
            .order("position")
            .order("created_at"),
    ]);
    if (!course) notFound();

    const grouped = (sections ?? []).map((section) => ({
        ...section,
        lessons: (lessons ?? []).filter((lesson) => lesson.section_id === section.id) as AdminLesson[],
    }));

    return (
        <div className="space-y-12">
            <div className="space-y-8">
                <Link
                    href="/admin/courses"
                    className="body-5 inline-flex items-center gap-2 rounded-lg text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <ArrowLeft size={16} />
                    All courses
                </Link>

                <header className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="heading-5">{course.title}</h1>
                    {course.status === "published" ? (
                        <Link
                            href={`/courses/${course.slug}`}
                            className="body-5 flex items-center gap-2 rounded-lg text-muted-foreground hover:text-foreground"
                        >
                            <ArrowSquareOut size={16} />
                            View on site
                        </Link>
                    ) : null}
                </header>

                <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
                    <CourseForm
                        action={updateCourse}
                        courseId={course.id}
                        submitLabel="Save changes"
                        initial={{
                            title: course.title,
                            slug: course.slug,
                            price: (course.price_cents / 100).toFixed(2),
                            summary: course.summary ?? "",
                            description: course.description ?? "",
                        }}
                    />
                    <div>
                        <StatusControls courseId={course.id} status={course.status} />
                    </div>
                </div>
            </div>

            <CourseContent courseId={course.id} sections={grouped} />
        </div>
    );
}