import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CalendarCheck, FileText, Users, Star, ShieldCheck, HandHeart, Leaf } from "lucide-react";
import heroAsset1 from "@/assets/hero-therapy.png";
import heroAsset2 from "@/assets/p1.jpg";
import heroAsset3 from "@/assets/p2.jpg";
import { useAuth } from "@/lib/auth";

export function Hero() {
  const { user } = useAuth();
  const appointmentPath = user?.role === "admin" ? "/admin-booking" : "/book";

  // Carousel: same image 3 times
  const slides = [heroAsset1, heroAsset2, heroAsset3];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((i) => (i + 1) % slides.length), 3500);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section id="hero" className="relative overflow-hidden bg-hero-gradient">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-amber/25 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -left-16 h-72 w-72 rounded-full bg-brand-blue/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-brand-green/25 blur-3xl" />
      <div className="pointer-events-none absolute top-40 left-10 h-28 w-28 dot-pattern opacity-70" />
      <div className="pointer-events-none absolute bottom-40 right-10 h-28 w-28 dot-pattern opacity-70" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8 pt-8 md:pt-14 pb-24 md:pb-32 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-green/10 px-4 py-2 text-sm font-medium text-brand-green ring-1 ring-brand-green/20">
            <Leaf className="size-4" />
            Trusted care in Kurnool
          </div>

          <h1 className="mt-6 text-5xl md:text-7xl leading-[0.95] font-display">
            <span className="text-foreground">Move better.</span>{" "}
            <span className="text-brand-amber">Live</span>
            <br />
            <ColorWord word="pain-free." />
          </h1>

          {/* Highlighted full-width Book button directly under headline */}
          <div className="mt-8">
            <Button
              asChild
              size="lg"
              className="group relative w-full h-16 rounded-2xl px-7 text-base md:text-lg font-semibold bg-brand-amber text-foreground hover:bg-brand-amber shadow-glow ring-2 ring-brand-amber/60 hover:ring-brand-amber overflow-hidden animate-pulse-glow"
            >
              <Link to={appointmentPath}>
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:translate-x-full transition-transform duration-1000" />
                <CalendarCheck className="size-5 md:size-6" />
                <span className="relative">Book Your Assessment</span>
              </Link>
            </Button>
          </div>

          <p className="mt-6 max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
            Trusted by 6,000+ patients across Rayalaseema, our clinic combines
            Canadian rehabilitation protocols with warm, personalised Indian care.
          </p>

          <div className="mt-6">
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full px-7 h-14 text-base border-2 bg-background"
            >
              <Link to="/" hash="services">
                <FileText className="size-5" /> Explore Services
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 max-w-xl">
            <StatCard icon={Users} iconBg="bg-brand-amber" value="6,000+" label="Patients treated" bar="bg-brand-amber" />
            <StatCard icon={Star} iconBg="bg-brand-blue" value="4.9★" label="Patient rating" bar="bg-brand-blue" />
            <StatCard icon={ShieldCheck} iconBg="bg-brand-green" value="14+ yrs" label="Clinical experience" bar="bg-brand-green" />
          </div>
        </div>

        <div className="lg:col-span-6 relative">
          <div className="relative rounded-[2rem] overflow-hidden shadow-glow ring-1 ring-black/5 bg-white">
            <div className="relative w-full h-[27.5rem] md:h-[37.5rem]">
              {slides.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="Physiotherapist guiding a patient through resistance-band shoulder therapy"
                  width={1200}
                  height={900}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                    i === active ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
            <div className="absolute top-5 right-5 rounded-2xl bg-white/95 backdrop-blur px-5 py-4 shadow-soft">
              <div className="text-xs text-muted-foreground">Recovery streak</div>
              <div className="text-3xl font-display text-brand-green leading-none mt-1">92%</div>
              <div className="text-[0.6875rem] text-muted-foreground mt-1">
                Patients pain-free in 6 weeks
              </div>
            </div>
            {/* Carousel dots */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => setActive(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === active ? "w-8 bg-brand-amber" : "w-2 bg-white/80 ring-1 ring-black/10"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="relative mx-auto max-w-5xl px-4 md:px-8 -mt-10 pb-14">
        <div className="rounded-3xl bg-white shadow-soft ring-1 ring-border grid grid-cols-3 divide-x divide-border">
          <TrustItem icon={HandHeart} label="Compassionate Care" color="text-brand-amber" />
          <TrustItem icon={Leaf} label="Canadian Standards" color="text-brand-blue" />
          <TrustItem icon={Leaf} label="Indian Warmth" color="text-brand-green" />
        </div>
      </div>
    </section>
  );
}

function ColorWord({ word }: { word: string }) {
  const colors = ["text-brand-blue", "text-brand-blue", "text-brand-blue", "text-brand-blue", "text-foreground", "text-brand-green", "text-brand-green", "text-brand-green", "text-brand-green", "text-brand-amber"];
  return (
    <span>
      {word.split("").map((ch, i) => (
        <span key={i} className={colors[i % colors.length]}>
          {ch}
        </span>
      ))}
    </span>
  );
}

function StatCard({
  icon: Icon,
  iconBg,
  value,
  label,
  bar,
}: {
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  value: string;
  label: string;
  bar: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-border">
      <div className={`grid size-10 place-items-center rounded-full ${iconBg} text-white mx-auto`}>
        <Icon className="size-5" />
      </div>
      <div className="mt-3 text-center text-2xl font-display">{value}</div>
      <div className="text-center text-xs text-muted-foreground mt-0.5">{label}</div>
      <div className={`mx-auto mt-2 h-[0.1875rem] w-8 rounded-full ${bar}`} />
    </div>
  );
}

function TrustItem({
  icon: Icon,
  label,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  color: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 py-5 px-3">
      <Icon className={`size-6 ${color}`} />
      <div className="text-sm font-medium text-foreground/90 text-center">{label}</div>
    </div>
  );
}
