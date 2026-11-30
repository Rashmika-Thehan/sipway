import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminFrame, AdminSkeleton } from "@/components/admin/admin-frame";

export const metadata: Metadata = { title: "Admin | Sipway", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense fallback={<AdminSkeleton />}>
            <AdminFrame>{children}</AdminFrame>
        </Suspense>
    );
}