import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export function PrimaryCta() {
    return (
        <Link
            href="/#courses"
            className="button-md inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-brand-foreground transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand/90 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
            Browse courses
            <ArrowRight size={20} weight="bold" />
        </Link>
    );
}