"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/auth/form-message";
import { slugify } from "@/lib/slug";
import type { CourseFormState } from "@/app/admin/courses/actions";

export type CourseValues = {
    title: string;
    slug: string;
    price: string;
    summary: string;
    description: string;
};

export function CourseForm({
    action,
    initial,
    courseId,
    submitLabel,
    cancelHref,
}: {
    action: (prev: CourseFormState, formData: FormData) => Promise<CourseFormState>;
    initial: CourseValues;
    courseId?: string;
    submitLabel: string;
    cancelHref?: string;
}) {
    const [state, formAction, pending] = useActionState(action, null);
    const [values, setValues] = useState<CourseValues>(initial);
    const [slugTouched, setSlugTouched] = useState(Boolean(courseId));

    const set =
        (key: keyof CourseValues) =>
            (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setValues((current) => ({ ...current, [key]: event.target.value }));

    return (
        <form action={formAction} className="space-y-6">
            {courseId ? <input type="hidden" name="courseId" value={courseId} /> : null}

            <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                    id="title"
                    name="title"
                    required
                    value={values.title}
                    onChange={(event) => {
                        const title = event.target.value;
                        setValues((current) => ({
                            ...current,
                            title,
                            slug: slugTouched ? current.slug : slugify(title),
                        }));
                    }}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="slug">Web address</Label>
                <Input
                    id="slug"
                    name="slug"
                    required
                    value={values.slug}
                    onChange={(event) => {
                        setSlugTouched(true);
                        setValues((current) => ({ ...current, slug: event.target.value.toLowerCase() }));
                    }}
                />
                <p className="caption-2 text-muted-foreground">
                    The course will live at /courses/{values.slug || "your address"}. Changing this later changes the link.
                </p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="price">Price in rupees</Label>
                <Input
                    id="price"
                    name="price"
                    inputMode="decimal"
                    required
                    placeholder="4490.00"
                    value={values.price}
                    onChange={set("price")}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea id="summary" name="summary" rows={3} maxLength={300} value={values.summary} onChange={set("summary")} />
                <p className="caption-2 text-muted-foreground">Shown on course cards. Up to 300 characters.</p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                    id="description"
                    name="description"
                    rows={10}
                    value={values.description}
                    onChange={set("description")}
                />
                <p className="caption-2 text-muted-foreground">Separate paragraphs with a blank line.</p>
            </div>

            <FormMessage error={state?.error} message={state?.message} />

            <div className="flex items-center gap-3">
                <Button type="submit" size="lg" disabled={pending} className="bg-brand text-brand-foreground hover:bg-brand/90">
                    {pending ? "Saving…" : submitLabel}
                </Button>
                {cancelHref ? (
                    <Link href={cancelHref} className="button-md rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground">
                        Cancel
                    </Link>
                ) : null}
            </div>
        </form>
    );
}