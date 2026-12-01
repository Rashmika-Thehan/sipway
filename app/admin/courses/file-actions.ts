"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin";
import { logAudit } from "@/lib/audit";
import { storage } from "@/lib/storage";
import type { UploadTarget } from "@/lib/storage/types";
import { UPLOAD_RULES, extensionOf, resolveContentType, type LessonKind } from "@/lib/upload-rules";
import type { ActionState } from "@/app/admin/courses/content-actions";

const NO_PERMISSION = "You do not have permission to do that.";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function refresh(courseId: string, lessonId: string) {
    revalidatePath(`/admin/courses/${courseId}`);
    revalidatePath(`/admin/courses/${courseId}/lessons/${lessonId}`);
    revalidatePath("/courses/[slug]", "page");
}

export async function createUpload(input: {
    courseId: string;
    lessonId: string;
    fileName: string;
    size: number;
}): Promise<{ error?: string; target?: UploadTarget; key?: string }> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const { courseId, lessonId, fileName, size } = input;
    if (!UUID.test(courseId) || !UUID.test(lessonId)) return { error: "That lesson could not be found." };

    const { data: lesson } = await admin.supabase
        .from("lessons")
        .select("type")
        .eq("id", lessonId)
        .eq("course_id", courseId)
        .maybeSingle();
    if (!lesson) return { error: "That lesson could not be found." };

    const kind = lesson.type as LessonKind;
    const contentType = resolveContentType(kind, fileName);
    if (!contentType) return { error: `Choose ${UPLOAD_RULES[kind].label}.` };
    if (!Number.isFinite(size) || size <= 0 || size > UPLOAD_RULES[kind].maxBytes) {
        return { error: "That file is empty or larger than the limit." };
    }

    // A fresh key every time, so a failed upload can never damage the file already attached.
    const key = `courses/${courseId}/lessons/${lessonId}/${crypto.randomUUID()}.${extensionOf(fileName)}`;

    try {
        const target = await storage.createUpload(key, contentType);
        return { target, key };
    } catch (error) {
        console.error("createUpload failed", error);
        return { error: "File storage is not set up correctly. Check the storage settings." };
    }
}

export async function attachFile(input: {
    courseId: string;
    lessonId: string;
    key: string;
    fileName: string;
}): Promise<{ error?: string; message?: string }> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const { courseId, lessonId, key, fileName } = input;
    if (!UUID.test(courseId) || !UUID.test(lessonId)) return { error: "That lesson could not be found." };
    if (!key.startsWith(`courses/${courseId}/lessons/${lessonId}/`)) {
        return { error: "That upload does not belong to this lesson." };
    }

    const { data: lesson } = await admin.supabase
        .from("lessons")
        .select("type, file_key")
        .eq("id", lessonId)
        .eq("course_id", courseId)
        .maybeSingle();
    if (!lesson) return { error: "That lesson could not be found." };

    const kind = lesson.type as LessonKind;
    const contentType = resolveContentType(kind, key);
    if (!contentType) return { error: `Choose ${UPLOAD_RULES[kind].label}.` };

    // Trust the storage, not the browser: confirm the file exists and check its real size.
    const head = await storage.head(key);
    if (!head) return { error: "We could not find the uploaded file. Please try again." };
    if (head.size <= 0 || head.size > UPLOAD_RULES[kind].maxBytes) {
        await storage.remove([key]);
        return { error: "That file is empty or larger than the limit." };
    }

    const { error } = await admin.supabase
        .from("lessons")
        .update({
            file_key: key,
            file_size_bytes: head.size,
            file_name: fileName.slice(0, 200),
            file_content_type: contentType,
        })
        .eq("id", lessonId)
        .eq("course_id", courseId);
    if (error) {
        await storage.remove([key]);
        return { error: "The file uploaded but could not be attached. Please try again." };
    }

    if (lesson.file_key && lesson.file_key !== key) await storage.remove([lesson.file_key]);

    await logAudit(admin.userId, "lesson.file", lessonId, { courseId, fileName, size: head.size });
    refresh(courseId, lessonId);
    return { message: "File uploaded." };
}

export async function removeFile(_prev: ActionState, formData: FormData): Promise<ActionState> {
    const admin = await assertAdmin();
    if (!admin) return { error: NO_PERMISSION };

    const courseId = String(formData.get("courseId") ?? "");
    const lessonId = String(formData.get("lessonId") ?? "");
    if (!UUID.test(courseId) || !UUID.test(lessonId)) return { error: "That lesson could not be found." };

    const { data: lesson } = await admin.supabase
        .from("lessons")
        .select("file_key")
        .eq("id", lessonId)
        .eq("course_id", courseId)
        .maybeSingle();
    if (!lesson?.file_key) return { error: "This lesson has no file." };

    // No file means the lesson cannot be live, so it goes back to draft.
    const { error } = await admin.supabase
        .from("lessons")
        .update({ file_key: null, file_size_bytes: null, file_name: null, file_content_type: null, is_published: false })
        .eq("id", lessonId)
        .eq("course_id", courseId);
    if (error) return { error: "The file could not be removed. Please try again." };

    await storage.remove([lesson.file_key]);
    await logAudit(admin.userId, "lesson.file.remove", lessonId, { courseId });
    refresh(courseId, lessonId);
    return { message: "File removed. The lesson is back in draft." };
}