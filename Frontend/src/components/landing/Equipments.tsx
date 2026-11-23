import { useState } from "react";
import { equipments, clinic, type Equipment } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle2, Eye, Phone, ShoppingBag } from "lucide-react";

export function Equipments() {
  const [selected, setSelected] = useState<Equipment | null>(null);

  return (
    <section id="equipments" className="py-16 md:py-24 bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-widest text-brand-green font-semibold">
              Clinic marketplace
            </div>
            <h2 className="mt-3 text-4xl md:text-5xl font-display">
              Equipments for <span className="italic text-brand-amber">home recovery.</span>
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Therapist-approved supports, braces and training aids available directly at the clinic.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {equipments.map((e) => (
            <article
              key={e.id}
              className="group flex flex-col rounded-3xl border border-border bg-card overflow-hidden shadow-soft transition hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={e.image}
                  alt={e.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition group-hover:scale-105"
                />
                <Badge className="absolute top-3 right-3 rounded-full bg-brand-green text-white border-0">
                  {e.category}
                </Badge>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-lg font-semibold leading-snug">{e.name}</div>
                <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2 flex-1">{e.description}</p>
                <Button
                  onClick={() => setSelected(e)}
                  variant="outline"
                  className="mt-4 rounded-full w-full border-2"
                >
                  <Eye className="size-4" /> View
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-display">{selected.name}</DialogTitle>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>
              <img
                src={selected.image}
                alt={selected.name}
                className="w-full h-44 object-cover rounded-2xl"
              />
              <div>
                <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
                  Benefits
                </div>
                <ul className="mt-3 grid gap-2">
                  {selected.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="size-4 text-brand-green mt-0.5 shrink-0" /> {b}
                    </li>
                  ))}
                </ul>
              </div>
              <DialogFooter className="sm:flex-col sm:items-stretch gap-2">
                <div className="rounded-2xl bg-brand-amber/15 px-4 py-3 text-center text-sm font-medium">
                  <ShoppingBag className="inline size-4 mr-1.5" />
                  Contact the clinic for purchase
                </div>
                <Button asChild className="rounded-full w-full">
                  <a href={`tel:${clinic.phone.replace(/\s/g, "")}`}>
                    <Phone className="size-4" /> Call {clinic.phone}
                  </a>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
