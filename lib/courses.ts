import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

export type CourseSummary = {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    price_cents: number;
};

export type Lesson = {
    id: string;
    section_id: string;
    title: string;
    type: "video" | "document";
    position: number;
    duration_seconds: number | null;
    is_free_preview: boolean;
};

export type Section = { id: string; title: string; position: number; lessons: Lesson[] };

export type CourseDetail = CourseSummary & {
    description: string | null;
    sections: Section[];
};

export const getPublishedCourses = cache(async (limit?: number) => {
    const supabase = createPublicClient();
    let query = supabase
        .from("courses")
        .select("id, slug, title, summary, price_cents")
        .eq("status", "published")
        .order("created_at", { ascending: false });
    if (limit) query = query.limit(limit);

    const { data, error } = await query;
    return { courses: (data ?? []) as CourseSummary[], failed: Boolean(error) };
});

export const getCourseDetail = cache(async (slug: string) => {
    const supabase = createPublicClient();

    const { data: course, error } = await supabase
        .from("courses")
        .select("id, slug, title, summary, description, price_cents")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

    if (error) return { course: null, failed: true };
    if (!course) return { course: null, failed: false };

    const [sectionsResult, lessonsResult] = await Promise.all([
        supabase.from("sections").select("id, title, position").eq("course_id", course.id).order("position"),
        supabase
            .from("lessons")
            .select("id, section_id, title, type, position, duration_seconds, is_free_preview")
            .eq("course_id", course.id)
            .order("position"),
    ]);

    if (sectionsResult.error || lessonsResult.error) return { course: null, failed: true };

    const lessons = (lessonsResult.data ?? []) as Lesson[];
    const detail: CourseDetail = {
        ...(course as Omit<CourseDetail, "sections">),
        sections: (sectionsResult.data ?? []).map((section) => ({
            ...(section as Omit<Section, "lessons">),
            lessons: lessons.filter((lesson) => lesson.section_id === section.id),
        })),
    };

    return { course: detail, failed: false };
});