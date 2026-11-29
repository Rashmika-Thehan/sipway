import type { Metadata } from "next";
import Link from "next/link";
import { GoogleButton } from "@/components/auth/google-button";
import { OrDivider } from "@/components/auth/or-divider";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in | Sipway" };

const ERRORS: Record<string, string> = {
  link: "That link has expired or was already used. Request a new one.",
  oauth: "Google sign in did not finish. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="heading-5">Sign in</h1>
        <p className="body-6 text-muted-foreground">Pick up your courses where you left off.</p>
      </div>
      {error && ERRORS[error] ? (
        <p role="alert" className="body-6 text-destructive">
          {ERRORS[error]}
        </p>
      ) : null}
      <GoogleButton next={next} />
      <OrDivider />
      <LoginForm next={next} />
      <p className="body-6 text-muted-foreground">
        New to Sipway?{" "}
        <Link href="/signup" className="text-foreground underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </div>
  );
}
