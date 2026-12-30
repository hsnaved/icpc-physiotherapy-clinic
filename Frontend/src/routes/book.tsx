
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";

import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/api";
import { toast } from "sonner";

import {
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  UserRound,
} from "lucide-react";

// --------------------------------------------------
// Types matching the FastAPI response schemas
// --------------------------------------------------

type Gender = "Male" | "Female";

type PainCondition = {
  id: number;
  name: string;
  is_active: boolean;
  display_order: number;
};

type AvailableSlot = {
  id: number;
  availability_rule_id: number;
  start_at: string;
  end_at: string;
  status: string;
  is_active: boolean;
};

type PatientProfile = {
  patient_icpc_id: number;
  full_name: string;
  email: string | null;
  phone: string;
  age: number;
  gender: string;
};

type BookingResponse = {
  id: number;
  status: string;
  appointment_start: string;
  appointment_end: string;
};

// --------------------------------------------------
// Route configuration
// --------------------------------------------------

export const Route = createFileRoute("/book")({
  component: BookPage,
  head: () => ({
    meta: [
      { title: "Book an Appointment — IndoCanadian Physiotherapy" },
      {
        name: "description",
        content:
          "Book a physiotherapy appointment in Kurnool: pick a date, choose a slot and tell us about your pain or condition.",
      },
      {
        property: "og:title",
        content: "Book an Appointment — IndoCanadian Physiotherapy",
      },
      {
        property: "og:description",
        content:
          "Choose your date, time slot and condition. Your request is confirmed after clinic approval.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const toISO = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(date.getDate()).padStart(2, "0")}`;

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

// --------------------------------------------------
// Main component
// --------------------------------------------------

function BookPage() {
  const { user, loading, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Booking steps
  const [step, setStep] = useState(0);

  // Profile
  const [profile, setProfile] = useState({
    phone: "",
    age: 30,
    gender: "Female" as Gender,
  });

  const [profileSaving, setProfileSaving] = useState(false);

  // Date and slot
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [slot, setSlot] = useState<AvailableSlot | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Pain conditions
  const [conditions, setConditions] = useState<PainCondition[]>([]);
  const [conditionsLoading, setConditionsLoading] = useState(false);
  const [conditionId, setConditionId] = useState("");
  const [otherCondition, setOtherCondition] = useState("");

  // Additional information
  const [referral, setReferral] = useState("");
  const [notes, setNotes] = useState("");

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [bookingResult, setBookingResult] =
    useState<BookingResponse | null>(null);

  const selectedCondition = conditions.find(
    (condition) => String(condition.id) === conditionId,
  );

  const profileComplete = Boolean(
    user?.phone && user?.age && user?.gender,
  );

  // ------------------------------------------------
  // Authentication and role check
  // ------------------------------------------------

  useEffect(() => {
    if (loading) return;

    if (!user) {
      navigate({
        to: "/login",
        search: { redirect: "/book" },
      });
      return;
    }

    if (user.role === "admin") {
      navigate({ to: "/admin-booking", replace: true });
    }
  }, [user, loading, navigate]);

  // ------------------------------------------------
  // Load existing customer profile
  // ------------------------------------------------

  useEffect(() => {
    if (!user || user.role !== "customer") return;

    setProfile({
      phone: user.phone ?? "",
      age: user.age ?? 30,
      gender:
        user.gender === "Male" || user.gender === "Female"
          ? user.gender
          : "Female",
    });

    setStep(
      user.phone && user.age && user.gender ? 1 : 0,
    );
  }, [user]);

  // ------------------------------------------------
  // Fetch active pain conditions
  // ------------------------------------------------

  useEffect(() => {
    if (!user || user.role !== "customer") return;

    const fetchConditions = async () => {
      setConditionsLoading(true);

      try {
        const result = await apiRequest<PainCondition[]>(
          "/pain-conditions/",
        );

        setConditions(result.filter((item) => item.is_active));
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setConditionsLoading(false);
      }
    };

    void fetchConditions();
  }, [user]);

  // ------------------------------------------------
  // Fetch available slots whenever date changes
  // ------------------------------------------------

  useEffect(() => {
    if (!date || !user || user.role !== "customer") return;

    let cancelled = false;

    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSlots([]);
      setSlot(null);

      try {
        const result = await apiRequest<AvailableSlot[]>(
          `/availability-slots/available/${toISO(date)}`,
        );

        if (!cancelled) {
          setSlots(result);
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(getErrorMessage(error));
        }
      } finally {
        if (!cancelled) {
          setSlotsLoading(false);
        }
      }
    };

    void fetchSlots();

    return () => {
      cancelled = true;
    };
  }, [date, user]);

  // ------------------------------------------------
  // Save profile to backend
  // ------------------------------------------------

  const saveProfile = async () => {
    if (!profile.phone.trim() || !profile.age || profile.age < 1) {
      toast.error("Please enter a valid phone number and age.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(profile.phone.trim())) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    setProfileSaving(true);

    try {
      const updated = await apiRequest<PatientProfile>(
        "/patients/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            phone: profile.phone.trim(),
            age: profile.age,
            gender: profile.gender,
          }),
        },
      );

      updateProfile({
        name: updated.full_name,
        phone: updated.phone,
        age: updated.age,
        gender: updated.gender as Gender,
      });

      toast.success("Profile updated successfully.");
      setStep(1);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setProfileSaving(false);
    }
  };

  // ------------------------------------------------
  // Submit customer booking
  // ------------------------------------------------

  const submit = async () => {
    if (!date || !slot) {
      toast.error("Please choose a date and time slot.");
      return;
    }

    if (!conditionId || !selectedCondition) {
      toast.error("Please select your pain or condition.");
      return;
    }

    if (
      selectedCondition.name.toLowerCase() === "others" &&
      !otherCondition.trim()
    ) {
      toast.error("Please describe your condition.");
      return;
    }

    setSubmitting(true);

    try {
      const booking = await apiRequest<BookingResponse>(
        "/bookings/",
        {
          method: "POST",
          body: JSON.stringify({
            slot_id: slot.id,
            pain_condition_id: selectedCondition.id,
            other_pain_description:
              selectedCondition.name.toLowerCase() === "others"
                ? otherCondition.trim()
                : null,
            referral_doctor: referral.trim() || null,
            notes: notes.trim() || null,
          }),
        },
      );

      setBookingResult(booking);
      setDone(true);

      toast.success("Booking request submitted successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error));

      // Refresh availability because another customer
      // may have booked this slot in the meantime.
      if (date) {
        try {
          const refreshed = await apiRequest<AvailableSlot[]>(
            `/availability-slots/available/${toISO(date)}`,
          );

          setSlots(refreshed);
          setSlot(
            refreshed.find((item) => item.id === slot?.id) ?? null,
          );
        } catch {
          setSlots([]);
          setSlot(null);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ------------------------------------------------
  // Step configuration
  // ------------------------------------------------

  const steps = [
    { label: "Profile", icon: UserRound },
    { label: "Date & Slot", icon: CalendarCheck },
    { label: "Details", icon: ClipboardList },
  ];

  if (loading || !user || user.role !== "customer") {
    return null;
  }

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 md:px-8">
        <div className="text-xs font-semibold uppercase tracking-widest text-brand-green">
          Appointments
        </div>

        <h1 className="mt-3 font-display text-4xl md:text-5xl">
          Book an appointment
        </h1>

        <p className="mt-2 text-muted-foreground">
          Requests stay{" "}
          <span className="font-medium text-foreground">Pending</span>{" "}
          until the clinic approves them.
        </p>

        {/* ----------------------------------------- */}
        {/* Success screen */}
        {/* ----------------------------------------- */}

        {done ? (
          <div className="mt-10 rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-brand-green/15 text-brand-green">
              <CheckCircle2 className="size-7" />
            </div>

            <h2 className="mt-4 text-2xl font-semibold">
              Request submitted
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {date?.toDateString()} at{" "}
              {slot ? formatTime(slot.start_at) : ""}
              {" · "}
              {selectedCondition?.name.toLowerCase() === "others"
                ? otherCondition
                : selectedCondition?.name}
            </p>

            {bookingResult && (
              <p className="mt-2 text-sm text-muted-foreground">
                Booking reference:{" "}
                <span className="font-medium text-foreground">
                  #{bookingResult.id}
                </span>
              </p>
            )}

            <p className="mt-1 text-sm text-muted-foreground">
              Status:{" "}
              <span className="font-medium text-foreground">
                Pending admin approval
              </span>
            </p>

            <div className="mt-6 flex justify-center gap-2">
              <Button
                asChild
                variant="outline"
                className="rounded-full"
              >
                <Link to="/dashboard">Go to dashboard</Link>
              </Button>

              <Button
                className="rounded-full"
                onClick={() => {
                  setDone(false);
                  setSlot(null);
                  setConditionId("");
                  setOtherCondition("");
                  setReferral("");
                  setNotes("");
                  setBookingResult(null);
                  setStep(1);
                }}
              >
                Book another
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* ------------------------------------- */}
            {/* Step indicator */}
            {/* ------------------------------------- */}

            <div className="mt-8 flex items-center gap-3">
              {steps.map((item, index) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3"
                >
                  <div
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                      index === step
                        ? "bg-brand-amber font-semibold text-foreground"
                        : index < step
                          ? "bg-brand-green/15 text-brand-green"
                          : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </div>

                  {index < steps.length - 1 && (
                    <div className="h-px w-4 bg-border" />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-soft">
              {/* ----------------------------------- */}
              {/* Step 1: Profile */}
              {/* ----------------------------------- */}

              {step === 0 && (
                <div className="grid gap-5">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Complete your profile
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      We need a few details before booking.
                    </p>
                  </div>

                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={profile.phone}
                      onChange={(event) =>
                        setProfile((current) => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                      placeholder="+91 90000 12345"
                      className="mt-2 rounded-xl"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>Age</Label>
                      <Input
                        type="number"
                        min={1}
                        max={120}
                        value={profile.age}
                        onChange={(event) =>
                          setProfile((current) => ({
                            ...current,
                            age: Number(event.target.value),
                          }))
                        }
                        className="mt-2 rounded-xl"
                      />
                    </div>

                    <div>
                      <Label>Gender</Label>
                      <select
                        value={profile.gender}
                        onChange={(event) =>
                          setProfile((current) => ({
                            ...current,
                            gender: event.target.value as Gender,
                          }))
                        }
                        className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={saveProfile}
                      disabled={profileSaving}
                      className="rounded-full"
                    >
                      {profileSaving ? "Saving..." : "Save & continue"}
                      {!profileSaving && (
                        <ChevronRight className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {/* ----------------------------------- */}
              {/* Step 2: Date and slot */}
              {/* ----------------------------------- */}

              {step === 1 && (
                <div>
                  <h2 className="text-lg font-semibold">
                    Choose date & time slot
                  </h2>

                  <div className="mt-4 grid gap-6 md:grid-cols-2">
                    <div className="overflow-hidden rounded-2xl border border-border">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(selectedDate) => {
                          setDate(selectedDate);
                          setSlot(null);
                        }}
                        disabled={{ before: new Date() }}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="mb-3 text-sm font-medium">
                        Available slots
                      </div>

                      {slotsLoading ? (
                        <p className="text-sm text-muted-foreground">
                          Loading available slots...
                        </p>
                      ) : slots.length === 0 ? (
                        <p className="rounded-xl bg-secondary p-4 text-sm text-muted-foreground">
                          No available slots for this date. Please
                          select another date.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2">
                          {slots.map((availableSlot) => (
                            <button
                              key={availableSlot.id}
                              type="button"
                              onClick={() => setSlot(availableSlot)}
                              className={`rounded-lg border px-2 py-2 text-xs transition ${
                                slot?.id === availableSlot.id
                                  ? "border-brand-green bg-brand-green text-white"
                                  : "border-border hover:border-brand-green"
                              }`}
                            >
                              {formatTime(availableSlot.start_at)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex gap-2">
                    {!profileComplete && (
                      <Button
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setStep(0)}
                      >
                        <ChevronLeft className="size-4" />
                        Back
                      </Button>
                    )}

                    <Button
                      className="rounded-full"
                      disabled={slotsLoading || !slot}
                      onClick={() => {
                        if (date && slot) {
                          setStep(2);
                        } else {
                          toast.error(
                            "Choose a date and available time slot.",
                          );
                        }
                      }}
                    >
                      Continue
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* ----------------------------------- */}
              {/* Step 3: Booking details */}
              {/* ----------------------------------- */}

              {step === 2 && (
                <div className="grid gap-5">
                  <div>
                    <h2 className="text-lg font-semibold">
                      Tell us about your condition
                    </h2>

                    <p className="text-sm text-muted-foreground">
                      {date?.toDateString()} ·{" "}
                      {slot ? formatTime(slot.start_at) : ""}
                    </p>
                  </div>

                  <div>
                    <Label>Pain / condition</Label>

                    <select
                      value={conditionId}
                      onChange={(event) =>
                        setConditionId(event.target.value)
                      }
                      disabled={conditionsLoading}
                      className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    >
                      <option value="">
                        {conditionsLoading
                          ? "Loading conditions..."
                          : "Select a condition"}
                      </option>

                      {conditions.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedCondition?.name.toLowerCase() ===
                    "others" && (
                    <div>
                      <Label>Describe your condition</Label>
                      <Input
                        value={otherCondition}
                        onChange={(event) =>
                          setOtherCondition(event.target.value)
                        }
                        placeholder="e.g. Heel pain while walking"
                        className="mt-2 rounded-xl"
                      />
                    </div>
                  )}

                  <div>
                    <Label>Referral doctor name (optional)</Label>
                    <Input
                      value={referral}
                      onChange={(event) =>
                        setReferral(event.target.value)
                      }
                      placeholder="e.g. Dr. Sharma"
                      className="mt-2 rounded-xl"
                    />
                  </div>

                  <div>
                    <Label>Notes (optional)</Label>
                    <Textarea
                      value={notes}
                      onChange={(event) =>
                        setNotes(event.target.value)
                      }
                      placeholder="Anything we should know before your session"
                      className="mt-2 rounded-xl"
                      rows={4}
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      className="rounded-full"
                      onClick={() => setStep(1)}
                      disabled={submitting}
                    >
                      <ChevronLeft className="size-4" />
                      Back
                    </Button>

                    <Button
                      className="rounded-full"
                      onClick={submit}
                      disabled={submitting || conditionsLoading}
                    >
                      {submitting ? "Submitting..." : "Submit request"}
                    </Button>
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
