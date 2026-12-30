
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getServiceById } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/services/$slug")({
  component: ServiceDetails,
});
import { useAuth } from "@/lib/auth";

function NotFound() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-32 text-center">
        <h1 className="text-4xl font-display">Service not found</h1>
        <Link
          to="/"
          hash="services"
          className="mt-6 inline-block text-primary underline"
        >
          Back to services
        </Link>
      </div>
      <Footer />
    </div>
  );
}

function ServiceDetails() {
  const { slug } = Route.useParams();
  const serviceId = Number(slug);
  const { user } = useAuth();

  const appointmentPath = user?.role === "admin" ? "/admin-booking" : "/book";


  const {
    data: service,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["service", serviceId],
    queryFn: () => getServiceById(serviceId),
    enabled: Number.isInteger(serviceId) && serviceId > 0,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="py-32 text-center">
          Loading service details...
        </div>
        <Footer />
      </div>
    );
  }

  if (isError || !service) {
    return <NotFound />;
  }

  const category =
    service.category === "SPECIALIZED" ? "Specialized" : "General";

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 md:px-8 py-10">
        <Link
          to="/"
          hash="services"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to services
        </Link>

        <div className="mt-6 grid lg:grid-cols-12 gap-10">

          <div className="lg:col-span-7">
            <div className="rounded-3xl overflow-hidden shadow-soft bg-secondary">
              {service.image_url ? (
                <img
                  src={service.image_url}
                  alt={service.name}
                  className="w-full h-80 md:h-[26.25rem] object-cover"
                />
              ) : (
                <div className="w-full h-80 md:h-[26.25rem] grid place-items-center text-muted-foreground">
                  No image available
                </div>
              )}
            </div>

            <div className="mt-8">
              <Badge
                className={
                  service.category === "SPECIALIZED"
                    ? "bg-primary text-primary-foreground"
                    : "bg-mint text-mint-foreground"
                }
              >
                {category}
              </Badge>

              <h1 className="mt-4 text-4xl md:text-5xl font-display">
                {service.name}
              </h1>

              <p className="mt-4 text-muted-foreground leading-relaxed">
                {service.full_description}
              </p>

              <div className="mt-8 grid sm:grid-cols-2 gap-4">
                <Meta
                  icon={Clock}
                  label="Duration"
                  value={
                    service.duration_minutes
                      ? `${service.duration_minutes} min`
                      : "Not specified"
                  }
                />

                <Meta
                  icon={IndianRupee}
                  label="Price"
                  value={
                    service.price != null
                      ? `₹${service.price}`
                      : "Not specified"
                  }
                />
              </div>

              {service.benefits && service.benefits.length > 0 && (
                <div className="mt-10">
                  <h2 className="text-xl font-semibold">Benefits</h2>

                  <ul className="mt-4 grid sm:grid-cols-2 gap-3">
                    {service.benefits.map((benefit, index) => (
                      <li
                        key={`${index}-${benefit}`}
                        className="flex items-start gap-2 text-sm"
                      >
                        <CheckCircle2 className="size-5 text-primary mt-0.5 shrink-0" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 rounded-3xl border border-border bg-card shadow-soft p-6">

              <div className="inline-flex items-center gap-2 rounded-full bg-brand-green/10 px-3 py-1.5 text-xs font-medium text-brand-green">
                <Sparkles className="size-3.5" />
                Showcase only
              </div>

              <h2 className="mt-4 text-2xl font-display">
                Ready to start your recovery?
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Appointments are booked through a single flow — pick your
                date, choose an available slot and tell us about your pain
                or condition. Our team assigns the right therapist for you.
              </p>

              <Button
                asChild
                size="lg"
                className="mt-6 w-full h-14 rounded-2xl text-base font-semibold bg-brand-amber text-foreground hover:bg-brand-amber shadow-glow"
              >
                 <Link to={appointmentPath}>
                  <CalendarCheck className="size-5" />
                  Book an Appointment
                </Link>
              </Button>

              <p className="mt-3 text-xs text-muted-foreground text-center">
                Requests stay{" "}
                <span className="font-medium text-foreground">
                  Pending
                </span>{" "}
                until the clinic approves them.
              </p>

            </div>
          </aside>

        </div>
      </main>

      <Footer />
    </div>
  );
}

function Meta({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </div>

      <div className="mt-1 text-lg font-semibold">
        {value}
      </div>
    </div>
  );
}
