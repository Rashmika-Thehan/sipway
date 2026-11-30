"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// More items are added as each admin page is built.
const ITEMS = [{ label: "Courses", href: "/admin/courses", icon: BookOpen }];

export function AdminNav() {
    const pathname = usePathname();
    return (
        <nav aria-label="Admin">
            <ul className="flex gap-1 lg:flex-col">
                {ITEMS.map(({ label, href, icon: Icon }) => {
                    const current = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={current ? "page" : undefined}
                                className={cn(
                                    "title-4 flex items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    current ? "bg-muted text-foreground" : "text-muted-foreground",
                                )}
                            >
                                <Icon size={20} />
                                {label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}