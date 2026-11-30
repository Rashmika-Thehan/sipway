"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
    children,
    className,
    delay = 0,
    onMount = false,
}: {
    children: React.ReactNode;
    className?: string;
    delay?: number;
    onMount?: boolean;
}) {
    const reduce = useReducedMotion();
    const initial = { opacity: 0, y: reduce ? 0 : 32 };
    const visible = { opacity: 1, y: 0 };
    const transition = { duration: 0.7, ease: EASE, delay };

    if (onMount) {
        return (
            <motion.div className={className} initial={initial} animate={visible} transition={transition}>
                {children}
            </motion.div>
        );
    }

    return (
        <motion.div
            className={className}
            initial={initial}
            whileInView={visible}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={transition}
        >
            {children}
        </motion.div>
    );
}