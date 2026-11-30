export function OrDivider() {
  return (
    <div className="flex items-center gap-3" role="separator" aria-label="or">
      <span className="h-px flex-1 bg-border" />
      <span className="caption-2 text-muted-foreground">or</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
