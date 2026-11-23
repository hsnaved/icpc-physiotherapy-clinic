import { Link } from "@tanstack/react-router";
import { services, doctors } from "@/lib/mock-data";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Services() {
  const specialized = services.filter((s) => s.type === "Specialized" && s.active);
  const general = services.filter((s) => s.type === "General" && s.active);

  return (
    <section id="services" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-widest text-primary font-semibold">
              Our services
            </div>
            <h2 className="mt-3 text-4xl md:text-5xl font-display">
              Care tailored to <span className="italic text-primary">your body.</span>
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            From specialised rehab programs to everyday pain relief — pick a service, choose a slot and we'll take care of the rest.
          </p>
        </div>

        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="size-4 text-primary" />
          <span className="text-sm font-semibold uppercase tracking-widest">Specialized</span>
          <div className="flex-1 h-px bg-border ml-2" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {specialized.map((s) => (
            <ServiceCard key={s.id} service={s} premium />
          ))}
        </div>

        <div className="flex items-center gap-2 mb-5 mt-16">
          <span className="text-sm font-semibold uppercase tracking-widest">General Physiotherapy</span>
          <div className="flex-1 h-px bg-border ml-2" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {general.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ service, premium }: { service: (typeof services)[number]; premium?: boolean }) {
  const doc = doctors.find((d) => d.id === service.doctorId);
  const Icon = (Icons[service.icon as keyof typeof Icons] as LucideIcon) ?? Icons.Activity;
  return (
    <Link
      to="/services/$slug"
      params={{ slug: service.slug }}
      className={`group flex flex-col rounded-3xl border overflow-hidden transition hover:-translate-y-1 ${
        premium
          ? "border-primary/20 bg-gradient-to-b from-primary-soft/70 to-card shadow-soft hover:shadow-glow"
          : "border-border bg-card shadow-soft hover:shadow-glow"
      }`}
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={service.image}
          alt={service.name}
          loading="lazy"
          className="w-full h-full object-cover transition group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <div className="grid size-10 place-items-center rounded-xl bg-background/90 backdrop-blur text-primary">
            <Icon className="size-5" />
          </div>
        </div>
        {premium && (
          <Badge className="absolute top-3 right-3 rounded-full bg-primary text-primary-foreground border-0">
            Specialized
          </Badge>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <div className="text-lg font-semibold leading-snug">{service.name}</div>
        <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
          {service.shortDescription}
        </p>
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>{doc?.name.replace("Dr. ", "Dr. ")}</span>
          <span>{service.duration}</span>
        </div>
        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
          <div className="text-lg font-display">
            ₹{service.price}
          </div>
          <div className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            View details <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
