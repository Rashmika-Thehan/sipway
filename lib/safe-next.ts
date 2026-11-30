// Only allow redirects to pages on this site. Stops "open redirect" tricks
// like ?next=https://evil.example or ?next=//evil.example.
export function safeNext(value: string | null | undefined, fallback = "/my-courses") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
