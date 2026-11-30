"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/app/auth/actions";
import { SubmitButton } from "@/components/auth/submit-button";
import { FormMessage } from "@/components/auth/form-message";
import { ResendVerification } from "@/components/auth/resend-verification";

export function SignupForm() {
  const [state, action] = useActionState(signUp, null);

  if (state?.needsVerification && state.email) {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <h2 className="heading-6">Check your inbox</h2>
          <p className="body-6 text-muted-foreground">
            We sent a verification link to <span className="body-5 text-foreground">{state.email}</span>.
            Open it on any device to finish creating your account.
          </p>
        </div>
        <ResendVerification email={state.email} />
        <p className="caption-2 text-muted-foreground">
          Wrong address?{" "}
          <Link href="/signup" className="underline underline-offset-4">
            Start again
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" autoComplete="name" required defaultValue={state?.fullName ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <p className="caption-2 text-muted-foreground">At least 8 characters.</p>
      </div>
      <FormMessage error={state?.error} />
      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>
    </form>
  );
}
