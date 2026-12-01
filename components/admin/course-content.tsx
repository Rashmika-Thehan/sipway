import Link from "next/link";
import { ArrowDown, ArrowUp, FileText, PlayCircle, Plus } from "@phosphor-icons/react/dist/ssr";
import { Input } from "@/components/ui/input";
import { ActionForm, ConfirmDelete, PendingButton } from "@/components/admin/action-form";
import {
    createSection,
    deleteSection,
    moveLesson,
    moveSection,
    renameSection,
} from "@/app/admin/courses/content-actions";
import { formatDuration } from "@/lib/format";

export type AdminLesson = {
    id: string;
    title: string;
    type: "video" | "document";
    duration_seconds: number | null;
    is_free_preview: boolean;
    is_published: boolean;
    file_key: string | null;
};

export type AdminSection = { id: string; title: string; lessons: AdminLesson[] };

export function CourseContent({ courseId, sections }: { courseId: string; sections: AdminSection[] }) {
    return (
        <section id="content" aria-labelledby="content-heading" className="space-y-4">
            <h2 id="content-heading" className="heading-5">
                Content
            </h2>

            {sections.length === 0 ? (
                <p className="body-3 text-muted-foreground">
                    This course has no sections yet. Add a section, then add lessons to it.
                </p>
            ) : null}

            {sections.map((section, sectionIndex) => (
                <div key={section.id} className="rounded-2xl border border-border bg-card p-2">
                    <div className="flex flex-wrap items-start gap-2 p-2">
                        <ActionForm
                            action={renameSection}
                            fields={{ courseId, sectionId: section.id }}
                            className="flex min-w-[240px] flex-1 flex-wrap items-center gap-2"
                        >
                            <div className="flex w-full items-center gap-2">
                                <Input name="title" defaultValue={section.title} aria-label="Section title" required />
                                <PendingButton>Save</PendingButton>
                            </div>
                        </ActionForm>
                        <ActionForm action={moveSection} fields={{ courseId, sectionId: section.id, direction: "up" }}>
                            <PendingButton label="Move section up" disabled={sectionIndex === 0}>
                                <ArrowUp size={16} />
                            </PendingButton>
                        </ActionForm>
                        <ActionForm action={moveSection} fields={{ courseId, sectionId: section.id, direction: "down" }}>
                            <PendingButton label="Move section down" disabled={sectionIndex === sections.length - 1}>
                                <ArrowDown size={16} />
                            </PendingButton>
                        </ActionForm>
                    </div>

                    <ul>
                        {section.lessons.map((lesson, lessonIndex) => {
                            const Icon = lesson.type === "video" ? PlayCircle : FileText;
                            return (
                                <li key={lesson.id} className="flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 hover:bg-muted">
                                    <Icon size={20} className="shrink-0 text-muted-foreground" />
                                    <Link
                                        href={`/admin/courses/${courseId}/lessons/${lesson.id}`}
                                        className="body-5 min-w-0 flex-1 truncate hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {lesson.title}
                                    </Link>
                                    {!lesson.is_published ? (
                                        <span className="caption-3 rounded-lg bg-muted px-2 py-0.5 text-muted-foreground">Draft</span>
                                    ) : null}
                                    {!lesson.file_key ? (
                                        <span className="caption-3 rounded-lg bg-muted px-2 py-0.5 text-muted-foreground">No file</span>
                                    ) : null}
                                    {lesson.is_free_preview ? (
                                        <span className="caption-3 rounded-lg bg-muted px-2 py-0.5">Preview</span>
                                    ) : null}
                                    {lesson.duration_seconds ? (
                                        <span className="caption-2 text-muted-foreground">{formatDuration(lesson.duration_seconds)}</span>
                                    ) : null}
                                    <ActionForm
                                        action={moveLesson}
                                        fields={{ courseId, sectionId: section.id, lessonId: lesson.id, direction: "up" }}
                                    >
                                        <PendingButton label="Move lesson up" disabled={lessonIndex === 0}>
                                            <ArrowUp size={16} />
                                        </PendingButton>
                                    </ActionForm>
                                    <ActionForm
                                        action={moveLesson}
                                        fields={{ courseId, sectionId: section.id, lessonId: lesson.id, direction: "down" }}
                                    >
                                        <PendingButton label="Move lesson down" disabled={lessonIndex === section.lessons.length - 1}>
                                            <ArrowDown size={16} />
                                        </PendingButton>
                                    </ActionForm>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-2">
                        <Link
                            href={`/admin/courses/${courseId}/lessons/new?section=${section.id}`}
                            className="button-sm flex items-center gap-2 rounded-lg border border-border px-3 py-2 transition-colors duration-300 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <Plus size={16} weight="bold" />
                            Add lesson
                        </Link>
                        <ActionForm action={deleteSection} fields={{ courseId, sectionId: section.id }}>
                            <ConfirmDelete
                                label="Delete section"
                                prompt={
                                    section.lessons.length > 0
                                        ? `Delete this section and its ${section.lessons.length} lesson${section.lessons.length === 1 ? "" : "s"}?`
                                        : "Delete this empty section?"
                                }
                            />
                        </ActionForm>
                    </div>
                </div>
            ))}

            <ActionForm
                action={createSection}
                fields={{ courseId }}
                className="rounded-2xl border border-dashed border-border p-4"
            >
                <div className="flex flex-wrap items-center gap-2">
                    <Input
                        name="title"
                        placeholder="New section title"
                        aria-label="New section title"
                        required
                        className="min-w-[240px] flex-1"
                    />
                    <PendingButton>
                        <Plus size={16} weight="bold" />
                        Add section
                    </PendingButton>
                </div>
            </ActionForm>
        </section>
    );
}