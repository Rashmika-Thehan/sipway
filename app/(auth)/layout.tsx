import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-8 p-6">
      <Link href="/" aria-label="Sipway home" className="self-start">
        <Logo className="h-8 w-auto" />
      </Link>
      {children}
    </main>
  );
}
