import Link from "next/link";
import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { signOut } from "@/app/auth/actions";
import { io } from "next/cache";

export function AdminSkeleton() {
    return (
        <div className="p-6" aria-hidden="true">
            <div className="h-8 w-1/3 rounded-lg bg-muted" />
        </div>
    );
}

export async function AdminFrame({ children }: { children: React.ReactNode }) {
    await io();
    const admin = await requireAdmin();

    return (
        <div className="min-h-screen lg:grid lg:grid-cols-[256px_1fr]">
            <aside className="flex flex-col gap-6 border-b border-border p-4 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
                <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-2">
                    <Link href="/admin/courses" aria-label="Sipway admin home">
                        <Logo className="h-8 w-auto" />
                    </Link>
                    <p className="caption-2 text-muted-foreground">Admin</p>
                </div>

                <AdminNav />

                <div className="flex flex-col gap-3 lg:mt-auto">
                    <p className="caption-2 truncate text-muted-foreground">{admin.name}</p>
                    <Link
                        href="/"
                        className="body-5 flex items-center gap-2 rounded-lg text-muted-foreground transition-colors duration-300 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <ArrowSquareOut size={16} />
                        View site
                    </Link>
                    <div className="flex items-center gap-2">
                        <ThemeToggle className="rounded-lg" />
                        <form action={signOut}>
                            <Button type="submit" variant="outline">
                                Sign out
                            </Button>
                        </form>
                    </div>
                </div>
            </aside>

            <main id="main" className="min-w-0 p-6 lg:p-12">
                {children}
            </main>
        </div>
    );
}