import { cn } from "@/utils/cn";

interface SectionHeadingProps {
  title: string;
  description?: string;
  align?: "left" | "center";
}

export function SectionHeading({
  title,
  description,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div className={cn("space-y-1", align === "center" && "text-center")}>
      <h2 className="font-display text-lg font-semibold tracking-tight text-slate-100">
        {title}
      </h2>
      {description ? (
        <p className="text-sm leading-6 text-muted">{description}</p>
      ) : null}
    </div>
  );
}
