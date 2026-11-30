"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SubmitButton({
  children,
  pendingText = "Please wait…",
  variant = "brand",
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "brand" | "outline";
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      variant={variant === "outline" ? "outline" : "default"}
      disabled={pending}
      className={cn("w-full", variant === "brand" && "bg-brand text-brand-foreground hover:bg-brand/90")}
    >
      {pending ? pendingText : children}
    </Button>
  );
}
