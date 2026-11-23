import { clinic } from "@/lib/mock-data";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import clinicImg from "@/assets/clinic.jpg";

export function About() {
  return (
    <section id="about" className="py-16 md:py-24 bg-section-tint">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden shadow-glow ring-1 ring-black/5">
            <img src={clinicImg} alt="Inside the clinic" loading="lazy" width={1400} height={1000} className="w-full h-full object-cover" />
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="text-xs uppercase tracking-widest text-primary font-semibold">
            About the clinic
          </div>
          <h2 className="mt-3 text-4xl md:text-5xl font-display">
            Kurnool's home for <span className="italic text-primary">gentle, evidence-led</span> physiotherapy.
          </h2>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            IndoCanadian Physiotherapy Clinic was founded to bring international standards of rehabilitation to Kurnool — combining Canadian clinical protocols with the warmth and hospitality Indian patients expect. Our clinic is designed to feel calm and welcoming, from the moment you step in.
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <InfoTile icon={MapPin} title="Visit us" text={clinic.address} />
            <InfoTile icon={Phone} title="Call us" text={clinic.phone} href={`tel:${clinic.phone}`} />
            <InfoTile icon={Mail} title="Email us" text={clinic.email} href={`mailto:${clinic.email}`} />
            <InfoTile
              icon={Clock}
              title="Working hours"
              text={clinic.hours.map((h) => `${h.day} • ${h.time}`).join("\n")}
            />
          </div>
        </div>

        <div className="lg:col-span-12 mt-6">
          <div className="rounded-3xl overflow-hidden border border-border shadow-soft">
            <iframe
              title="Clinic location"
              src={clinic.mapEmbed}
              className="w-full h-80 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoTile({
  icon: Icon,
  title,
  text,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  href?: string;
}) {
  const Wrapper: React.ElementType = href ? "a" : "div";
  return (
    <Wrapper
      href={href}
      className="flex items-start gap-3 rounded-2xl bg-card border border-border p-4 shadow-soft hover:shadow-glow transition"
    >
      <div className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary shrink-0">
        <Icon className="size-5" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-widest text-muted-foreground">{title}</div>
        <div className="mt-1 text-sm whitespace-pre-line">{text}</div>
      </div>
    </Wrapper>
  );
}
