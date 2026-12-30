import { testimonials } from "@/lib/mock-data";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Quote } from "lucide-react";

export function Testimonials() {
  return (
    <section className="py-16 md:py-24 bg-brand-blue text-white relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brand-amber/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-[0.125rem] w-10 bg-brand-amber" />
              <div className="text-xs uppercase tracking-widest text-brand-amber font-semibold">
                Real recoveries
              </div>
            </div>
            <h2 className="text-4xl md:text-5xl font-display">
              Before &amp; after, in{" "}
              <span className="italic text-brand-amber">their words.</span>
            </h2>
          </div>
          <Quote className="size-14 text-white/20 shrink-0" />
        </div>

        <Carousel opts={{ align: "start", loop: true }}>
          <CarouselContent>
            {testimonials.map((t) => (
              <CarouselItem key={t.id} className="md:basis-1/2">
                <div className="rounded-3xl bg-white text-foreground overflow-hidden shadow-glow h-full flex flex-col">
                  <div className="grid grid-cols-2 gap-0.5 bg-border">
                    <figure className="relative bg-background">
                      <img src={t.before} alt="Before treatment" loading="lazy" className="w-full h-56 object-cover" />
                      <figcaption className="absolute top-3 left-3 text-[0.625rem] uppercase tracking-widest bg-background/90 backdrop-blur px-2 py-1 rounded-full">
                        Before
                      </figcaption>
                    </figure>
                    <figure className="relative bg-background">
                      <img src={t.after} alt="After treatment" loading="lazy" className="w-full h-56 object-cover" />
                      <figcaption className="absolute top-3 right-3 text-[0.625rem] uppercase tracking-widest bg-brand-green text-white px-2 py-1 rounded-full">
                        After
                      </figcaption>
                    </figure>
                  </div>
                  <div className="p-7 flex flex-col gap-4">
                    <p className="text-lg leading-relaxed italic font-display">
                      "{t.feedback}"
                    </p>
                    <div className="mt-2 text-sm border-t border-border pt-4">
                      <div className="font-semibold">{t.patient}</div>
                      <div className="text-muted-foreground">{t.condition}</div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-8 flex justify-end gap-2">
            <CarouselPrevious className="static translate-x-0 translate-y-0 bg-white/10 border-white/30 text-white hover:bg-white hover:text-brand-blue" />
            <CarouselNext className="static translate-x-0 translate-y-0 bg-white/10 border-white/30 text-white hover:bg-white hover:text-brand-blue" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}

