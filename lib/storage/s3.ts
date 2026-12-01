import "server-only";
import {
    DeleteObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { StorageProvider } from "@/lib/storage/types";

export function createS3Provider(): StorageProvider {
    let cached: { client: S3Client; bucket: string } | null = null;

    // Created on first use, so a missing setting fails the upload, not the whole build.
    function connection() {
        if (cached) return cached;

        const bucket = process.env.STORAGE_BUCKET;
        const region = process.env.STORAGE_REGION;
        const accessKeyId = process.env.STORAGE_ACCESS_KEY_ID;
        const secretAccessKey = process.env.STORAGE_SECRET_ACCESS_KEY;
        if (!bucket || !region || !accessKeyId || !secretAccessKey) {
            throw new Error("Storage environment variables are missing");
        }

        cached = {
            bucket,
            client: new S3Client({
                region,
                endpoint: process.env.STORAGE_ENDPOINT || undefined, // empty for AWS S3
                forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE === "true", // true for Supabase
                credentials: { accessKeyId, secretAccessKey },
                // Newer SDK versions add extra checksum headers that some S3 compatible services and browser uploads do not accept.
                requestChecksumCalculation: "WHEN_REQUIRED",
                responseChecksumValidation: "WHEN_REQUIRED",
            }),
        };
        return cached;
    }

    return {
        async createUpload(key, contentType) {
            const { client, bucket } = connection();
            const url = await getSignedUrl(
                client,
                new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
                { expiresIn: 3600 },
            );
            return { url, method: "PUT", headers: { "Content-Type": contentType } };
        },

        async head(key) {
            try {
                const { client, bucket } = connection();
                const result = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
                return { size: result.ContentLength ?? 0 };
            } catch {
                return null;
            }
        },

        async remove(keys) {
            if (keys.length === 0) return;
            try {
                const { client, bucket } = connection();
                const results = await Promise.allSettled(
                    keys.map((Key) => client.send(new DeleteObjectCommand({ Bucket: bucket, Key }))),
                );
                for (const result of results) {
                    if (result.status === "rejected") console.error("Storage delete failed", result.reason);
                }
            } catch (error) {
                console.error("Storage delete failed", error);
            }
        },

        async createDownloadUrl(key, { expiresIn, fileName, inline }) {
            const { client, bucket } = connection();
            const safeName = fileName?.replace(/["\\\r\n]/g, "");
            return getSignedUrl(
                client,
                new GetObjectCommand({
                    Bucket: bucket,
                    Key: key,
                    ResponseContentDisposition: `${inline ? "inline" : "attachment"}${safeName ? `; filename="${safeName}"` : ""}`,
                }),
                { expiresIn },
            );
        },
    };
}