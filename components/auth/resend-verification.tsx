"use client";

import { useActionState } from "react";
import { resendVerification } from "@/app/auth/actions";
import { SubmitButton } from "@/components/auth/submit-button";
import { FormMessage } from "@/components/auth/form-message";

export function ResendVerification({ email }: { email: string }) {
  const [state, action] = useActionState(resendVerification, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="email" value={email} />
      <SubmitButton variant="outline" pendingText="Sending…">
        Send the link again
      </SubmitButton>
      <FormMessage error={state?.error} message={state?.message} />
    </form>
  );
}
