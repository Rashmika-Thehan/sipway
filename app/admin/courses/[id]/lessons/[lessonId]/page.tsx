import { notFound } from "next/navigation";
import { FileText, PlayCircle } from "@phosphor-icons/react/dist/ssr";
import { requireAdmin } from "@/lib/admin";
import { formatBytes, type LessonKind } from "@/lib/upload-rules";
import { LessonForm } from "@/components/admin/lesson-form";
import { FileUpload } from "@/components/admin/file-upload";
import { ActionForm, ConfirmDelete } from "@/components/admin/action-form";
import { deleteLesson, updateLesson } from "@/app/admin/courses/content-actions";
import { removeFile } from "@/app/admin/courses/file-actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditLessonPage({ params }: { params: Promise<{ id: string; lessonId: string }> }) {
    const { id, lessonId } = await params;
    if (!UUID.test(id) || !UUID.test(lessonId)) notFound();

    const { supabase } = await requireAdmin();
    const { data: lesson } = await supabase
        .from("lessons")
        .select(
            "id, title, type, duration_seconds, is_free_preview, is_published, downloadable, file_key, file_name, file_size_bytes",
        )
        .eq("id", lessonId)
        .eq("course_id", id)
        .maybeSingle();
    if (!lesson) notFound();

    const FileIcon = lesson.type === "video" ? PlayCircle : FileText;

    return (
        <div className="max-w-[680px] space-y-12">
            <header className="space-y-2">
                <h1 className="heading-5">{lesson.title}</h1>
                <p className="body-6 text-muted-foreground">Lesson settings and file.</p>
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

            <section aria-labelledby="file-heading" className="space-y-4">
                <h2 id="file-heading" className="heading-6">
                    File
                </h2>

                {lesson.file_key ? (
                    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
                        <FileIcon size={24} className="shrink-0 text-brand" />
                        <div className="min-w-0 flex-1">
                            <p className="body-5 truncate">{lesson.file_name ?? "Uploaded file"}</p>
                            <p className="caption-2 text-muted-foreground">
                                {lesson.file_size_bytes ? formatBytes(lesson.file_size_bytes) : null}
                            </p>
                        </div>
                        <ActionForm action={removeFile} fields={{ courseId: id, lessonId: lesson.id }}>
                            <ConfirmDelete label="Remove file" prompt="Remove this file? The lesson goes back to draft." />
                        </ActionForm>
                    </div>
                ) : (
                    <p className="body-6 text-muted-foreground">No file yet. A lesson cannot be published without one.</p>
                )}

                <FileUpload courseId={id} lessonId={lesson.id} kind={lesson.type as LessonKind} hasFile={Boolean(lesson.file_key)} />
            </section>

            <section aria-labelledby="danger-heading" className="space-y-4 rounded-2xl border border-border bg-card p-6">
                <h2 id="danger-heading" className="title-2">
                    Delete lesson
                </h2>
                <p className="body-6 text-muted-foreground">
                    Deleting removes the lesson, its file and every student's progress on it. It is blocked once a course has
                    students.
                </p>
                <ActionForm action={deleteLesson} fields={{ courseId: id, lessonId: lesson.id }}>
                    <ConfirmDelete label="Delete lesson" prompt="Delete this lesson for good?" />
                </ActionForm>
            </section>
        </div>
    );
}