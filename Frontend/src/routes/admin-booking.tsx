import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  Clock3,
  Search,
  UserRoundPlus,
} from "lucide-react";

import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { getAdminApiBaseUrl } from "@/lib/admin-booking-api";
import { demoAvailability, demoPainConditions, demoPatients, type DemoPatient } from "@/lib/admin-booking.mock";

type PatientMode = "existing" | "new" | null;
type Gender = "" | "Male" | "Female";
type WalkInPatient = {
  name: string;
  age: string;
  gender: Gender;
  phone: string;
  email: string;
  address: string;
};

const steps = [
  { label: "Patient", icon: CircleUserRound },
  { label: "Date & time", icon: CalendarCheck },
  { label: "Details", icon: ClipboardList },
  { label: "Review", icon: CheckCircle2 },
];

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fromDateKey(value: string): Date | undefined {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  return new Date(year, month - 1, day);
}

const initialDateKey = demoAvailability[0]?.date;

export const Route = createFileRoute("/admin-booking")({
  component: AdminBookingPage,
  head: () => ({
    meta: [
      { title: "Admin Appointment Booking — IndoCanadian Physiotherapy" },
      { name: "description", content: "Schedule clinic appointments for registered patients and walk-in visitors." },
      { property: "og:title", content: "Admin Appointment Booking — IndoCanadian Physiotherapy" },
      { property: "og:description", content: "Schedule an appointment on behalf of a patient." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function AdminBookingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [patientMode, setPatientMode] = useState<PatientMode>(null);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<DemoPatient | null>(null);
  const [walkIn, setWalkIn] = useState<WalkInPatient>({
    name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
  });
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(() =>
    initialDateKey ? fromDateKey(initialDateKey) : undefined,
  );
  const [selectedSlot, setSelectedSlot] = useState("");
  const [condition, setCondition] = useState("");
  const [otherCondition, setOtherCondition] = useState("");
  const [referral, setReferral] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/login", search: { redirect: "/admin-booking" } });
      return;
    }
    if (user.role !== "admin") {
      toast.error("Admin access required.");
      navigate({ to: "/dashboard" });
    }
  }, [loading, navigate, user]);

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return demoPatients;
    return demoPatients.filter((patient) =>
      [patient.name, patient.phone, patient.email].some((value) => value.toLowerCase().includes(query)),
    );
  }, [search]);

  const availableDateKeys = useMemo(() => new Set(demoAvailability.map(({ date }) => date)), []);
  const selectedDateKey = selectedDate ? toDateKey(selectedDate) : "";
  const availableSlots = demoAvailability.find((entry) => entry.date === selectedDateKey)?.availableSlots ?? [];
  const apiBaseConfigured = Boolean(getAdminApiBaseUrl());

  const patientName = patientMode === "existing" ? selectedPatient?.name ?? "" : walkIn.name.trim();
  const patientId = patientMode === "existing" ? selectedPatient?.icpcId : undefined;

  if (loading || !user || user.role !== "admin") return null;

  const continueFromPatient = () => {
    if (!patientMode) {
      toast.error("Choose an existing or new patient first.");
      return;
    }
    if (patientMode === "existing" && !selectedPatient) {
      toast.error("Select a registered patient to continue.");
      return;
    }
    if (patientMode === "new") {
      if (!walkIn.name.trim() || !walkIn.age || !walkIn.gender || !walkIn.phone.trim()) {
        toast.error("Enter the required walk-in patient details.");
        return;
      }
      const age = Number(walkIn.age);
      if (!Number.isInteger(age) || age < 1 || age > 120) {
        toast.error("Enter an age from 1 to 120.");
        return;
      }
    }
    setStep(1);
  };

  const continueFromSchedule = () => {
    if (!selectedDate || !selectedSlot || !availableSlots.includes(selectedSlot)) {
      toast.error("Choose an available appointment date and time.");
      return;
    }
    setStep(2);
  };

  const continueToReview = () => {
    if (!condition) {
      toast.error("Choose a pain or condition.");
      return;
    }
    if (condition === "Others" && !otherCondition.trim()) {
      toast.error("Describe the condition to continue.");
      return;
    }
    setStep(3);
  };

  const confirmAppointment = async () => {
    if (!patientName || !selectedDate || !selectedSlot || !condition) return;
    setSubmitting(true);
    // This short delay previews the pending state; no request is sent until the backend contract is verified.
    await new Promise((resolve) => setTimeout(resolve, 450));
    setSubmitting(false);
    setCompleted(true);
  };

  const changeWalkIn = <K extends keyof WalkInPatient>(key: K, value: WalkInPatient[K]) => {
    setWalkIn((current) => ({ ...current, [key]: value }));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="min-h-screen bg-secondary/30">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" className="-ml-3 rounded-full text-muted-foreground">
            <Link to="/admin"><ArrowLeft /> Back to admin dashboard</Link>
          </Button>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-brand-amber" />
            {apiBaseConfigured ? "API base set · endpoints await OpenAPI" : "Demo data · API not connected"}
          </div>
        </div>

        <header className="max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-brand-green">Admin appointments</div>
          <h1 className="mt-2 text-3xl font-display md:text-5xl">Book an Appointment</h1>
          <p className="mt-3 text-muted-foreground">Select a patient to schedule an appointment on their behalf.</p>
        </header>

        <div className="mt-7 flex flex-wrap items-center gap-2" aria-label="Booking progress">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-2">
                <div
                  aria-current={index === step ? "step" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm ${
                    index === step
                      ? "bg-brand-amber font-semibold text-foreground"
                      : index < step
                        ? "bg-brand-green/15 text-brand-green"
                        : "bg-card text-muted-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </div>
                {index < steps.length - 1 && <span className="h-px w-3 bg-border" />}
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-brand-amber/40 bg-brand-amber/10 px-4 py-3 text-sm text-foreground">
          Preview only: patient, condition, and availability examples are demo data. No clinic record is saved until the verified API is connected.
        </div>

        {completed ? (
          <section className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft md:p-9" aria-live="polite">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-brand-green/15 text-brand-green">
              <CheckCircle2 className="size-7" />
            </div>
            <div className="mt-4 text-center">
              <div className="text-xs font-semibold uppercase tracking-widest text-brand-green">BOOKED · DEMO PREVIEW</div>
              <h2 className="mt-2 text-2xl font-display">Appointment preview complete</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                No API request was sent and this appointment has not been saved to clinic records.
              </p>
            </div>
            <div className="mx-auto mt-6 max-w-xl divide-y divide-border rounded-2xl border border-border px-4">
              <SummaryLine label="Patient" value={patientName} />
              <SummaryLine label="Date" value={selectedDate?.toLocaleDateString("en-IN", { dateStyle: "long" }) ?? "—"} />
              <SummaryLine label="Time" value={selectedSlot} />
              <SummaryLine label="Condition" value={condition === "Others" ? otherCondition : condition} />
            </div>
            <div className="mt-6 flex justify-center">
              <Button asChild className="rounded-full"><Link to="/admin">Return to dashboard</Link></Button>
            </div>
          </section>
        ) : (
          <section className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-soft md:p-8">
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">Who is this appointment for?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Choose a registered patient or add a walk-in patient.</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <Button
                    type="button"
                    variant="outline"
                    aria-pressed={patientMode === "existing"}
                    onClick={() => setPatientMode("existing")}
                    className={`h-auto min-h-28 justify-start whitespace-normal rounded-2xl p-5 text-left ${patientMode === "existing" ? "border-brand-green bg-brand-green/5 ring-1 ring-brand-green" : ""}`}
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-green/15 text-brand-green"><Search className="size-5" /></span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground">Existing Patient</span>
                      <span className="mt-1 block text-sm font-normal text-muted-foreground">Search for a registered patient and book for them.</span>
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    aria-pressed={patientMode === "new"}
                    onClick={() => setPatientMode("new")}
                    className={`h-auto min-h-28 justify-start whitespace-normal rounded-2xl p-5 text-left ${patientMode === "new" ? "border-brand-green bg-brand-green/5 ring-1 ring-brand-green" : ""}`}
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-amber/20 text-foreground"><UserRoundPlus className="size-5" /></span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground">New Patient</span>
                      <span className="mt-1 block text-sm font-normal text-muted-foreground">Register a walk-in patient and schedule their visit.</span>
                    </span>
                  </Button>
                </div>

                {patientMode === "existing" && (
                  <div className="space-y-4 border-t border-border pt-5">
                    <div className="relative max-w-lg">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        aria-label="Search patients by name, phone, or email"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search name, phone, or email"
                        className="h-11 rounded-xl pl-9"
                      />
                    </div>
                    <div className="space-y-2">
                      {filteredPatients.map((patient) => {
                        const selected = patient.icpcId === selectedPatient?.icpcId;
                        return (
                          <Button
                            key={patient.icpcId}
                            type="button"
                            variant="outline"
                            aria-pressed={selected}
                            onClick={() => setSelectedPatient(patient)}
                            className={`h-auto w-full justify-start whitespace-normal rounded-xl p-4 text-left ${selected ? "border-brand-green bg-brand-green/5 ring-1 ring-brand-green" : ""}`}
                          >
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="font-semibold text-foreground">{patient.name}</span>
                                <span className="text-xs text-muted-foreground">{patient.icpcId}</span>
                              </span>
                              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                                {patient.phone} · {patient.email} · {patient.age} yrs · {patient.gender}
                              </span>
                            </span>
                            {selected && <Check className="size-5 shrink-0 text-brand-green" />}
                          </Button>
                        );
                      })}
                      {filteredPatients.length === 0 && (
                        <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                          No demo patients match that search.
                        </div>
                      )}
                    </div>
                    {selectedPatient && (
                      <div className="rounded-xl border border-brand-green/30 bg-brand-green/5 p-4">
                        <div className="text-xs font-semibold uppercase tracking-widest text-brand-green">Selected patient</div>
                        <div className="mt-2 font-semibold">{selectedPatient.name} <span className="font-normal text-muted-foreground">· {selectedPatient.icpcId}</span></div>
                        <div className="mt-1 text-sm text-muted-foreground">{selectedPatient.phone} · {selectedPatient.email} · {selectedPatient.age} yrs · {selectedPatient.gender}</div>
                      </div>
                    )}
                  </div>
                )}

                {patientMode === "new" && (
                  <div className="space-y-4 border-t border-border pt-5">
                    <div>
                      <h3 className="font-semibold">Walk-in patient details</h3>
                      <p className="mt-1 text-sm text-muted-foreground">No patient login or password is needed.</p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Full name" required>
                        <Input autoComplete="name" value={walkIn.name} onChange={(event) => changeWalkIn("name", event.target.value)} placeholder="Patient full name" />
                      </Field>
                      <Field label="Phone number" required>
                        <Input autoComplete="tel" type="tel" value={walkIn.phone} onChange={(event) => changeWalkIn("phone", event.target.value)} placeholder="+91 90000 00000" />
                      </Field>
                      <Field label="Age" required>
                        <Input type="number" min={1} max={120} step={1} value={walkIn.age} onChange={(event) => changeWalkIn("age", event.target.value)} placeholder="Age" />
                      </Field>
                      <Field label="Gender" required>
                        <Select value={walkIn.gender || undefined} onValueChange={(value) => changeWalkIn("gender", value as Exclude<Gender, "">)}>
                          <SelectTrigger aria-label="Gender" className="mt-2 h-11 rounded-xl"><SelectValue placeholder="Choose gender" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Email (optional)">
                        <Input autoComplete="email" type="email" value={walkIn.email} onChange={(event) => changeWalkIn("email", event.target.value)} placeholder="name@example.com" />
                      </Field>
                      <Field label="Address (optional)">
                        <Input autoComplete="street-address" value={walkIn.address} onChange={(event) => changeWalkIn("address", event.target.value)} placeholder="Street, city" />
                      </Field>
                    </div>
                  </div>
                )}

                <div className="flex justify-end border-t border-border pt-5">
                  <Button type="button" className="rounded-full" onClick={continueFromPatient}>
                    Continue <ChevronRight />
                  </Button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <div>
                  <h2 className="text-xl font-semibold">Choose date and time</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Only dates and times with demo availability are selectable.</p>
                </div>
                <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.8fr)]">
                  <div className="overflow-hidden rounded-2xl border border-border">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        setSelectedDate(date);
                        setSelectedSlot("");
                      }}
                      disabled={(date) => {
                        const localDate = new Date(date);
                        localDate.setHours(0, 0, 0, 0);
                        return localDate < today || !availableDateKeys.has(toDateKey(date));
                      }}
                      className="mx-auto w-full"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold"><Clock3 className="size-4 text-brand-green" /> Available times</div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {selectedDate?.toLocaleDateString("en-IN", { dateStyle: "full" }) ?? "Select an available date"}
                    </p>
                    {availableSlots.length > 0 ? (
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                        {availableSlots.map((slot) => (
                          <Button
                            key={slot}
                            type="button"
                            variant={selectedSlot === slot ? "default" : "outline"}
                            aria-pressed={selectedSlot === slot}
                            onClick={() => setSelectedSlot(slot)}
                            className={`h-11 rounded-xl ${selectedSlot === slot ? "bg-brand-green text-white hover:bg-brand-green" : ""}`}
                          >
                            {slot}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-4 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">Choose a date with available times.</p>
                    )}
                  </div>
                </div>
                <StepActions onBack={() => setStep(0)} onContinue={continueFromSchedule} continueLabel="Continue" />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-semibold">Appointment details</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{selectedDate?.toLocaleDateString("en-IN", { dateStyle: "long" })} · {selectedSlot}</p>
                </div>
                <Field label="Pain / condition" required>
                  <Select value={condition || undefined} onValueChange={setCondition}>
                    <SelectTrigger aria-label="Pain or condition" className="mt-2 h-11 rounded-xl"><SelectValue placeholder="Choose a condition" /></SelectTrigger>
                    <SelectContent>
                      {demoPainConditions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                {condition === "Others" && (
                  <Field label="Describe the condition" required>
                    <Textarea value={otherCondition} onChange={(event) => setOtherCondition(event.target.value)} placeholder="Describe the patient's condition" rows={3} className="mt-2 rounded-xl" />
                  </Field>
                )}
                <Field label="Referral doctor name (optional)">
                  <Input value={referral} onChange={(event) => setReferral(event.target.value)} placeholder="Doctor name" />
                </Field>
                <Field label="Notes (optional)">
                  <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Additional appointment notes" rows={4} className="mt-2 rounded-xl" />
                </Field>
                <StepActions onBack={() => setStep(1)} onContinue={continueToReview} continueLabel="Review appointment" />
              </div>
            )}

            {step === 3 && (
              <div>
                <div>
                  <h2 className="text-xl font-semibold">Review appointment</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Confirm the patient and appointment details before proceeding.</p>
                </div>
                <div className="mt-5 divide-y divide-border rounded-2xl border border-border px-4">
                  <SummaryLine label="Patient" value={patientName} />
                  <SummaryLine label="ICPC ID" value={patientId ?? "Not assigned in demo"} />
                  <SummaryLine label="Patient type" value={patientMode === "existing" ? "Registered patient" : "Walk-in patient"} />
                  <SummaryLine label="Date" value={selectedDate?.toLocaleDateString("en-IN", { dateStyle: "long" }) ?? "—"} />
                  <SummaryLine label="Time" value={selectedSlot} />
                  <SummaryLine label="Pain / condition" value={condition === "Others" ? otherCondition : condition} />
                  {referral.trim() && <SummaryLine label="Referral doctor" value={referral.trim()} />}
                  {notes.trim() && <SummaryLine label="Notes" value={notes.trim()} />}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <Button type="button" variant="outline" className="rounded-full" onClick={() => setStep(2)}>
                    <ChevronLeft /> Back
                  </Button>
                  <Button type="button" disabled={submitting} onClick={confirmAppointment} className="rounded-full bg-brand-amber text-foreground hover:bg-brand-amber">
                    {submitting ? "Preparing preview…" : "Confirm Appointment"}
                    {!submitting && <CheckCircle2 />}
                  </Button>
                </div>
              </div>
            )}
          </section>
        )}

        <p className="mt-5 text-center text-xs text-muted-foreground">
          {apiBaseConfigured
            ? "The configured base URL is reserved for the verified API integration; no endpoint is called in this preview."
            : "Set VITE_API_BASE_URL after deployment. Endpoint calls will be added from the supplied OpenAPI specification."}
        </p>
      </main>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-sm font-medium">{label}{required && <span className="ml-1 text-destructive">*</span>}</Label>
      {children}
    </div>
  );
}

function StepActions({ onBack, onContinue, continueLabel }: { onBack: () => void; onContinue: () => void; continueLabel: string }) {
  return (
    <div className="mt-6 flex justify-between gap-3 border-t border-border pt-5">
      <Button type="button" variant="outline" onClick={onBack} className="rounded-full"><ChevronLeft /> Back</Button>
      <Button type="button" onClick={onContinue} className="rounded-full">{continueLabel}<ChevronRight /></Button>
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="shrink-0 text-sm text-muted-foreground">{label}</div>
      <div className="break-words text-sm font-medium sm:text-right">{value}</div>
    </div>
  );
}