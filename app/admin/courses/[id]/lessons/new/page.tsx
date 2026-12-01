import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { LessonForm } from "@/components/admin/lesson-form";
import { createLesson } from "@/app/admin/courses/content-actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function NewLessonPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ section?: string }>;
}) {
    const { id } = await params;
    const { section } = await searchParams;
    if (!UUID.test(id) || !section || !UUID.test(section)) notFound();

    const { supabase } = await requireAdmin();
    const { data: row } = await supabase
        .from("sections")
        .select("id, title, courses(title)")
        .eq("id", section)
        .eq("course_id", id)
        .maybeSingle();
    if (!row) notFound();

    return (
        <div className="max-w-[680px] space-y-8">
            <header className="space-y-2">
                <h1 className="heading-5">New lesson</h1>
                <p className="body-6 text-muted-foreground">In the section “{row.title}”.</p>
            </header>
            <LessonForm
                action={createLesson}
                courseId={id}
                sectionId={row.id}
                submitLabel="Create lesson"
                initial={{ title: "", type: "video", minutes: "", preview: false, published: false, downloadable: false }}
            />
        </div>
    );
}