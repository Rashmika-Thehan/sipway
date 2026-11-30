import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy Policy | Sipway" };

export default function PrivacyPage() {
    return <LegalPage slug="privacy" />;
}