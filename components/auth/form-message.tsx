// Announces errors and confirmations to screen readers as they appear.
export function FormMessage({ error, message }: { error?: string; message?: string }) {
  return (
    <div aria-live="polite">
      {error ? (
        <p role="alert" className="body-6 text-destructive">
          {error}
        </p>
      ) : null}
      {message ? <p className="body-6 text-muted-foreground">{message}</p> : null}
    </div>
  );
}
