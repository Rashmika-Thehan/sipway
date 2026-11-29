"use client";

import { GoogleLogo } from "@phosphor-icons/react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/app/auth/actions";

function GoogleSubmit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" size="lg" disabled={pending} className="w-full">
      <GoogleLogo size={20} weight="bold" />
      {pending ? "Opening Google…" : "Continue with Google"}
    </Button>
  );
}

export function GoogleButton({ next }: { next?: string }) {
  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next ?? ""} />
      <GoogleSubmit />
    </form>
  );
}
