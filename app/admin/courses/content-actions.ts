"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin";
import { logAudit } from "@/lib/audit";
import { storage } from "@/lib/storage";

export type ActionState = { error?: string; message?: string } | null;

type Admin = NonNullable<Awaited<ReturnType<typeof assertAdmin>>>;

const NO_PERMISSION = "You do not have permission to do that.";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

function refresh(courseId: string) {
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath("/courses/[slug]", "page");
}

async function courseHasStudents(supabase: Admin["supabase"], courseId: string) {
    const { count } = await supabase
        .from("enrollments")
        .select("id", { count: "exact", head: true })
        .eq("course_id", courseId);
    return (count ?? 0) > 0;
}

// Swaps one row with its neighbour, then renumbers the whole list 0, 1, 2 ...
async function reorder(
    supabase: Admin["supabase"],
    table: "sections" | "lessons",
    parentColumn: "course_id" | "section_id",
    parentId: string,
    id: string,
    direction: string,
) {
    const { data, error } = await supabase
        .from(table)
        .select("id")
        .eq(parentColumn, parentId)
        .order("position")
        .order("created_at");
    if (error || !data) return false;

    const ids: string[] = data.map((row: { id: string }) => row.id);
    const index = ids.indexOf(id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return true;

    [ids[index], ids[target]] = [ids[target], ids[index]];
    const results = await Promise.all(
        ids.map((rowId, position) => supabase.from(table).update({ position }).eq("id", rowId)),
    );
    return results.every((result) => !result.error);
}

// ---------- sections ----------

export async function createSection(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const title = text(formData, "title");
    if (!UUID.test(courseId)) return { error: "That course could not be found." };
    if (title.length < 2 || title.length > 120) return { error: "Enter a section title of 2 to 120 characters." };

    const { count } = await admin.supabase
        .from("sections")
        .select("id", { count: "exact", head: true })
        .eq("course_id", courseId);

    const { data, error } = await admin.supabase
        .from("sections")
        .insert({ course_id: courseId, title, position: count ?? 0 })
        .select("id")
        .single();
    if (error) return { error: "The section could not be added. Please try again." };

    await logAudit(admin.userId, "section.create", data.id, { courseId, title });
    refresh(courseId);
    return { message: "Section added." };
}

export async function renameSection(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const sectionId = text(formData, "sectionId");
    const title = text(formData, "title");
    if (title.length < 2 || title.length > 120) return { error: "Enter a section title of 2 to 120 characters." };

    const { error } = await admin.supabase
        .from("sections")
        .update({ title })
        .eq("id", sectionId)
        .eq("course_id", courseId);
    if (error) return { error: "The title could not be saved. Please try again." };

    await logAudit(admin.userId, "section.rename", sectionId, { title });
    refresh(courseId);
    return { message: "Saved." };
}

export async function moveSection(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const ok = await reorder(
        admin.supabase,
        "sections",
        "course_id",
        courseId,
        text(formData, "sectionId"),
        text(formData, "direction"),
    );
    if (!ok) return { error: "The order could not be changed. Please try again." };

    refresh(courseId);
    return null;
}

export async function deleteSection(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const sectionId = text(formData, "sectionId");

    const { count } = await admin.supabase
        .from("lessons")
        .select("id", { count: "exact", head: true })
        .eq("section_id", sectionId);

    if ((count ?? 0) > 0 && (await courseHasStudents(admin.supabase, courseId))) {
        return { error: "This course has students. Unpublish its lessons instead of deleting them." };
    }

    const { data: files } = await admin.supabase.from("lessons").select("file_key").eq("section_id", sectionId);
    const { error } = await admin.supabase.from("sections").delete().eq("id", sectionId).eq("course_id", courseId);
    if (error) return { error: "The section could not be deleted. Please try again." };

    await storage.remove((files ?? []).map((file: { file_key: string | null }) => file.file_key).filter(Boolean) as string[]);
    await logAudit(admin.userId, "section.delete", sectionId, { courseId, lessons: count ?? 0 });
    refresh(courseId);
    return null;
}

// ---------- lessons ----------

function parseLesson(formData: FormData) {
    const title = text(formData, "title");
    const type = text(formData, "type");
    const minutes = text(formData, "minutes");

    if (title.length < 2 || title.length > 120) return { error: "Enter a lesson title of 2 to 120 characters." } as const;
    if (type !== "video" && type !== "document") return { error: "Choose video or document." } as const;

    let durationSeconds: number | null = null;
    if (type === "video" && minutes) {
        if (!/^\d+(\.\d+)?$/.test(minutes)) return { error: "Enter the length in minutes, like 12 or 7.5." } as const;
        durationSeconds = Math.round(parseFloat(minutes) * 60);
        if (durationSeconds > 86_400) return { error: "A lesson cannot be longer than 24 hours." } as const;
    }

    return {
        values: {
            title,
            type,
            duration_seconds: durationSeconds,
            is_free_preview: formData.get("preview") === "on",
            is_published: formData.get("published") === "on",
            downloadable: type === "document" && formData.get("downloadable") === "on",
        },
    } as const;
}

export async function createLesson(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const sectionId = text(formData, "sectionId");
    const parsed = parseLesson(formData);
    if ("error" in parsed) return { error: parsed.error };

    if (parsed.values.is_published) {
        return { error: "Save the lesson and upload its file first, then publish it." };
    }

    const { data: section } = await admin.supabase
        .from("sections")
        .select("id")
        .eq("id", sectionId)
        .eq("course_id", courseId)
        .maybeSingle();
    if (!section) return { error: "That section could not be found." };

    const { count } = await admin.supabase
        .from("lessons")
        .select("id", { count: "exact", head: true })
        .eq("section_id", sectionId);

    const { data, error } = await admin.supabase
        .from("lessons")
        .insert({ ...parsed.values, course_id: courseId, section_id: sectionId, position: count ?? 0 })
        .select("id")
        .single();
    if (error) return { error: "The lesson could not be saved. Please try again." };

    await logAudit(admin.userId, "lesson.create", data.id, { courseId, title: parsed.values.title });
    refresh(courseId);
    redirect(`/admin/courses/${courseId}#content`);
}

export async function updateLesson(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const lessonId = text(formData, "lessonId");
    const parsed = parseLesson(formData);
    if ("error" in parsed) return { error: parsed.error };

    const { data: existing } = await admin.supabase
        .from("lessons")
        .select("type, file_key")
        .eq("id", lessonId)
        .eq("course_id", courseId)
        .maybeSingle();
    if (!existing) return { error: "That lesson could not be found." };
    if (existing.file_key && existing.type !== parsed.values.type) {
        return { error: "Remove the current file before changing the lesson type." };
    }
    if (parsed.values.is_published && !existing.file_key) {
        return { error: "Upload the file before publishing this lesson." };
    }

    const { error } = await admin.supabase
        .from("lessons")
        .update(parsed.values)
        .eq("id", lessonId)
        .eq("course_id", courseId);
    if (error) return { error: "The changes could not be saved. Please try again." };

    await logAudit(admin.userId, "lesson.update", lessonId, { title: parsed.values.title });
    refresh(courseId);
    return { message: "Changes saved." };
}

export async function moveLesson(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const ok = await reorder(
        admin.supabase,
        "lessons",
        "section_id",
        text(formData, "sectionId"),
        text(formData, "lessonId"),
        text(formData, "direction"),
    );
    if (!ok) return { error: "The order could not be changed. Please try again." };

    refresh(courseId);
    return null;
}

export async function deleteLesson(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = text(formData, "courseId");
    const lessonId = text(formData, "lessonId");

    if (await courseHasStudents(admin.supabase, courseId)) {
        return { error: "This course has students. Unpublish the lesson instead of deleting it." };
    }

    const { data: existing } = await admin.supabase
        .from("lessons")
        .select("file_key")
        .eq("id", lessonId)
        .eq("course_id", courseId)
        .maybeSingle();


    const { error } = await admin.supabase.from("lessons").delete().eq("id", lessonId).eq("course_id", courseId);
    if (error) return { error: "The lesson could not be deleted. Please try again." };

    if (existing?.file_key) await storage.remove([existing.file_key]);

    await logAudit(admin.userId, "lesson.delete", lessonId, { courseId });
    refresh(courseId);
    redirect(`/admin/courses/${courseId}#content`);
}