import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 p-6">
      <Logo />
      <p className="body-3 text-muted-foreground">
        Setup check. Use the button to switch between light and dark.
      </p>
      <div>
        <ThemeToggle />
      </div>
    </main>
  );
}