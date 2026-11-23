import { specialties } from "@/lib/mock-data";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function Specialties() {
  const [a, b, c, d, e, f] = specialties;

  const Icon = (name: string) =>
    (Icons[name as keyof typeof Icons] as LucideIcon) ?? Icons.Sparkles;

  return (
    <section className="py-16 md:py-24 bg-section-tint">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-[2px] w-10 bg-brand-amber" />
            <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
              Why patients choose us
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-display">
            A calmer path to <span className="italic text-brand-blue">recovery.</span>
          </h2>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 md:h-[560px]">
          {/* Large hero card */}
          <BentoCard
            className="md:col-span-2 md:row-span-2 bg-brand-blue text-white"
            iconClass="bg-white/15 text-white"
            icon={Icon(a.icon)}
            title={a.title}
            body={a.body}
            large
          />
          {/* Wide */}
          <BentoCard
            className="md:col-span-2 bg-white ring-1 ring-border hover:ring-brand-amber"
            iconClass="bg-brand-amber/15 text-brand-amber"
            icon={Icon(b.icon)}
            title={b.title}
            body={b.body}
          />
          {/* Two small */}
          <BentoCard
            className="bg-brand-green text-white"
            iconClass="bg-white/15 text-white"
            icon={Icon(c.icon)}
            title={c.title}
            body={c.body}
          />
          <BentoCard
            className="bg-white ring-1 ring-border hover:ring-brand-blue"
            iconClass="bg-brand-blue/10 text-brand-blue"
            icon={Icon(d.icon)}
            title={d.title}
            body={d.body}
          />
        </div>

        {/* Secondary row */}
        <div className="grid gap-4 md:grid-cols-2 mt-4">
          <BentoCard
            className="bg-white ring-1 ring-border hover:ring-brand-green"
            iconClass="bg-brand-green/10 text-brand-green"
            icon={Icon(e.icon)}
            title={e.title}
            body={e.body}
            row
          />
          <BentoCard
            className="bg-white ring-1 ring-border hover:ring-brand-amber"
            iconClass="bg-brand-amber/15 text-brand-amber"
            icon={Icon(f.icon)}
            title={f.title}
            body={f.body}
            row
          />
        </div>
      </div>
    </section>
  );
}

function BentoCard({
  icon: Icon,
  title,
  body,
  className = "",
  iconClass = "",
  large,
  row,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  className?: string;
  iconClass?: string;
  large?: boolean;
  row?: boolean;
}) {
  return (
    <div
      className={`group relative rounded-3xl p-7 md:p-8 flex flex-col ${
        large ? "justify-end" : row ? "flex-row items-center gap-5" : "justify-between"
      } shadow-soft transition hover:-translate-y-0.5 ${className}`}
    >
      <div
        className={`grid ${large ? "size-14" : "size-12"} place-items-center rounded-2xl ${iconClass} ${
          row ? "shrink-0" : ""
        }`}
      >
        <Icon className={large ? "size-7" : "size-6"} />
      </div>
      <div className={row ? "" : large ? "mt-8" : "mt-6"}>
        <div className={`font-semibold ${large ? "text-3xl font-display" : "text-lg"}`}>
          {title}
        </div>
        <p
          className={`mt-2 ${
            large ? "text-white/85 max-w-md text-base" : "text-sm opacity-80"
          }`}
        >
          {body}
        </p>
      </div>
    </div>
  );
}
