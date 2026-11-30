import { FileText, Lock, PlayCircle } from "@phosphor-icons/react/dist/ssr";
import { getAccessState } from "@/lib/access";
import { formatDuration } from "@/lib/format";
import type { Section } from "@/lib/courses";

export function CurriculumSkeleton() {
    return (
        <div className="space-y-2" aria-hidden="true">
            {[0, 1].map((item) => (
                <div key={item} className="space-y-2 rounded-2xl border border-border bg-card p-2">
                    <div className="h-6 w-1/3 rounded-lg bg-muted" />
                    <div className="h-10 w-full rounded-lg bg-muted" />
                    <div className="h-10 w-full rounded-lg bg-muted" />
                </div>
            ))}
        </div>
    );
}

export async function Curriculum({ courseId, sections }: { courseId: string; sections: Section[] }) {
    const access = await getAccessState(courseId);
    const owned = access === "owner";

    if (sections.length === 0) {
        return (
            <p className="body-3 text-muted-foreground">The lesson list will appear here soon.</p>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            {sections.map((section) => (
                <section key={section.id} className="rounded-2xl border border-border bg-card p-2">
                    <h3 className="title-2 px-4 py-3">{section.title}</h3>
                    <ul>
                        {section.lessons.map((lesson) => {
                            const Icon = lesson.type === "video" ? PlayCircle : FileText;
                            const locked = !owned && !lesson.is_free_preview;
                            return (
                                <li key={lesson.id} className="flex items-center gap-3 rounded-lg px-4 py-3">
                                    <Icon size={20} className="shrink-0 text-muted-foreground" />
                                    <span className="body-5 flex-1">{lesson.title}</span>
                                    {lesson.is_free_preview ? (
                                        <span className="caption-3 rounded-lg bg-muted px-2 py-0.5">Preview</span>
                                    ) : null}
                                    {lesson.duration_seconds ? (
                                        <span className="caption-2 text-muted-foreground">
                                            {formatDuration(lesson.duration_seconds)}
                                        </span>
                                    ) : null}
                                    {locked ? (
                                        <>
                                            <Lock size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                                            <span className="sr-only">Locked until you buy this course</span>
                                        </>
                                    ) : null}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
}