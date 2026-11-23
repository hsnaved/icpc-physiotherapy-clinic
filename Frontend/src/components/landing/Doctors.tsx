import { doctors } from "@/lib/mock-data";
import { GraduationCap, Stethoscope, Timer } from "lucide-react";

export function Doctors() {
  return (
    <section id="doctors" className="py-16 md:py-24 bg-section-tint">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-widest text-primary font-semibold">
            Meet the team
          </div>
          <h2 className="mt-3 text-4xl md:text-5xl font-display">
            Doctors who <span className="italic text-primary">listen.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Every therapist here is MPT-qualified and personally invested in your recovery journey.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.filter((d) => d.active).map((d) => (
            <div
              key={d.id}
              className="group rounded-3xl overflow-hidden bg-card border border-border shadow-soft hover:shadow-glow transition hover:-translate-y-1"
            >
              <div className="aspect-[4/5] overflow-hidden bg-muted">
                <img
                  src={d.image}
                  alt={d.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="text-lg font-semibold">{d.name}</div>
                <div className="mt-1 text-sm text-primary">{d.specialization}</div>
                <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2"><GraduationCap className="size-3.5" /> {d.qualification}</div>
                  <div className="flex items-center gap-2"><Timer className="size-3.5" /> {d.experience}</div>
                  <div className="flex items-center gap-2"><Stethoscope className="size-3.5" /> One-on-one sessions</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
