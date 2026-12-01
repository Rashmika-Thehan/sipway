"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadSimple } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/auth/form-message";
import { attachFile, createUpload } from "@/app/admin/courses/file-actions";
import { UPLOAD_RULES, formatBytes, resolveContentType, type LessonKind } from "@/lib/upload-rules";

type Status = "idle" | "uploading" | "saving";

export function FileUpload({
    courseId,
    lessonId,
    kind,
    hasFile,
}: {
    courseId: string;
    lessonId: string;
    kind: LessonKind;
    hasFile: boolean;
}) {
    const router = useRouter();
    const input = useRef<HTMLInputElement>(null);
    const request = useRef<XMLHttpRequest | null>(null);
    const cancelled = useRef(false);
    const [status, setStatus] = useState<Status>("idle");
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string>();
    const [message, setMessage] = useState<string>();
    const rule = UPLOAD_RULES[kind];

    function finish() {
        setStatus("idle");
        setProgress(0);
        if (input.current) input.current.value = "";
    }

    async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;

        setError(undefined);
        setMessage(undefined);
        cancelled.current = false;

        if (!resolveContentType(kind, file.name)) {
            setError(`Choose ${rule.label}.`);
            finish();
            return;
        }
        if (file.size > rule.maxBytes) {
            setError(`That file is ${formatBytes(file.size)}. The limit is ${formatBytes(rule.maxBytes)}.`);
            finish();
            return;
        }

        setStatus("uploading");
        setProgress(0);

        const upload = await createUpload({ courseId, lessonId, fileName: file.name, size: file.size });
        if (upload.error || !upload.target || !upload.key) {
            setError(upload.error ?? "The upload could not start. Please try again.");
            finish();
            return;
        }
        const { target } = upload;

        const uploaded = await new Promise<boolean>((resolve) => {
            const xhr = new XMLHttpRequest();
            request.current = xhr;
            xhr.open(target.method, target.url);
            for (const [name, value] of Object.entries(target.headers)) xhr.setRequestHeader(name, value);
            xhr.upload.onprogress = (progressEvent) => {
                if (progressEvent.lengthComputable) setProgress(progressEvent.loaded / progressEvent.total);
            };
            xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
            xhr.onerror = () => resolve(false);
            xhr.onabort = () => resolve(false);
            xhr.send(file);
        });
        request.current = null;

        if (!uploaded) {
            if (cancelled.current) setMessage("Upload cancelled.");
            else setError("The upload did not finish. Check your connection. If it keeps failing, check the bucket's CORS policy.");
            finish();
            return;
        }

        setStatus("saving");
        const saved = await attachFile({ courseId, lessonId, key: upload.key, fileName: file.name });
        if (saved.error) setError(saved.error);
        else setMessage(saved.message);
        finish();
        router.refresh();
    }

    const busy = status !== "idle";
    const percent = Math.round(progress * 100);

    return (
        <div className="space-y-4 rounded-2xl border border-dashed border-border p-6">
            <div className="space-y-1">
                <h2 className="title-2">{hasFile ? "Replace the file" : "Upload the file"}</h2>
                <p className="body-6 text-muted-foreground">Choose {rule.label}.</p>
            </div>

            <input
                ref={input}
                type="file"
                accept={Object.keys(rule.types).map((extension) => `.${extension}`).join(",")}
                onChange={onChange}
                disabled={busy}
                className="sr-only"
                id="lesson-file"
            />

            {busy ? (
                <div className="space-y-2">
                    <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={status === "saving" ? 100 : percent}
                        aria-label="Upload progress"
                        className="h-2 overflow-hidden rounded-full bg-muted"
                    >
                        <div
                            className="h-full origin-left rounded-full bg-brand"
                            style={{ transform: `scaleX(${status === "saving" ? 1 : progress})` }}
                        />
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <p className="caption-1 text-muted-foreground">
                            {status === "saving" ? "Saving…" : `Uploading… ${percent}%`}
                        </p>
                        {status === "uploading" ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    cancelled.current = true;
                                    request.current?.abort();
                                }}
                            >
                                Cancel
                            </Button>
                        ) : null}
                    </div>
                </div>
            ) : (
                <Button type="button" variant="outline" onClick={() => input.current?.click()}>
                    <UploadSimple size={16} />
                    {hasFile ? "Choose a new file" : "Choose file"}
                </Button>
            )}

            <FormMessage error={error} message={message} />
        </div>
    );
}