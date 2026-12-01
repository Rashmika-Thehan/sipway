import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { LessonForm } from "@/components/admin/lesson-form";
import { ActionForm, ConfirmDelete } from "@/components/admin/action-form";
import { deleteLesson, updateLesson } from "@/app/admin/courses/content-actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditLessonPage({ params }: { params: Promise<{ id: string; lessonId: string }> }) {
    const { id, lessonId } = await params;
    if (!UUID.test(id) || !UUID.test(lessonId)) notFound();

    const { supabase } = await requireAdmin();
    const { data: lesson } = await supabase
        .from("lessons")
        .select("id, title, type, duration_seconds, is_free_preview, is_published, downloadable")
        .eq("id", lessonId)
        .eq("course_id", id)
        .maybeSingle();
    if (!lesson) notFound();

    return (
        <div className="max-w-[680px] space-y-12">
            <header className="space-y-2">
                <h1 className="heading-5">{lesson.title}</h1>
                <p className="body-6 text-muted-foreground">Lesson settings. The file is added in the next step.</p>
            </header>

            <LessonForm
                action={updateLesson}
                courseId={id}
                lessonId={lesson.id}
                submitLabel="Save changes"
                initial={{
                    title: lesson.title,
                    type: lesson.type,
                    minutes: lesson.duration_seconds ? String(Math.round((lesson.duration_seconds / 60) * 10) / 10) : "",
                    preview: lesson.is_free_preview,
                    published: lesson.is_published,
                    downloadable: lesson.downloadable,
                }}
            />

            <section aria-labelledby="danger-heading" className="space-y-4 rounded-2xl border border-border bg-card p-6">
                <h2 id="danger-heading" className="title-2">
                    Delete lesson
                </h2>
                <p className="body-6 text-muted-foreground">
                    Deleting removes the lesson and every student's progress on it. It is blocked once a course has students.
                </p>
                <ActionForm action={deleteLesson} fields={{ courseId: id, lessonId: lesson.id }}>
                    <ConfirmDelete label="Delete lesson" prompt="Delete this lesson for good?" />
                </ActionForm>
            </section>
        </div>
    );
}