import { requireAdmin } from "@/lib/admin";
import { CourseForm } from "@/components/admin/course-form";
import { createCourse } from "@/app/admin/courses/actions";

export default async function NewCoursePage() {
    await requireAdmin();

    return (
        <div className="max-w-[680px] space-y-8">
            <header className="space-y-2">
                <h1 className="heading-5">New course</h1>
                <p className="body-6 text-muted-foreground">
                    The course starts as a draft. Add lessons, then publish it.
                </p>
            </header>
            <CourseForm
                action={createCourse}
                initial={{ title: "", slug: "", price: "", summary: "", description: "" }}
                submitLabel="Create course"
                cancelHref="/admin/courses"
            />
        </div>
    );
}