
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getServices, type ApiService } from "@/lib/services";

export function Services() {
  const {
    data: services = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["services"],
    queryFn: getServices,
  });

  const specialized = services.filter(
    (service) => service.category === "SPECIALIZED"
  );

  const general = services.filter(
    (service) => service.category === "GENERAL"
  );

  if (isLoading) {
    return (
      <section id="services" className="py-16 md:py-24 text-center">
        Loading services...
      </section>
    );
  }

  if (isError) {
    return (
      <section id="services" className="py-16 md:py-24 text-center">
        Unable to load services. Please try again later.
      </section>
    );
  }

  return (
    <section id="services" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-widest text-primary font-semibold">
              Our services
            </div>

            <h2 className="mt-3 text-4xl md:text-5xl font-display">
              Care tailored to{" "}
              <span className="italic text-primary">your body.</span>
            </h2>
          </div>

          <p className="text-sm text-muted-foreground max-w-md">
            From specialised rehab programs to everyday pain relief — pick a
            service, choose a slot and we'll take care of the rest.
          </p>
        </div>

        {specialized.length > 0 && (
          <>
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="size-4 text-primary" />
              <span className="text-sm font-semibold uppercase tracking-widest">
                Specialized
              </span>
              <div className="flex-1 h-px bg-border ml-2" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {specialized.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  premium
                />
              ))}
            </div>
          </>
        )}

        {general.length > 0 && (
          <>
            <div className="flex items-center gap-2 mb-5 mt-16">
              <span className="text-sm font-semibold uppercase tracking-widest">
                General Physiotherapy
              </span>
              <div className="flex-1 h-px bg-border ml-2" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {general.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                />
              ))}
            </div>
          </>
        )}

        {services.length === 0 && (
          <p className="text-center py-12 text-muted-foreground">
            No services are currently available.
          </p>
        )}

      </div>
    </section>
  );
}

function ServiceCard({
  service,
  premium,
}: {
  service: ApiService;
  premium?: boolean;
}) {
  return (
    <Link
      to="/services/$slug"
      params={{ slug: String(service.id) }}
      className={`group flex flex-col rounded-3xl border overflow-hidden transition hover:-translate-y-1 ${
        premium
          ? "border-primary/20 bg-gradient-to-b from-primary-soft/70 to-card shadow-soft hover:shadow-glow"
          : "border-border bg-card shadow-soft hover:shadow-glow"
      }`}
    >
      <div className="relative h-44 overflow-hidden bg-secondary">
        {service.image_url ? (
          <img
            src={service.image_url}
            alt={service.name}
            loading="lazy"
            className="w-full h-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full grid place-items-center text-muted-foreground text-sm">
            No image available
          </div>
        )}

        {premium && (
          <Badge className="absolute top-3 right-3 rounded-full bg-primary text-primary-foreground border-0">
            Specialized
          </Badge>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="text-lg font-semibold leading-snug">
          {service.name}
        </div>

        <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
          {service.short_description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-end text-xs text-muted-foreground">
          <span>
            {service.duration_minutes
              ? `${service.duration_minutes} min`
              : "Duration not specified"}
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
          <div className="text-lg font-display">
            ₹{service.price ?? "—"}
          </div>

          <div className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            View details
            <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
