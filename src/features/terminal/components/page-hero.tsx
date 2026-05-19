import { Badge } from "@/components/ui/badge";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  badge,
}: PageHeroProps) {
  return (
    <div className="surface-panel-strong rounded-[2rem] px-6 py-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-50 md:text-4xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-muted md:text-base">
            {description}
          </p>
        </div>

        {badge ? <Badge tone="info">{badge}</Badge> : null}
      </div>
    </div>
  );
}
