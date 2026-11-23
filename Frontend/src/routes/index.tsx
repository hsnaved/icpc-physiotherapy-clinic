import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/landing/Hero";
import { Specialties } from "@/components/landing/Specialties";
import { Services } from "@/components/landing/Services";
import { Equipments } from "@/components/landing/Equipments";
import { Doctors } from "@/components/landing/Doctors";
import { Testimonials } from "@/components/landing/Testimonials";
import { About } from "@/components/landing/About";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Specialties />
        <Services />
        <Equipments />
        <Doctors />
        <Testimonials />
        <About />
      </main>
      <Footer />
    </div>
  );
}
