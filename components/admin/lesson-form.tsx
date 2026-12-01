"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/auth/form-message";
import type { ActionState } from "@/app/admin/courses/content-actions";

export type LessonValues = {
    title: string;
    type: "video" | "document";
    minutes: string;
    preview: boolean;
    published: boolean;
    downloadable: boolean;
};

export function LessonForm({
    action,
    courseId,
    sectionId,
    lessonId,
    initial,
    submitLabel,
}: {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    courseId: string;
    sectionId?: string;
    lessonId?: string;
    initial: LessonValues;
    submitLabel: string;
}) {
    const [state, formAction, pending] = useActionState(action, null);
    const [values, setValues] = useState<LessonValues>(initial);

    const checkbox = "size-4 accent-brand";

    return (
        <form action={formAction} className="space-y-6">
            <input type="hidden" name="courseId" value={courseId} />
            {sectionId ? <input type="hidden" name="sectionId" value={sectionId} /> : null}
            {lessonId ? <input type="hidden" name="lessonId" value={lessonId} /> : null}

            <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                    id="title"
                    name="title"
                    required
                    value={values.title}
                    onChange={(event) => setValues({ ...values, title: event.target.value })}
                />
            </div>

            <fieldset className="space-y-2">
                <legend className="title-4">Type</legend>
                <div className="flex gap-6">
                    {(["video", "document"] as const).map((option) => (
                        <label key={option} className="body-5 flex items-center gap-2">
                            <input
                                type="radio"
                                name="type"
                                value={option}
                                checked={values.type === option}
                                onChange={() => setValues({ ...values, type: option })}
                                className={checkbox}
                            />
                            {option === "video" ? "Video" : "Document"}
                        </label>
                    ))}
                </div>
            </fieldset>

            {values.type === "video" ? (
                <div className="space-y-2">
                    <Label htmlFor="minutes">Length in minutes</Label>
                    <Input
                        id="minutes"
                        name="minutes"
                        inputMode="decimal"
                        placeholder="12"
                        value={values.minutes}
                        onChange={(event) => setValues({ ...values, minutes: event.target.value })}
                    />
                </div>
            ) : null}

            <div className="space-y-3">
                <label className="body-5 flex items-center gap-2">
                    <input
                        type="checkbox"
                        name="published"
                        checked={values.published}
                        onChange={(event) => setValues({ ...values, published: event.target.checked })}
                        className={checkbox}
                    />
                    Published (visible to students who own the course)
                </label>
                <label className="body-5 flex items-center gap-2">
                    <input
                        type="checkbox"
                        name="preview"
                        checked={values.preview}
                        onChange={(event) => setValues({ ...values, preview: event.target.checked })}
                        className={checkbox}
                    />
                    Free preview (anyone can open it before buying)
                </label>
                {values.type === "document" ? (
                    <label className="body-5 flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="downloadable"
                            checked={values.downloadable}
                            onChange={(event) => setValues({ ...values, downloadable: event.target.checked })}
                            className={checkbox}
                        />
                        Students can download this document
                    </label>
                ) : null}
            </div>

            <FormMessage error={state?.error} message={state?.message} />

            <div className="flex items-center gap-3">
                <Button type="submit" size="lg" disabled={pending} className="bg-brand text-brand-foreground hover:bg-brand/90">
                    {pending ? "Saving…" : submitLabel}
                </Button>
                <Link
                    href={`/admin/courses/${courseId}#content`}
                    className="button-md rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground"
                >
                    Back to course
                </Link>
            </div>
        </form>
    );
}