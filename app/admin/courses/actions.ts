"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/slug";

export type CourseFormState = { error?: string; message?: string } | null;

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const NO_PERMISSION = "You do not have permission to do that.";

function rupeesToCents(input: string): number | null {
    const cleaned = input.replace(/,/g, "").trim();
    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
    return Math.round(parseFloat(cleaned) * 100);
}

function parseCourse(formData: FormData) {
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? ""));
    const summary = String(formData.get("summary") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const priceCents = rupeesToCents(String(formData.get("price") ?? ""));

    if (title.length < 3) return { error: "Enter a course title of at least 3 characters." } as const;
    if (!SLUG_RE.test(slug)) return { error: "Enter a web address using letters and numbers." } as const;
    if (priceCents === null) return { error: "Enter the price in rupees, like 4490 or 4490.50." } as const;
    if (priceCents > 100_000_000) return { error: "The price cannot be above Rs 1,000,000." } as const;
    if (summary.length > 300) return { error: "Keep the summary under 300 characters." } as const;
    if (description.length > 10_000) return { error: "Keep the description under 10,000 characters." } as const;

    return {
        values: {
            title,
            slug,
            summary: summary || null,
            description: description || null,
            price_cents: priceCents,
        },
    } as const;
}

export async function createCourse(_prev: CourseFormState, formData: FormData): Promise<CourseFormState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const parsed = parseCourse(formData);
    if ("error" in parsed) return { error: parsed.error };

    const { data, error } = await admin.supabase
        .from("courses")
        .insert({ ...parsed.values, status: "draft" })
        .select("id")
        .single();

    if (error) {
        if (error.code === "23505") return { error: "Another course already uses that web address." };
        return { error: "The course could not be saved. Please try again." };
    }

    await logAudit(admin.userId, "course.create", data.id, { title: parsed.values.title });
    revalidatePath("/admin/courses");
    redirect(`/admin/courses/${data.id}`);
}

export async function updateCourse(_prev: CourseFormState, formData: FormData): Promise<CourseFormState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = String(formData.get("courseId") ?? "");
    const parsed = parseCourse(formData);
    if ("error" in parsed) return { error: parsed.error };

    const { error } = await admin.supabase.from("courses").update(parsed.values).eq("id", courseId);

    if (error) {
        if (error.code === "23505") return { error: "Another course already uses that web address." };
        return { error: "The changes could not be saved. Please try again." };
    }

    await logAudit(admin.userId, "course.update", courseId, { title: parsed.values.title });
    revalidatePath("/admin/courses");
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath("/courses");
    revalidatePath(`/courses/${parsed.values.slug}`);
    return { message: "Changes saved." };
}

const STATUSES = ["draft", "published", "archived"] as const;
type Status = (typeof STATUSES)[number];

export async function setCourseStatus(_prev: CourseFormState, formData: FormData): Promise<CourseFormState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = String(formData.get("courseId") ?? "");
    const next = String(formData.get("status") ?? "") as Status;
    if (!STATUSES.includes(next)) return { error: "That status is not valid." };

    const { data: course } = await admin.supabase
        .from("courses")
        .select("slug, title, price_cents, status")
        .eq("id", courseId)
        .single();
    if (!course) return { error: "That course could not be found." };

    if (next === "published") {
        if (course.price_cents <= 0) return { error: "Set a price above zero before publishing." };

        const { count } = await admin.supabase
            .from("lessons")
            .select("id", { count: "exact", head: true })
            .eq("course_id", courseId)
            .eq("is_published", true);
        if ((count ?? 0) < 1) return { error: "Publish at least one lesson before publishing the course." };
    }

    const { error } = await admin.supabase.from("courses").update({ status: next }).eq("id", courseId);
    if (error) return { error: "The status could not be changed. Please try again." };

    await logAudit(admin.userId, "course.status", courseId, { from: course.status, to: next });
    revalidatePath("/admin/courses");
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath(`/courses/${course.slug}`);

    const label = { draft: "moved to draft", published: "published", archived: "archived" }[next];
    return { message: `Course ${label}.` };
}