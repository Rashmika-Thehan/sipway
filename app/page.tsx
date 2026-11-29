import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Placeholder home page. The real landing page is built in its own branch.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 p-6">
      <header className="flex items-center justify-between">
        <Logo className="h-8 w-auto" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
            Sign in
          </Link>
        </div>
      </header>
      <section className="space-y-2">
        <h1 className="heading-3">Sipway</h1>
        <p className="body-3 text-muted-foreground">Landing page coming soon.</p>
      </section>
    </main>
  );
}
