import type { Metadata } from "next";
import Link from "next/link";
import { GoogleButton } from "@/components/auth/google-button";
import { OrDivider } from "@/components/auth/or-divider";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "Create account | Sipway" };

export default function SignupPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="heading-5">Create your account</h1>
        <p className="body-6 text-muted-foreground">Buy a course once and keep it for life.</p>
      </div>
      <GoogleButton />
      <OrDivider />
      <SignupForm />
      <p className="body-6 text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
