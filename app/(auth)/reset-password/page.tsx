import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { ResetForm } from "@/components/auth/reset-form";

export const instant = false;
export const metadata: Metadata = { title: "Choose a new password | Sipway" };

export default async function ResetPasswordPage() {
  // The reset email link signs the person in for a short time, so this page needs a session.
  await requireUser("/reset-password");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="heading-5">Choose a new password</h1>
        <p className="body-6 text-muted-foreground">You will stay signed in afterwards.</p>
      </div>
      <ResetForm />
    </div>
  );
}
