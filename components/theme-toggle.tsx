"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
    const { resolvedTheme, setTheme } = useTheme();
    const isDark = resolvedTheme === "dark";
    return (
        <Button
            variant="outline"
            size="icon"
            aria-label="Switch theme"
            className={cn(className)}
            onClick={() => setTheme(isDark ? "light" : "dark")}
        >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </Button>
    );
}