"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

export type FormState = {
  error?: string;
  message?: string;
  email?: string;
  fullName?: string;
  needsVerification?: boolean;
} | null;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const fullName = field(formData, "fullName");
  const email = field(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (fullName.length < 2) return { error: "Enter your full name.", email, fullName };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", email, fullName };
  if (password.length < 8) {
    return { error: "Use at least 8 characters for your password.", email, fullName };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      // Used by Supabase's default email link. Harmless once custom templates use /auth/confirm.
      emailRedirectTo: `${SITE_URL}/auth/callback?next=/my-courses`,
    },
  });

  if (error) {
    if (error.code === "over_email_send_rate_limit") {
      return { error: "Too many emails were sent. Wait a few minutes and try again.", email, fullName };
    }
    if (error.code === "weak_password") {
      return { error: "That password is too easy to guess. Try a longer one.", email, fullName };
    }
    return { error: "We could not create your account. Please try again.", email, fullName };
  }

  // Supabase answers the same way when the email already exists, so we never
  // reveal whether an address is registered.
  return { needsVerification: true, email };
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(field(formData, "next"));

  if (!EMAIL_RE.test(email) || !password) {
    return { error: "Enter your email and password.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        error: "Your email is not verified yet. Open the link we sent you.",
        email,
        needsVerification: true,
      };
    }
    return { error: "Incorrect email or password.", email };
  }

  redirect(next);
}

export async function resendVerification(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${SITE_URL}/auth/callback?next=/my-courses` },
  });

  if (error?.code === "over_email_send_rate_limit") {
    return { error: "Please wait a few minutes before asking for another email.", email };
  }
  return { message: "If that address needs verifying, a new link is on its way.", email };
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", email };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/reset-password`,
  });

  // Same answer whether or not the account exists.
  return { message: "If an account exists for that email, a reset link is on its way.", email };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 8) return { error: "Use at least 8 characters for your password." };
  if (password !== confirm) return { error: "The two passwords do not match." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    if (error.code === "same_password") {
      return { error: "Choose a password different from your current one." };
    }
    return { error: "We could not update your password. Request a new reset link and try again." };
  }

  redirect("/my-courses");
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNext(field(formData, "next"));
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${SITE_URL}/auth/callback?next=${encodeURIComponent(next)}` },
  });

  if (error || !data.url) redirect("/login?error=oauth");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
