import { Link } from "@tanstack/react-router";
import { clinic } from "@/lib/mock-data";
import { Instagram, Facebook, Youtube, Sparkles, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-5" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">IndoCanadian Physiotherapy</div>
              <div className="text-[0.625rem] uppercase tracking-widest text-muted-foreground">
                Kurnool, India
              </div>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            {clinic.intro}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a href={clinic.social.instagram} className="grid size-9 place-items-center rounded-full bg-background border border-border hover:text-primary transition">
              <Instagram className="size-4" />
            </a>
            <a href={clinic.social.facebook} className="grid size-9 place-items-center rounded-full bg-background border border-border hover:text-primary transition">
              <Facebook className="size-4" />
            </a>
            <a href={clinic.social.youtube} className="grid size-9 place-items-center rounded-full bg-background border border-border hover:text-primary transition">
              <Youtube className="size-4" />
            </a>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Explore
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/" hash="services" className="hover:text-primary">Services</Link></li>
            <li><Link to="/" hash="doctors" className="hover:text-primary">Doctors</Link></li>
            <li><Link to="/" hash="about" className="hover:text-primary">About us</Link></li>
            <li><Link to="/login" className="hover:text-primary">Patient Login</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Reach us
          </div>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-3"><MapPin className="size-4 mt-0.5 text-primary shrink-0" /> {clinic.address}</li>
            <li className="flex items-center gap-3"><Phone className="size-4 text-primary" /> <a href={`tel:${clinic.phone}`}>{clinic.phone}</a></li>
            <li className="flex items-center gap-3"><Mail className="size-4 text-primary" /> <a href={`mailto:${clinic.email}`}>{clinic.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} IndoCanadian Physiotherapy. All rights reserved.</div>
          <div>Made with care in Kurnool.</div>
        </div>
      </div>
    </footer>
  );
}
