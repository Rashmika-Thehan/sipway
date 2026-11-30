import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Refund Policy | Sipway" };

export default function RefundsPage() {
    return <LegalPage slug="refunds" />;
}