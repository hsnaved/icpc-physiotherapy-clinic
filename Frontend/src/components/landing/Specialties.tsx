import { specialties } from "@/lib/mock-data";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function Specialties() {
  const [a, b, c, d, e, f] = specialties;

  const Icon = (name: string): LucideIcon =>
    (Icons[name as keyof typeof Icons] as LucideIcon) ?? Icons.Sparkles;

  return (
    <section className="py-16 md:py-24 bg-section-tint">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-[0.125rem] w-10 bg-brand-amber" />
            <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
              Why patients choose us
            </div>
          </div>
          <h2 className="text-4xl md:text-5xl font-display">
            A calmer path to <span className="italic text-brand-blue">recovery.</span>
          </h2>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 md:h-[35rem]">
          {/* Large hero card */}
          <BentoCard
            className="md:col-span-2 md:row-span-2 bg-white ring-1 ring-border hover:ring-brand-blue"
            iconClass="bg-brand-blue/10 text-brand-blue"
            icon={Icon(a.icon)}
            title="Comprehensive Physiotherapy Assessment"
            body="Every successful recovery starts with understanding your condition. Our comprehensive assessment helps us identify the underlying cause and create the right path to recovery."
            highlight="We don't just treat pain. We find its root cause."
            large
          />
          {/* Wide */}
          <BentoCard
            className="md:col-span-2 bg-brand-blue text-white hover:ring-1 hover:ring-brand-blue"
            iconClass="bg-white/15 text-white"
            icon={Icon(b.icon)}
            title={b.title}
            body={b.body}
            circleIcon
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
            comingSoon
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
  highlight,
  className = "",
  iconClass = "",
  large,
  row,
  circleIcon,
  comingSoon,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  highlight?: string;
  className?: string;
  iconClass?: string;
  large?: boolean;
  row?: boolean;
  circleIcon?: boolean;
  comingSoon?: boolean;
}) {
  return (
    <div
      className={`group relative rounded-3xl p-7 md:p-8 flex flex-col ${
        large ? "justify-start" : row ? "flex-row items-center gap-5" : "justify-between"
      } shadow-soft transition hover:-translate-y-0.5 ${className}`}
    >
      {large ? (
        <>
          <div className="flex items-center gap-3">
            <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconClass}`}>
              <Icon className="size-5" />
            </div>
            <span className="text-[0.625rem] font-semibold uppercase text-brand-green">
              A thoughtful path to recovery
            </span>
          </div>
          <h3 className="mt-3 font-display text-xl font-semibold leading-tight text-foreground md:text-2xl">
            {title}
          </h3>
          <p className="mt-1 text-sm font-semibold leading-snug text-brand-blue">“{highlight}”</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{body}</p>

          <div className="mt-3 border-t border-border pt-2.5">
            <div className="text-[0.625rem] font-semibold uppercase text-muted-foreground">What we assess</div>
            <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {([
                ["HeartPulse", "Pain Conditions"],
                ["Bone", "Orthopaedic"],
                ["Brain", "Neurological"],
                ["Accessibility", "Geriatric"],
                ["Baby", "Paediatric"],
                ["Users", "Women's & Men's Health"],
              ] as [string, string][]).map(([iconName, label], index) => {
                const CategoryIcon: LucideIcon =
                  (Icons[iconName as keyof typeof Icons] as LucideIcon) ?? Icons.Sparkles;
                return (
                  <div key={label} className="flex min-w-0 items-center gap-1.5 text-xs text-foreground">
                    <CategoryIcon className={`size-3.5 shrink-0 ${index % 2 ? "text-brand-green" : "text-brand-blue"}`} />
                    <span className="truncate">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 border-t border-border pt-2">
            <div className="text-[0.625rem] font-semibold uppercase text-muted-foreground">Our assessment approach</div>
            <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {[
                "Patient History",
                "Pain Assessment",
                "Posture & Movement Analysis",
                "Balance & Functional Assessment",
              ].map((step, index) => (
                <div key={step} className="flex min-w-0 items-start gap-1.5 text-[0.625rem] leading-snug text-foreground">
                  <span className="grid size-4 shrink-0 place-items-center rounded-full bg-brand-blue/10 text-[0.5625rem] font-semibold text-brand-blue">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-auto pt-2.5 text-[0.625rem] leading-snug text-muted-foreground">
            <span className="font-semibold text-brand-green">Your recovery plan · </span>
            We explain your condition in simple terms, create a personalized treatment plan and provide a home exercise plan.
          </p>
        </>
      ) : (
        <>
          <div
            className={`grid ${circleIcon ? "rounded-full" : "rounded-2xl"} ${large ? "size-14" : "size-12"} place-items-center ${iconClass} ${
              row ? "shrink-0" : ""
            }`}
          >
            <Icon className={large ? "size-7" : "size-6"} />
          </div>
          <div className={row ? "min-w-0" : "mt-6"}>
            <div className="flex flex-wrap items-center gap-2 font-semibold text-lg">
              {title}
              {comingSoon && (
                <span className="rounded-full bg-brand-amber/15 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase text-brand-amber">
                  Coming soon
                </span>
              )}
            </div>
            <p className="mt-2 text-sm opacity-80">{body}</p>
          </div>
        </>
      )}
    </div>
  );
}
