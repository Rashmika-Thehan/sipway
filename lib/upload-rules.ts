const MB = 1024 * 1024;

// Set these to match your storage. Supabase free plan: 50. AWS S3: up to 1024 or more.
const videoMb = Number(process.env.NEXT_PUBLIC_MAX_VIDEO_MB) || 1024;
const documentMb = Number(process.env.NEXT_PUBLIC_MAX_DOCUMENT_MB) || 50;

function limitText(mb: number) {
    return mb >= 1024 ? `${Math.round((mb / 1024) * 10) / 10} GB` : `${mb} MB`;
}

export const UPLOAD_RULES = {
    video: {
        label: `an MP4 video up to ${limitText(videoMb)}`,
        maxBytes: videoMb * MB,
        types: { mp4: "video/mp4" },
    },
    document: {
        label: `a PDF, Word, PowerPoint or Excel file up to ${limitText(documentMb)}`,
        maxBytes: documentMb * MB,
        types: {
            pdf: "application/pdf",
            docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
    },
} as const;

export type LessonKind = keyof typeof UPLOAD_RULES;

export function extensionOf(fileName: string) {
    const dot = fileName.lastIndexOf(".");
    return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
}

// The type comes from the file extension, never from what the browser claims.
export function resolveContentType(kind: LessonKind, fileName: string): string | null {
    const types = UPLOAD_RULES[kind].types as Record<string, string>;
    return types[extensionOf(fileName)] ?? null;
}

export function formatBytes(bytes: number) {
    if (bytes < MB) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    if (bytes < 1024 * MB) return `${(bytes / MB).toFixed(1)} MB`;
    return `${(bytes / (1024 * MB)).toFixed(2)} GB`;
}