import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { useAuth } from "@/lib/auth";
import { generateSlots, painConditions } from "@/lib/mock-data";
import { addBooking, readBookings } from "@/lib/bookings-store";
import { toast } from "sonner";
import { CalendarCheck, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, UserRound } from "lucide-react";

export const Route = createFileRoute("/book")({
  component: BookPage,
  head: () => ({
    meta: [
      { title: "Book an Appointment — IndoCanadian Physiotherapy" },
      { name: "description", content: "Book a physiotherapy appointment in Kurnool: pick a date, choose a slot and tell us about your pain or condition." },
      { property: "og:title", content: "Book an Appointment — IndoCanadian Physiotherapy" },
      { property: "og:description", content: "Choose your date, time slot and condition. Your request is confirmed after clinic approval." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function BookPage() {
  const { user, loading, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ phone: "", age: 30, gender: "Female" as "Male" | "Female" | "Other" });
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [slot, setSlot] = useState<string | null>(null);
  const [condition, setCondition] = useState("");
  const [otherCondition, setOtherCondition] = useState("");
  const [referral, setReferral] = useState("");
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState(false);

  const profileComplete = !!(user?.phone && user?.age && user?.gender);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login", search: { redirect: "/book" } });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      setProfile({ phone: user.phone ?? "", age: user.age ?? 30, gender: user.gender ?? "Female" });
      setStep(user.phone && user.age && user.gender ? 1 : 0);
    }
  }, [user]);

  const takenSlots = useMemo(() => {
    if (!date) return new Set<string>();
    const iso = toISO(date);
    return new Set(
      readBookings()
        .filter((b) => b.date === iso && (b.status === "Pending" || b.status === "Approved"))
        .map((b) => b.time),
    );
  }, [date, done]);

  if (!user) return null;

  const slots = generateSlots();

  const saveProfile = () => {
    if (!profile.phone.trim() || !profile.age) {
      toast.error("Please add your phone number and age");
      return;
    }
    updateProfile(profile);
    toast.success("Profile updated");
    setStep(1);
  };

  const submit = () => {
    if (!date || !slot) {
      toast.error("Choose a date and time slot");
      return;
    }
    if (!condition) {
      toast.error("Choose your pain or condition");
      return;
    }
    if (condition === "Others" && !otherCondition.trim()) {
      toast.error("Please describe your condition");
      return;
    }
    addBooking({
      customerId: user.id,
      customerName: user.name,
      date: toISO(date),
      time: slot,
      condition,
      otherCondition: condition === "Others" ? otherCondition.trim() : undefined,
      referral: referral.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    setDone(true);
    toast.success("Booking requested — pending clinic approval");
  };

  const steps = [
    { label: "Profile", icon: UserRound },
    { label: "Date & Slot", icon: CalendarCheck },
    { label: "Details", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        <div className="text-xs uppercase tracking-widest text-brand-green font-semibold">Appointments</div>
        <h1 className="mt-3 text-4xl md:text-5xl font-display">Book an appointment</h1>
        <p className="mt-2 text-muted-foreground">
          Requests stay <span className="font-medium text-foreground">Pending</span> until the clinic approves them.
        </p>

        {done ? (
          <div className="mt-10 rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-brand-green/15 text-brand-green">
              <CheckCircle2 className="size-7" />
            </div>
            <h2 className="mt-4 text-2xl font-semibold">Request submitted</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {date?.toDateString()} at {slot} · {condition === "Others" ? otherCondition : condition}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Status: <span className="font-medium text-foreground">Pending admin approval</span>
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <Button asChild variant="outline" className="rounded-full"><Link to="/dashboard">Go to dashboard</Link></Button>
              <Button
                className="rounded-full"
                onClick={() => { setDone(false); setSlot(null); setCondition(""); setOtherCondition(""); setReferral(""); setNotes(""); setStep(1); }}
              >
                Book another
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 flex items-center gap-3">
              {steps.map((s, i) => (
                <div key={s.label} className="flex items-center gap-3">
                  <div
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                      i === step ? "bg-brand-amber text-foreground font-semibold" : i < step ? "bg-brand-green/15 text-brand-green" : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <s.icon className="size-4" /> {s.label}
                  </div>
                  {i < steps.length - 1 && <div className="h-px w-4 bg-border" />}
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft">
              {step === 0 && (
                <div className="grid gap-5">
                  <div>
                    <h2 className="text-lg font-semibold">Complete your profile</h2>
                    <p className="text-sm text-muted-foreground">We need a few details before booking.</p>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} placeholder="+91 90000 12345" className="mt-2 rounded-xl" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Age</Label>
                      <Input type="number" value={profile.age} onChange={(e) => setProfile((p) => ({ ...p, age: Number(e.target.value) }))} className="mt-2 rounded-xl" />
                    </div>
                    <div>
                      <Label>Gender</Label>
                      <select
                        value={profile.gender}
                        onChange={(e) => setProfile((p) => ({ ...p, gender: e.target.value as typeof p.gender }))}
                        className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                      >
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Button onClick={saveProfile} className="rounded-full">Save & continue <ChevronRight className="size-4" /></Button>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="text-lg font-semibold">Choose date & time slot</h2>
                  <div className="mt-4 grid md:grid-cols-2 gap-6">
                    <div className="rounded-2xl border border-border overflow-hidden">
                      <Calendar mode="single" selected={date} onSelect={(d) => { setDate(d); setSlot(null); }} disabled={{ before: new Date() }} className="w-full" />
                    </div>
                    <div>
                      <div className="text-sm font-medium mb-3">Available slots</div>
                      <div className="grid grid-cols-3 gap-2">
                        {slots.map((s) => {
                          const taken = takenSlots.has(s);
                          return (
                            <button
                              key={s}
                              disabled={taken}
                              onClick={() => setSlot(s)}
                              className={`rounded-lg border px-2 py-2 text-xs transition ${
                                taken
                                  ? "border-border text-muted-foreground/50 line-through cursor-not-allowed"
                                  : slot === s
                                    ? "bg-brand-green text-white border-brand-green"
                                    : "border-border hover:border-brand-green"
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 flex gap-2">
                    {!profileComplete && (
                      <Button variant="outline" className="rounded-full" onClick={() => setStep(0)}><ChevronLeft className="size-4" /> Back</Button>
                    )}
                    <Button
                      className="rounded-full"
                      onClick={() => (date && slot ? setStep(2) : toast.error("Choose a date and time slot"))}
                    >
                      Continue <ChevronRight className="size-4" />
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5">
                  <div>
                    <h2 className="text-lg font-semibold">Tell us about your condition</h2>
                    <p className="text-sm text-muted-foreground">{date?.toDateString()} · {slot}</p>
                  </div>
                  <div>
                    <Label>Pain / condition</Label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    >
                      <option value="">Select a condition</option>
                      {painConditions.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  {condition === "Others" && (
                    <div>
                      <Label>Describe your condition</Label>
                      <Input value={otherCondition} onChange={(e) => setOtherCondition(e.target.value)} placeholder="e.g. Heel pain while walking" className="mt-2 rounded-xl" />
                    </div>
                  )}
                  <div>
                    <Label>Referral doctor name (optional)</Label>
                    <Input value={referral} onChange={(e) => setReferral(e.target.value)} placeholder="e.g. Dr. Sharma" className="mt-2 rounded-xl" />
                  </div>
                  <div>
                    <Label>Notes (optional)</Label>
                    <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything we should know before your session" className="mt-2 rounded-xl" rows={4} />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" className="rounded-full" onClick={() => setStep(1)}><ChevronLeft className="size-4" /> Back</Button>
                    <Button className="rounded-full" onClick={submit}>Submit request</Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
