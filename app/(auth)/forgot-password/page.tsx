import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/auth/forgot-form";

export const metadata: Metadata = { title: "Reset password | Sipway" };

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="heading-5">Reset your password</h1>
        <p className="body-6 text-muted-foreground">
          Enter your email and we will send you a link to choose a new password.
        </p>
      </div>
      <ForgotForm />
      <p className="body-6 text-muted-foreground">
        <Link href="/login" className="text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
