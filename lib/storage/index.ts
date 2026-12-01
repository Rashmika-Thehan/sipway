import "server-only";
import { createS3Provider } from "@/lib/storage/s3";
import type { StorageProvider } from "@/lib/storage/types";

// To use a different service: write a file that returns a StorageProvider
// (see types.ts) and change this one line. Nothing else in the app changes.
export const storage: StorageProvider = createS3Provider();