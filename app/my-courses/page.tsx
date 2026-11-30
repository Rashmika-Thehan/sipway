import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";

export const instant = false;
export const metadata: Metadata = { title: "My courses | Sipway" };

export default async function MyCoursesPage() {
  const { supabase, claims } = await requireUser("/my-courses");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", claims.sub)
    .single();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 p-6">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Sipway home">
          <Logo className="h-8 w-auto" />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <form action={signOut}>
            <Button type="submit" variant="outline">
              Sign out
            </Button>
          </form>
        </div>
      </header>

      <section className="space-y-2">
        <h1 className="heading-4">Hello, {profile?.full_name ?? "there"}</h1>
        <p className="body-3 text-muted-foreground">
          Courses you buy will appear here. You have none yet.
        </p>
      </section>

      {/* Temporary check for development. Removed in the learning area branch. */}
      <p className="caption-2 text-muted-foreground">
        Signed in as {claims.email} · role: {profile?.role ?? "unknown"}
      </p>
    </main>
  );
}
