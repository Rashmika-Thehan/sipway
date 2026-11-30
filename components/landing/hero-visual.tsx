import { CheckCircle, FileText, Play, PlayCircle } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";

type Row = { kind: "video" | "document"; done?: boolean; current?: boolean; width: string };

const ROWS: Row[] = [
    { kind: "video", done: true, width: "w-3/4" },
    { kind: "video", done: true, width: "w-2/3" },
    { kind: "video", current: true, width: "w-5/6" },
    { kind: "document", width: "w-1/2" },
    { kind: "video", width: "w-2/3" },
    { kind: "document", width: "w-3/5" },
];

export function HeroVisual() {
    return (
        <div
            role="img"
            aria-label="Illustration of the Sipway learning screen: a video player beside a list of lessons and documents."
            className="rounded-2xl border border-border bg-card p-2"
        >
            <div className="grid gap-2 lg:grid-cols-[2fr_1fr]">
                <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-muted">
                    <div className="absolute left-6 top-6 flex flex-col gap-2">
                        <span className="h-2 w-32 rounded-full bg-foreground/20" />
                        <span className="h-2 w-20 rounded-full bg-foreground/10" />
                    </div>
                    <span className="flex size-16 items-center justify-center rounded-full bg-brand text-brand-foreground">
                        <Play size={24} weight="fill" />
                    </span>
                    <div className="absolute inset-x-6 bottom-6 h-1 rounded-full bg-foreground/20">
                        <div className="h-full w-1/3 rounded-full bg-brand" />
                    </div>
                </div>

                <ul className="flex flex-col gap-1 bg-muted p-2 rounded-lg">
                    {ROWS.map((row, index) => {
                        const Icon = row.done ? CheckCircle : row.kind === "video" ? PlayCircle : FileText;
                        return (
                            <li
                                key={index}
                                className={cn("flex items-center gap-3 px-3 py-3", row.current && "bg-card")}
                            >
                                <Icon
                                    size={20}
                                    weight={row.done ? "fill" : "regular"}
                                    className={row.done ? "text-brand" : "text-muted-foreground"}
                                />
                                <span className={cn("h-2 rounded-full bg-foreground/15", row.width)} />
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}