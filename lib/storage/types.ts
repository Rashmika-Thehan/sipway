// What the browser needs in order to upload one file directly to storage.
export type UploadTarget = {
    url: string;
    method: "PUT";
    headers: Record<string, string>;
};

export interface StorageProvider {
    // A short-lived way for the browser to upload one file.
    createUpload(key: string, contentType: string): Promise<UploadTarget>;
    // Does the file exist, and how big is it?
    head(key: string): Promise<{ size: number } | null>;
    // Delete files. Never throws, because a leftover file is wasted space, not a security problem.
    remove(keys: string[]): Promise<void>;
    // A short-lived link to read or download a file. Used by the learning area later.
    createDownloadUrl(
        key: string,
        options: { expiresIn: number; fileName?: string; inline?: boolean },
    ): Promise<string>;
}