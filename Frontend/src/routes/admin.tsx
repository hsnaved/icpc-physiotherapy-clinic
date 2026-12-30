import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/lib/auth";
import { useCallback, useEffect, useState } from "react";
import {
  customersSeed, services as svcSeed,
  availability, clinic,
} from "@/lib/mock-data";
import type { Service, Customer } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  LayoutDashboard, Users, Stethoscope, Sparkles, CalendarCheck,
  ClipboardList, Settings2, CheckCircle2, XCircle, Search, Download, Plus, Pencil,
  TrendingUp,Trash2,
HeartPulse,RefreshCw,
  CalendarDays,
  Clock3,
  Phone,
  Mail,
  UserRound,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

import {
  getAdminBookings,
  approveBooking,
  rejectBooking,
  type AdminBooking,
  type BookingStatus,
} from "@/lib/admin-bookings";



import {
  getAdminServices,
  createService,
  updateService,
  updateServiceStatus,
  type ApiService,
  type ServicePayload,
} from "@/lib/services";
import {
  getAdminDoctors,
  createDoctor,
  updateDoctor,
  updateDoctorStatus,
  type Doctor as ApiDoctor,
} from "@/lib/doctors";

import {
  getAvailabilityRules,
  createAvailabilityRule,
  updateAvailabilityRule,
  updateAvailabilityRuleStatus,
  generateSlotsForRule,
  type AvailabilityRule,
  type AvailabilityRulePayload,
} from "@/lib/availability";


import {
  getAdminPainConditions,
  createPainCondition,
  updatePainCondition,
  updatePainConditionStatus,
  deletePainCondition,
  type PainCondition,
} from "@/lib/pain-conditions";



export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Admin Dashboard — IndoCanadian Physiotherapy" }, { name: "robots", content: "noindex" }] }),
});

function AdminPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      toast.error("Admin access required. Use admin@clinic.in to sign in.");
      navigate({ to: "/login" });
    }
  }, [user, loading, navigate]);

  
const [bookings, setBookings] = useState<AdminBooking[]>([]);
const [bookingsLoading, setBookingsLoading] = useState(true);
const [bookingsError, setBookingsError] = useState("");

const loadBookings = async () => {
  try {
    setBookingsLoading(true);
    setBookingsError("");

    const data = await getAdminBookings();
    setBookings(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load bookings";

    setBookingsError(message);
    toast.error(message);
  } finally {
    setBookingsLoading(false);
  }
};

useEffect(() => {
  if (!loading && user?.role === "admin") {
    void loadBookings();
  }
}, [loading, user?.role]);

  const [customers, setCustomers] = useState<Customer[]>(customersSeed);
  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);
  const [services, setServices] = useState<Service[]>(svcSeed);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  const loadDoctors = useCallback(async () => {
    try {
      const data = await getAdminDoctors();
      setDoctors(data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load doctors",
      );
    } finally {
      setDoctorsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user?.role === "admin") {
      void loadDoctors();
    }
  }, [loading, user, loadDoctors]);

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-secondary/40">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 md:px-8 py-10">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary font-semibold">Admin</div>
            <h1 className="mt-1 text-3xl md:text-4xl font-display">Clinic control center</h1>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/">View site</Link>
          </Button>
        </div>

        <Tabs defaultValue="overview" className="mt-8">
          <TabsList className="rounded-full h-auto p-1 flex flex-wrap justify-start bg-card border border-border">
            <TT value="overview" icon={LayoutDashboard}>Overview</TT>
            <TT value="bookings" icon={ClipboardList}>Bookings</TT>
            <TT value="customers" icon={Users}>Customers</TT>
            <TT value="doctors" icon={Stethoscope}>Doctors</TT>
            <TT value="services" icon={Sparkles}>Services</TT>
            <TT value="availability" icon={CalendarCheck}>Availability</TT>
            <TT value="pain-conditions" icon={HeartPulse}>Pain Conditions</TT>
            <TT value="settings" icon={Settings2}>Settings</TT>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <Overview
              bookings={bookings}
              customers={customers}
              doctors={doctors}
              services={services}
            />
          </TabsContent>

          <TabsContent value="bookings" className="mt-6">
            <BookingsPanel
              bookings={bookings}
              loading={bookingsLoading}
              error={bookingsError}
              onRefresh={loadBookings}
            />
          </TabsContent>
          <TabsContent value="customers" className="mt-6">
            <CustomersPanel customers={customers} setCustomers={setCustomers} bookings={bookings} />
          </TabsContent>
          <TabsContent value="doctors" className="mt-6">
            <DoctorsPanel doctors={doctors} onRefresh={loadDoctors} loading={doctorsLoading} />
          </TabsContent>
          <TabsContent value="services" className="mt-6">
            <ServicesPanel />
          </TabsContent>
          <TabsContent value="availability" className="mt-6">
            <AvailabilityPanel />
          </TabsContent>
          <TabsContent value="pain-conditions" className="mt-6">
            <PainConditionsPanel />
          </TabsContent>
          <TabsContent value="settings" className="mt-6">
            <SettingsPanel />
          </TabsContent>  
        </Tabs>
      </main>
    </div>
  );
}

function TT({ value, icon: Icon, children }: { value: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <TabsTrigger value={value} className="rounded-full px-4 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1.5">
      <Icon className="size-4" /> {children}
    </TabsTrigger>
  );
}


function AdminStatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    BOOKED: "bg-emerald-100 text-emerald-800",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-secondary text-muted-foreground",
    COMPLETED: "bg-blue-100 text-blue-800",
    NO_SHOW: "bg-purple-100 text-purple-800",
  };

  const labels: Record<BookingStatus, string> = {
    PENDING: "Pending",
    BOOKED: "Booked",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed",
    NO_SHOW: "No Show",
  };

  return (
    <Badge className={`${styles[status]} border-transparent`}>
      {labels[status]}
    </Badge>
  );
}


/* ---------- OVERVIEW ---------- */

function formatAppointmentDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatAppointmentTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function getClinicDate(value: string) {
  return new Date(value).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
}

function Overview({
  bookings,
  customers,
  doctors,
  services,
}: {
  bookings: AdminBooking[];
  customers: Customer[];
  doctors: ApiDoctor[];
  services: Service[];
}) {
  const today = getClinicDate(new Date().toISOString());

  const todayBookings = bookings.filter(
    (booking) => getClinicDate(booking.appointment_start) === today
  );

  const stats = [
    {
      label: "Today's Appointments",
      value: todayBookings.length,
      tint: "bg-primary-soft text-primary",
    },
    {
      label: "Pending Bookings",
      value: bookings.filter((b) => b.status === "PENDING").length,
      tint: "bg-amber-100 text-amber-800",
    },
    {
      label: "Booked Appointments",
      value: bookings.filter((b) => b.status === "BOOKED").length,
      tint: "bg-mint text-mint-foreground",
    },
    {
      label: "Completed",
      value: bookings.filter((b) => b.status === "COMPLETED").length,
      tint: "bg-secondary text-foreground",
    },
    {
      label: "Cancelled",
      value: bookings.filter((b) => b.status === "CANCELLED").length,
      tint: "bg-secondary text-muted-foreground",
    },
    {
      label: "Rejected",
      value: bookings.filter((b) => b.status === "REJECTED").length,
      tint: "bg-red-100 text-red-700",
    },
    {
      label: "Total Customers",
      value: customers.length,
      tint: "bg-primary-soft text-primary",
    },
    {
      label: "Active Doctors",
      value: doctors.filter((d) => d.is_active).length,
      tint: "bg-mint text-mint-foreground",
    },
    {
      label: "Active Services",
      value: services.filter((s) => s.active).length,
      tint: "bg-primary-soft text-primary",
    },
  ];

  const recent = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl border border-border bg-card p-5 shadow-soft"
          >
            <div
              className={`inline-grid size-10 place-items-center rounded-xl ${stat.tint}`}
            >
              <TrendingUp className="size-5" />
            </div>

            <div className="mt-5 text-3xl font-display">
              {stat.value}
            </div>

            <div className="mt-1 text-xs text-muted-foreground uppercase tracking-widest">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Recent bookings</h3>
            <p className="text-sm text-muted-foreground">
              Latest appointment requests and updates
            </p>
          </div>

          <Badge variant="outline">{bookings.length} total</Badge>
        </div>

        <div className="mt-4 divide-y divide-border">
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No bookings available yet.
            </p>
          ) : (
            recent.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <div className="font-medium">
                    {booking.patient_name}
                  </div>

                  <div className="mt-1 text-xs text-muted-foreground">
                    ICPC-{booking.patient_icpc_id} ·{" "}
                    {booking.pain_condition_name === "Others"
                      ? booking.other_pain_description || "Others"
                      : booking.pain_condition_name}
                  </div>

                  <div className="mt-1 text-xs text-muted-foreground">
                    {formatAppointmentDate(booking.appointment_start)}
                    {" · "}
                    {formatAppointmentTime(booking.appointment_start)}
                  </div>
                </div>

                <AdminStatusBadge status={booking.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


/* ---------- BOOKINGS ---------- */

function BookingsPanel({
  bookings,
  loading,
  error,
  onRefresh,
}: {
  bookings: AdminBooking[];
  loading: boolean;
  error: string;
  onRefresh: () => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<BookingStatus | "ALL">("ALL");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [selectedBooking, setSelectedBooking] =
    useState<AdminBooking | null>(null);
  const [rejectingBooking, setRejectingBooking] =
  useState<AdminBooking | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const filters: { label: string; value: BookingStatus | "ALL" }[] = [
    { label: "All", value: "ALL" },
    { label: "Pending", value: "PENDING" },
    { label: "Booked", value: "BOOKED" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Cancelled", value: "CANCELLED" },
    { label: "Rejected", value: "REJECTED" },
    { label: "No Show", value: "NO_SHOW" },
  ];

  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      filter === "ALL" || booking.status === filter;

    const searchable = [
      booking.patient_name,
      booking.patient_icpc_id,
      booking.patient_phone,
      booking.patient_email,
      booking.pain_condition_name,
      booking.other_pain_description,
      booking.referral_doctor,
      booking.status,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchable.includes(query.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const counts = {
    ALL: bookings.length,
    PENDING: bookings.filter((b) => b.status === "PENDING").length,
    BOOKED: bookings.filter((b) => b.status === "BOOKED").length,
    COMPLETED: bookings.filter((b) => b.status === "COMPLETED").length,
    CANCELLED: bookings.filter((b) => b.status === "CANCELLED").length,
    REJECTED: bookings.filter((b) => b.status === "REJECTED").length,
    NO_SHOW: bookings.filter((b) => b.status === "NO_SHOW").length,
  };

  const handleApprove = async (booking: AdminBooking) => {
    try {
      setProcessingId(booking.id);

      await approveBooking(booking.id);
      toast.success("Appointment approved successfully");

      await onRefresh();
      setSelectedBooking(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to approve booking"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectingBooking) return;

    const reason = rejectionReason.trim();
    if (!reason) {
      toast.error("Please enter a reason for rejection.");
      return;
    }

    try {
      setProcessingId(rejectingBooking.id);

      // The rejection reason is sent as admin_notes and must be persisted
      // by the backend rejection endpoint.
      await rejectBooking(rejectingBooking.id, reason);
      toast.success("Booking rejected");

      setRejectingBooking(null);
      setRejectionReason("");
      setSelectedBooking(null);
      await onRefresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to reject booking"
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Booking status filters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {filters.map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-2xl border p-4 text-left transition ${
              filter === item.value
                ? "border-primary bg-card shadow-soft"
                : "border-border bg-card hover:border-primary/40"
            }`}
          >
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              {item.label}
            </div>
            <div className="mt-1 text-2xl font-display">
              {counts[item.value]}
            </div>
          </button>
        ))}
      </div>

      {/* Search and refresh */}
      <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient, ICPC ID, phone, condition..."
              className="rounded-full pl-9"
            />
          </div>

          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => void onRefresh()}
            disabled={loading}
          >
            <RefreshCw
              className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Bookings table */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="px-3 py-3 text-left">Patient</th>
                <th className="px-3 py-3 text-left">Condition</th>
                <th className="px-3 py-3 text-left">Appointment</th>
                <th className="px-3 py-3 text-left">Referral</th>
                <th className="px-3 py-3 text-left">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && bookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-muted-foreground"
                  >
                    Loading bookings...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-muted-foreground"
                  >
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-t border-border hover:bg-secondary/20"
                  >
                    <td className="px-3 py-4">
                      <div className="font-medium">
                        {booking.patient_name}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        ICPC-{booking.patient_icpc_id}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {booking.patient_phone || "No phone"}
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <div>
                        {booking.pain_condition_name === "Others"
                          ? booking.other_pain_description || "Others"
                          : booking.pain_condition_name}
                      </div>
                      {booking.notes && (
                        <div className="mt-1 max-w-[180px] truncate text-xs text-muted-foreground">
                          {booking.notes}
                        </div>
                      )}
                    </td>

                    <td className="px-3 py-4">
                      <div>
                        {formatAppointmentDate(booking.appointment_start)}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {formatAppointmentTime(booking.appointment_start)}
                        {" – "}
                        {formatAppointmentTime(booking.appointment_end)}
                      </div>
                    </td>

                    <td className="px-3 py-4 text-muted-foreground">
                      {booking.referral_doctor || "—"}
                    </td>

                    <td className="px-3 py-4">
                      <AdminStatusBadge status={booking.status} />
                    </td>

                    <td className="px-3 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          View
                        </Button>

                        {booking.status === "PENDING" && (
                          <>
                            <Button
                              size="sm"
                              className="rounded-full"
                              disabled={processingId === booking.id}
                              onClick={() => void handleApprove(booking)}
                            >
                              Approve
                            </Button>

                            <Button
                              size="sm"
                              variant="destructive"
                              className="rounded-full"
                              disabled={processingId === booking.id}
                              onClick={() => {
                                setRejectingBooking(booking);
                                setRejectionReason("");
                              }}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-xs text-muted-foreground">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>
      </div>

      {/* Booking details dialog */}
      <Dialog
        open={!!selectedBooking}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle>Appointment details</DialogTitle>
              </DialogHeader>

              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {selectedBooking.patient_name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      ICPC-{selectedBooking.patient_icpc_id}
                    </p>
                  </div>
                  <AdminStatusBadge status={selectedBooking.status} />
                </div>

                <div className="grid gap-3 rounded-2xl bg-secondary/40 p-4 sm:grid-cols-2">
                  <Detail
                    icon={Phone}
                    label="Phone"
                    value={selectedBooking.patient_phone || "Not available"}
                  />
                  <Detail
                    icon={Mail}
                    label="Email"
                    value={selectedBooking.patient_email || "Not available"}
                  />
                  <Detail
                    icon={CalendarDays}
                    label="Appointment date"
                    value={formatAppointmentDate(
                      selectedBooking.appointment_start
                    )}
                  />
                  <Detail
                    icon={Clock3}
                    label="Appointment time"
                    value={`${formatAppointmentTime(
                      selectedBooking.appointment_start
                    )} – ${formatAppointmentTime(
                      selectedBooking.appointment_end
                    )}`}
                  />
                </div>

                <div>
                  <h4 className="text-sm font-semibold">Pain condition</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedBooking.pain_condition_name === "Others"
                      ? selectedBooking.other_pain_description || "Others"
                      : selectedBooking.pain_condition_name}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold">Referral doctor</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selectedBooking.referral_doctor || "Not provided"}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold">Patient notes</h4>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {selectedBooking.notes || "No additional notes"}
                  </p>
                </div>

                {selectedBooking.admin_notes && (
                  <div>
                    <h4 className="text-sm font-semibold">
                      {selectedBooking.status === "REJECTED"
                        ? "Rejection reason"
                        : "Admin notes"}
                    </h4>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                      {selectedBooking.admin_notes}
                    </p>
                  </div>
                )}

                {selectedBooking.cancellation_reason && (
                  <div>
                    <h4 className="text-sm font-semibold">
                      Cancellation reason
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedBooking.cancellation_reason}
                    </p>
                  </div>
                )}

                {selectedBooking.status === "PENDING" && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                    <Button
                      variant="destructive"
                      disabled={processingId === selectedBooking.id}
                      onClick={() => {
                        setRejectingBooking(selectedBooking);
                        setRejectionReason("");
                        setSelectedBooking(null);
                      }}
                    >
                      Reject booking
                    </Button>

                    <Button
                      disabled={processingId === selectedBooking.id}
                      onClick={() => void handleApprove(selectedBooking)}
                    >
                      Approve booking
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!rejectingBooking}
        onOpenChange={(open) => {
          if (!open && processingId === null) {
            setRejectingBooking(null);
            setRejectionReason("");
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Reject appointment request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this appointment.
              This information will be saved with the booking.
            </DialogDescription>
          </DialogHeader>

          {rejectingBooking && (
            <div className="space-y-4">
              <div className="rounded-xl bg-secondary/40 p-3">
                <p className="font-medium">
                  {rejectingBooking.patient_name}
                </p>
                <p className="text-sm text-muted-foreground">
                  ICPC-{rejectingBooking.patient_icpc_id}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rejection-reason">
                  Reason for rejection <span className="text-destructive">*</span>
                </Label>

                <Textarea
                  id="rejection-reason"
                  placeholder="Enter the reason for rejecting this appointment..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  maxLength={1000}
                />

                <p className="text-xs text-muted-foreground text-right">
                  {rejectionReason.length}/1000
                </p>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (processingId !== null) return;
                    setRejectingBooking(null);
                    setRejectionReason("");
                  }}
                  disabled={processingId !== null}
                >
                  Go back
                </Button>

                <Button
                  variant="destructive"
                  onClick={() => void handleReject()}
                  disabled={
                    !rejectionReason.trim() ||
                    processingId === rejectingBooking.id
                  }
                >
                  {processingId === rejectingBooking.id
                    ? "Rejecting..."
                    : "Confirm rejection"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 size-4 text-muted-foreground" />
      <div className="min-w-0">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="break-words text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}


/* ---------- CUSTOMERS ---------- */
function CustomersPanel({ customers, setCustomers, bookings }: { customers: Customer[]; setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>; bookings: AdminBooking[] }) {
  const [q, setQ] = useState("");
  const filtered = customers.filter((c) => !q || [c.name, c.phone, c.email].join(" ").toLowerCase().includes(q.toLowerCase()));

  const toggle = (id: string) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
    toast.success("Customer status updated");
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 rounded-full" />
        </div>
        <Button variant="outline" className="rounded-full" onClick={() => toast.info("Excel export coming soon")}>
          <Download className="size-4" /> Export
        </Button>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-widest text-muted-foreground">
            <tr>
              <th className="text-left px-2 py-3">Name</th>
              <th className="text-left px-2 py-3">Contact</th>
              <th className="text-left px-2 py-3">Age / Gender</th>
              <th className="text-left px-2 py-3">Bookings</th>
              <th className="text-left px-2 py-3">Status</th>
              <th className="text-right px-2 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="px-2 py-3 font-medium">{c.name}</td>
                <td className="px-2 py-3 text-muted-foreground">
                  <div>{c.email}</div>
                  <div className="text-xs">{c.phone}</div>
                </td>
                <td className="px-2 py-3 text-muted-foreground">{c.age} • {c.gender}</td>
                <td className="px-2 py-3">{bookings.filter((b) => String(b.patient_id) === String(c.id)).length}</td>
                <td className="px-2 py-3">
                  <Badge className={c.active ? "bg-mint text-mint-foreground border-transparent" : "bg-secondary text-muted-foreground"}>
                    {c.active ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="px-2 py-3 text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="rounded-full">{c.active ? "Deactivate" : "Reactivate"}</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{c.active ? "Deactivate customer?" : "Reactivate customer?"}</AlertDialogTitle>
                        <AlertDialogDescription>This will {c.active ? "hide" : "restore"} the customer's access.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => toggle(c.id)}>Confirm</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


/* ---------- DOCTORS ---------- */

function DoctorsPanel({
  doctors,
  onRefresh,
  loading,
}: {
  doctors: ApiDoctor[];
  onRefresh: () => Promise<void>;
  loading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ApiDoctor | null>(null);

  const emptyForm = {
    name: "",
    qualification: "",
    experience: "",
    specialization: "",
    image_url: "",
  };

  const [form, setForm] = useState(emptyForm);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (d: ApiDoctor) => {
    setEditing(d);
    setForm({
      name: d.name,
      qualification: d.qualification,
      experience: String(d.experience),
      specialization: d.specialization,
      image_url: d.image_url ?? "",
    });
    setOpen(true);
  };

  const save = async () => {
    if (
      !form.name.trim() ||
      !form.qualification.trim() ||
      !form.specialization.trim() ||
      form.experience.trim() === ""
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    const experience = Number(form.experience);

    if (!Number.isInteger(experience) || experience < 0) {
      toast.error("Experience must be a valid non-negative number");
      return;
    }

    const payload = {
      name: form.name.trim(),
      qualification: form.qualification.trim(),
      experience,
      specialization: form.specialization.trim(),
      bio: null,
      image_url: form.image_url.trim() || null,
    };

    try {
      if (editing) {
        await updateDoctor(editing.id, payload);
        toast.success("Doctor updated successfully");
      } else {
        await createDoctor(payload);
        toast.success("Doctor added successfully");
      }

      await onRefresh();
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save doctor",
      );
    }
  };

  const toggleStatus = async (d: ApiDoctor) => {
    try {
      await updateDoctorStatus(d.id, !d.is_active);
      await onRefresh();
      toast.success(d.is_active ? "Doctor deactivated" : "Doctor activated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status",
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="rounded-full" onClick={openNew}>
          <Plus className="size-4" /> Add doctor
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-muted-foreground">
          Loading doctors...
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">
          No doctors added yet. Click "Add doctor" to get started.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <div
              key={d.id}
              className="rounded-3xl border border-border bg-card p-5 shadow-soft flex gap-4"
            >
              {d.image_url ? (
                <img
                  src={d.image_url}
                  alt={d.name}
                  className="size-20 rounded-2xl object-cover"
                />
              ) : (
                <div className="size-20 rounded-2xl bg-secondary flex items-center justify-center">
                  <Stethoscope className="size-8 text-muted-foreground" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold truncate">{d.name}</div>
                  <Badge
                    className={
                      d.is_active
                        ? "bg-mint text-mint-foreground"
                        : "bg-secondary text-muted-foreground"
                    }
                  >
                    {d.is_active ? "Active" : "Off"}
                  </Badge>
                </div>

                <div className="text-xs text-primary mt-1">
                  {d.specialization}
                </div>

                <div className="text-xs text-muted-foreground mt-1">
                  {d.qualification}
                </div>

                <div className="text-xs text-muted-foreground mt-1">
                  {d.experience} years experience
                </div>

                <div className="mt-3 flex gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-full"
                    onClick={() => openEdit(d)}
                  >
                    <Pencil className="size-3.5" /> Edit
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-full"
                    onClick={() => toggleStatus(d)}
                  >
                    {d.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit doctor" : "Add doctor"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-3">
            <Field
              label="Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />

            <Field
              label="Qualification"
              value={form.qualification}
              onChange={(v) => setForm({ ...form, qualification: v })}
            />

            <Field
              label="Experience (years)"
              value={form.experience}
              onChange={(v) => setForm({ ...form, experience: v })}
            />

            <Field
              label="Specialization"
              value={form.specialization}
              onChange={(v) => setForm({ ...form, specialization: v })}
            />

            <Field
              label="Image URL"
              value={form.image_url}
              onChange={(v) => setForm({ ...form, image_url: v })}
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button className="rounded-full" onClick={save}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- SERVICES ---------- */

function ServicesPanel() {
  const [services, setServices] = useState<ApiService[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ApiService | null>(null);

  const emptyForm = {
    name: "",
    category: "GENERAL" as "GENERAL" | "SPECIALIZED",
    image_url: "",
    short_description: "",
    full_description: "",
    benefits: "",
    duration_minutes: 30,
    price: 500,
    display_order: 0,
  };

  const [form, setForm] = useState(emptyForm);

  const loadServices = async () => {
    try {
      setLoading(true);
      const data = await getAdminServices();
      setServices(data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to load services"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (service: ApiService) => {
    setEditing(service);
    setForm({
      name: service.name,
      category: service.category,
      image_url: service.image_url ?? "",
      short_description: service.short_description,
      full_description: service.full_description,
      benefits: (service.benefits ?? []).join("\n"),
      duration_minutes: service.duration_minutes ?? 30,
      price: Number(service.price ?? 0),
      display_order: service.display_order,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Service name is required");
      return;
    }

    if (!form.short_description.trim() || !form.full_description.trim()) {
      toast.error("Please enter both descriptions");
      return;
    }

    if (form.image_url.trim()) {
      try {
        const url = new URL(form.image_url.trim());
        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        toast.error("Please enter a valid image URL");
        return;
      }
    }

    const payload: ServicePayload = {
      name: form.name.trim(),
      category: form.category,
      image_url: form.image_url.trim() || null,
      short_description: form.short_description.trim(),
      full_description: form.full_description.trim(),
      benefits: form.benefits
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      duration_minutes: Number(form.duration_minutes) || null,
      price: Number(form.price),
      display_order: Number(form.display_order) || 0,
    };

    try {
      setSaving(true);

      if (editing) {
        await updateService(editing.id, payload);
        toast.success("Service updated successfully");
      } else {
        await createService(payload);
        toast.success("Service added successfully");
      }

      setOpen(false);
      await loadServices();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save service"
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (service: ApiService, active: boolean) => {
    try {
      const updated = await updateServiceStatus(service.id, active);

      setServices((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      toast.success(active ? "Service activated" : "Service deactivated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update status"
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="rounded-full" onClick={openNew}>
          <Plus className="size-4" /> Add service
        </Button>
      </div>

      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-soft">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-widest text-muted-foreground bg-secondary/50">
            <tr>
              <th className="text-left px-4 py-3">Service</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Duration</th>
              <th className="text-left px-4 py-3">Price</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-right px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  Loading services...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No services found. Add your first service.
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{service.name}</td>

                  <td className="px-4 py-3">
                    <Badge
                      className={
                        service.category === "SPECIALIZED"
                          ? "bg-primary text-primary-foreground"
                          : "bg-mint text-mint-foreground"
                      }
                    >
                      {service.category === "SPECIALIZED"
                        ? "Specialized"
                        : "General"}
                    </Badge>
                  </td>

                  <td className="px-4 py-3">
                    {service.duration_minutes
                      ? `${service.duration_minutes} min`
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    {service.price != null ? `₹${service.price}` : "—"}
                  </td>

                  <td className="px-4 py-3">
                    <Switch
                      checked={service.is_active}
                      onCheckedChange={(value) =>
                        toggleStatus(service, value)
                      }
                    />
                  </td>

                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-full"
                      onClick={() => openEdit(service)}
                    >
                      <Pencil className="size-3.5" /> Edit
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit service" : "Add service"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-3 max-h-[60vh] overflow-y-auto px-2 py-1">
            <Field
              label="Service name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />

            <div>
              <Label>Type</Label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as "GENERAL" | "SPECIALIZED",
                  })
                }
                className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="GENERAL">General</option>
                <option value="SPECIALIZED">Specialized</option>
              </select>
            </div>

            <Field
              label="Short description"
              value={form.short_description}
              onChange={(v) => setForm({ ...form, short_description: v })}
            />

            <div>
              <Label>Full description</Label>
              <textarea
                value={form.full_description}
                onChange={(e) =>
                  setForm({ ...form, full_description: e.target.value })
                }
                className="mt-2 min-h-24 w-full rounded-xl border border-input bg-background p-3 text-sm"
              />
            </div>

            <div>
              <Label>Benefits (one per line)</Label>
              <textarea
                value={form.benefits}
                onChange={(e) =>
                  setForm({ ...form, benefits: e.target.value })
                }
                className="mt-2 min-h-24 w-full rounded-xl border border-input bg-background p-3 text-sm"
                placeholder={"Improved mobility\nReduced pain\nBetter flexibility"}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Duration (minutes)</Label>
                <Input
                type="text"
                inputMode="numeric"
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    duration_minutes: e.target.value.replace(/\D/g, "") as any,
                  })
                }
                placeholder="e.g. 45"
                className="mt-2 rounded-xl"
              />
              </div>

              <div>
                <Label>Price (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: Number(e.target.value) })
                  }
                  className="mt-2 rounded-xl"
                />
              </div>
            </div>

            <Field
              label="Cloudinary image URL"
              value={form.image_url}
              onChange={(v) => setForm({ ...form, image_url: v })}
            />

            {form.image_url.trim() && (
              <div>
                <Label>Image preview</Label>
                <img
                  src={form.image_url}
                  alt="Service preview"
                  className="mt-2 h-36 w-full rounded-xl object-cover border"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            <div>
              <Label>Display order</Label>
              <Input
                type="number"
                min="0"
                value={form.display_order}
                onChange={(e) =>
                  setForm({
                    ...form,
                    display_order: Number(e.target.value),
                  })
                }
                className="mt-2 rounded-xl"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              className="rounded-full"
              onClick={save}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- AVAILABILITY ---------- */
const WEEKDAY_OPTIONS = [
  { label: "Mon", value: "MONDAY" },
  { label: "Tue", value: "TUESDAY" },
  { label: "Wed", value: "WEDNESDAY" },
  { label: "Thu", value: "THURSDAY" },
  { label: "Fri", value: "FRIDAY" },
  { label: "Sat", value: "SATURDAY" },
  { label: "Sun", value: "SUNDAY" },
];

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function displayRuleDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AvailabilityPanel() {
  const today = dateInputValue(new Date());
  const defaultEnd = new Date();
  defaultEnd.setMonth(defaultEnd.getMonth() + 3);

  const [rules, setRules] = useState<AvailabilityRule[]>([]);
  const [loadingRules, setLoadingRules] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generatingRuleId, setGeneratingRuleId] = useState<number | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(dateInputValue(defaultEnd));
  const [days, setDays] = useState<string[]>(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [lunchStart, setLunchStart] = useState("13:00");
  const [lunchEnd, setLunchEnd] = useState("14:00");
  const [slotDuration, setSlotDuration] = useState(30);

  const loadRules = async () => {
    setLoadingRules(true);
    try {
      const data = await getAvailabilityRules();
      setRules(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load availability rules.");
    } finally {
      setLoadingRules(false);
    }
  };

  useEffect(() => {
    void loadRules();
  }, []);

  const resetForm = () => {
    const nextEnd = new Date();
    nextEnd.setMonth(nextEnd.getMonth() + 3);
    setStartDate(today);
    setEndDate(dateInputValue(nextEnd));
    setDays(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]);
    setStartTime("09:00");
    setEndTime("18:00");
    setLunchStart("13:00");
    setLunchEnd("14:00");
    setSlotDuration(30);
    setEditingRuleId(null);
  };

  const saveRule = async () => {
    if (!startDate || !endDate || endDate < startDate) {
      toast.error("Choose a valid starting and ending date.");
      return;
    }
    if (!days.length) {
      toast.error("Select at least one working day.");
      return;
    }
    if (endTime <= startTime) {
      toast.error("Clinic closing time must be later than opening time.");
      return;
    }
    if (lunchStart || lunchEnd) {
      if (!lunchStart || !lunchEnd || lunchStart <= startTime || lunchEnd <= lunchStart || lunchEnd >= endTime) {
        toast.error("Enter a valid lunch break within clinic hours, or clear both break fields.");
        return;
      }
    }
    if (!Number.isInteger(slotDuration) || slotDuration <= 0 || slotDuration > 480) {
      toast.error("Slot duration must be between 1 and 480 minutes.");
      return;
    }

    const payload: AvailabilityRulePayload = {
      start_date: startDate,
      end_date: endDate,
      weekdays: days,
      start_time: startTime,
      end_time: endTime,
      slot_duration_minutes: slotDuration,
      break_start_time: lunchStart || null,
      break_end_time: lunchEnd || null,
    };

    setSaving(true);
    try {
      let savedRule: AvailabilityRule;
      if (editingRuleId !== null) {
        savedRule = await updateAvailabilityRule(editingRuleId, payload);
        toast.success("Availability rule updated.");
      } else {
        savedRule = await createAvailabilityRule(payload);
        toast.success("Availability rule created.");
      }

      // Generate slots using the existing backend endpoint. The backend service
      // preserves occupied slots while reconciling eligible generated slots.
      setGeneratingRuleId(savedRule.id);
      try {
        const result = await generateSlotsForRule(savedRule.id);
        toast.success(
          `Slots generated: ${result.slots_created} created, ${result.occupied_slots_preserved} occupied slots preserved.`,
        );
      } catch (generationError) {
        toast.error(
          generationError instanceof Error
            ? `Rule saved, but slot generation failed: ${generationError.message}`
            : "Rule saved, but slot generation failed.",
        );
      }

      await loadRules();
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save availability rule.");
    } finally {
      setSaving(false);
      setGeneratingRuleId(null);
    }
  };

  const editRule = (rule: AvailabilityRule) => {
    setEditingRuleId(rule.id);
    setStartDate(rule.start_date);
    setEndDate(rule.end_date);
    setDays(rule.weekdays);
    setStartTime(rule.start_time.slice(0, 5));
    setEndTime(rule.end_time.slice(0, 5));
    setLunchStart(rule.break_start_time?.slice(0, 5) ?? "");
    setLunchEnd(rule.break_end_time?.slice(0, 5) ?? "");
    setSlotDuration(rule.slot_duration_minutes);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleRuleStatus = async (rule: AvailabilityRule) => {
    try {
      await updateAvailabilityRuleStatus(rule.id, !rule.is_active);
      toast.success(`Availability rule ${rule.is_active ? "deactivated" : "activated"}.`);
      await loadRules();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update rule status.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">{editingRuleId !== null ? "Edit availability rule" : "Create availability"}</h3>
            <p className="mt-1 text-sm text-muted-foreground">Set the date range and recurring working hours for the clinic.</p>
          </div>
          {editingRuleId !== null && (
            <Button type="button" variant="outline" className="rounded-full" onClick={resetForm}>Cancel edit</Button>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="availability-start-date">Starting date</Label>
            <Input id="availability-start-date" type="date" value={startDate} min={today} onChange={(e) => setStartDate(e.target.value)} className="mt-2 rounded-xl" />
          </div>
          <div>
            <Label htmlFor="availability-end-date">Ending date</Label>
            <Input id="availability-end-date" type="date" value={endDate} min={startDate || today} onChange={(e) => setEndDate(e.target.value)} className="mt-2 rounded-xl" />
          </div>
        </div>

        <div className="mt-5">
          <h4 className="text-sm font-semibold">Working days</h4>
          <div className="mt-3 flex flex-wrap gap-2">
            {WEEKDAY_OPTIONS.map((day) => {
              const selected = days.includes(day.value);
              return (
                <button key={day.value} type="button" aria-pressed={selected}
                  onClick={() => setDays((current) => selected ? current.filter((item) => item !== day.value) : [...current, day.value])}
                  className={`rounded-full border px-4 py-2 text-sm transition ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-secondary"}`}>
                  {day.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border p-4">
            <h4 className="font-semibold">Hours & slots</h4>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TimeField label="Start" value={startTime} onChange={setStartTime} />
              <TimeField label="End" value={endTime} onChange={setEndTime} />
              <TimeField label="Lunch start" value={lunchStart} onChange={setLunchStart} />
              <TimeField label="Lunch end" value={lunchEnd} onChange={setLunchEnd} />
            </div>
            <div className="mt-4">
              <Label htmlFor="availability-slot-duration">Slot duration (minutes)</Label>
              <Input id="availability-slot-duration" type="number" min="1" max="480" value={slotDuration} onChange={(e) => setSlotDuration(Number(e.target.value))} className="mt-2 rounded-xl" />
            </div>
            <Button className="mt-5 rounded-full" onClick={saveRule} disabled={saving}>
              {saving ? "Saving..." : editingRuleId !== null ? "Update availability" : "Save availability"}
            </Button>
          </div>

          <div className="rounded-2xl border border-border p-4">
            <h4 className="font-semibold">Block holidays</h4>
            <p className="mt-1 text-sm text-muted-foreground">Add dates when the clinic is closed.</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Input type="date" className="min-w-0 rounded-xl" />
              <Button variant="outline" className="rounded-full" onClick={() => toast.info("Holiday integration will be connected separately.")}>Add</Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Holiday management is not connected in this availability integration.</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Existing availability rules</h3>
            <p className="mt-1 text-sm text-muted-foreground">Manage the clinic's saved date ranges and working hours.</p>
          </div>
          <Badge variant="secondary">{rules.length} rules</Badge>
        </div>

        {loadingRules ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading availability rules...</p>
        ) : rules.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-border px-4 py-10 text-center">
            <CalendarCheck className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-medium">No availability rules found</p>
            <p className="mt-1 text-sm text-muted-foreground">Create your first rule above.</p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="flex flex-col gap-4 rounded-2xl border border-border p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{displayRuleDate(rule.start_date)} – {displayRuleDate(rule.end_date)}</p>
                    <Badge variant={rule.is_active ? "default" : "secondary"}>{rule.is_active ? "Active" : "Inactive"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {rule.weekdays.map((value) => WEEKDAY_OPTIONS.find((day) => day.value === value)?.label ?? value).join(", ")} · {rule.start_time.slice(0, 5)}–{rule.end_time.slice(0, 5)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Lunch: {rule.break_start_time?.slice(0, 5) ?? "—"}–{rule.break_end_time?.slice(0, 5) ?? "—"} · {rule.slot_duration_minutes}-minute slots
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button type="button" variant="outline" className="rounded-full" onClick={() => editRule(rule)}>
                    <Pencil className="mr-2 size-4" />Edit
                  </Button>
                  <Button type="button" variant="outline" className="rounded-full" onClick={() => toggleRuleStatus(rule)}>
                    {rule.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        {generatingRuleId !== null && <p className="mt-3 text-xs text-muted-foreground">Generating slots for rule #{generatingRuleId}...</p>}
      </div>
    </div>
  );
}

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input type="time" value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 rounded-xl" />
    </div>
  );
}

/*----------- PAIN CONDITION MANAGEMENT ----------*/

function PainConditionsPanel() {
  const [conditions, setConditions] = useState<PainCondition[]>([]);
  const [loadingConditions, setLoadingConditions] = useState(true);
  const [savingCondition, setSavingCondition] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [deleteTarget, setDeleteTarget] =
    useState<PainCondition | null>(null);

  const loadConditions = useCallback(async () => {
    setLoadingConditions(true);

    try {
      const data = await getAdminPainConditions();
      setConditions(data);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load pain conditions."
      );
    } finally {
      setLoadingConditions(false);
    }
  }, []);

  useEffect(() => {
    void loadConditions();
  }, [loadConditions]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDisplayOrder(0);
  };

  const beginEdit = (condition: PainCondition) => {
    setEditingId(condition.id);
    setName(condition.name);
    setDisplayOrder(condition.display_order);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveCondition = async () => {
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      toast.error("Enter a condition name with at least 2 characters.");
      return;
    }

    if (
      !Number.isInteger(displayOrder) ||
      displayOrder < 0
    ) {
      toast.error("Display order must be a non-negative whole number.");
      return;
    }

    setSavingCondition(true);

    try {
      const payload = {
        name: trimmedName,
        display_order: displayOrder,
      };

      if (editingId !== null) {
        await updatePainCondition(editingId, payload);
        toast.success("Pain condition updated.");
      } else {
        await createPainCondition(payload);
        toast.success("Pain condition added.");
      }

      resetForm();
      await loadConditions();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save pain condition."
      );
    } finally {
      setSavingCondition(false);
    }
  };

  const toggleActive = async (condition: PainCondition) => {
    try {
      await updatePainConditionStatus(
        condition.id,
        !condition.is_active
      );

      toast.success(
        condition.is_active
          ? "Pain condition deactivated."
          : "Pain condition activated."
      );

      await loadConditions();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update status."
      );
    }
  };

  const removeCondition = async () => {
    if (!deleteTarget) return;

    setDeletingId(deleteTarget.id);

    try {
      await deletePainCondition(deleteTarget.id);

      toast.success("Pain condition deleted.");
      setDeleteTarget(null);

      await loadConditions();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete pain condition."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* Add / Edit Form */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">
              Pain conditions
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage the conditions customers can select while
              requesting an appointment.
            </p>
          </div>

          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => void loadConditions()}
            disabled={loadingConditions}
          >
            Refresh list
          </Button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_150px_auto_auto] sm:items-end">

          <div>
            <Label htmlFor="pain-condition-name">
              Condition name
            </Label>

            <Input
              id="pain-condition-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Lower Back Pain"
              maxLength={100}
              className="mt-2 rounded-xl"
            />
          </div>

          <div>
            <Label htmlFor="pain-condition-order">
              Display order
            </Label>

            <Input
              id="pain-condition-order"
              type="number"
              min="0"
              step="1"
              value={displayOrder}
              onChange={(e) =>
                setDisplayOrder(Number(e.target.value))
              }
              className="mt-2 rounded-xl"
            />
          </div>

          <Button
            className="rounded-full"
            onClick={() => void saveCondition()}
            disabled={savingCondition}
          >
            {savingCondition
              ? "Saving..."
              : editingId !== null
                ? "Update condition"
                : "Add condition"}
          </Button>

          {editingId !== null && (
            <Button
              variant="ghost"
              className="rounded-full"
              onClick={resetForm}
              disabled={savingCondition}
            >
              Cancel edit
            </Button>
          )}
        </div>
      </div>

      {/* Conditions List */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">

        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">
              All pain conditions
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Active conditions appear in the customer booking form.
            </p>
          </div>

          <Badge variant="secondary">
            {conditions.length} total
          </Badge>
        </div>

        {loadingConditions ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Loading pain conditions...
          </p>
        ) : conditions.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No pain conditions have been added yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-border">

            {conditions.map((condition) => (
              <div
                key={condition.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0">
                  <div className="font-medium">
                    {condition.name}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      Display order: {condition.display_order}
                    </span>

                    <Badge
                      variant={
                        condition.is_active
                          ? "default"
                          : "secondary"
                      }
                    >
                      {condition.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">

                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => beginEdit(condition)}
                  >
                    <Pencil className="mr-1 size-3.5" />
                    Edit
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => void toggleActive(condition)}
                  >
                    {condition.is_active
                      ? "Deactivate"
                      : "Activate"}
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    className="rounded-full"
                    onClick={() => setDeleteTarget(condition)}
                  >
                    <Trash2 className="mr-1 size-3.5" />
                    Delete
                  </Button>

                </div>
              </div>
            ))}

          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && deletingId === null) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialogContent>

          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete this pain condition?
            </AlertDialogTitle>

            <AlertDialogDescription>
              {deleteTarget
                ? `“${deleteTarget.name}” will be permanently deleted if it has never been used in a booking. Conditions linked to existing bookings are protected; deactivate those instead.`
                : "This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingId !== null}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void removeCondition();
              }}
              disabled={deletingId !== null}
            >
              {deletingId !== null
                ? "Deleting..."
                : "Delete condition"}
            </AlertDialogAction>
          </AlertDialogFooter>

        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}


/* ---------- SETTINGS ---------- */
function SettingsPanel() {
  const [info, setInfo] = useState({
    name: clinic.name, phone: clinic.phone, email: clinic.email, address: clinic.address,
  });
  const [policy, setPolicy] = useState({ cancellation: "Free cancellation up to 4 hours before appointment.", approvalRequired: true, popupEnabled: false });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-3">
        <h3 className="text-lg font-semibold">Clinic information</h3>
        <Field label="Clinic name" value={info.name} onChange={(v) => setInfo({ ...info, name: v })} />
        <Field label="Contact number" value={info.phone} onChange={(v) => setInfo({ ...info, phone: v })} />
        <Field label="Email" value={info.email} onChange={(v) => setInfo({ ...info, email: v })} />
        <div>
          <Label>Address</Label>
          <textarea value={info.address} onChange={(e) => setInfo({ ...info, address: e.target.value })} className="mt-2 min-h-20 w-full rounded-xl border border-input bg-background p-3 text-sm" />
        </div>
        <Button className="rounded-full" onClick={() => toast.success("Clinic info saved")}>Save</Button>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-4">
        <h3 className="text-lg font-semibold">Policies & popups</h3>
        <div>
          <Label>Cancellation policy</Label>
          <textarea value={policy.cancellation} onChange={(e) => setPolicy({ ...policy, cancellation: e.target.value })} className="mt-2 min-h-24 w-full rounded-xl border border-input bg-background p-3 text-sm" />
        </div>
        <ToggleRow label="Appointment approval required" desc="New bookings need admin approval before confirmation." value={policy.approvalRequired} onChange={(v) => setPolicy({ ...policy, approvalRequired: v })} />
        <ToggleRow label="Promotional popup" desc="Show a promotional popup when visitors land on the site." value={policy.popupEnabled} onChange={(v) => setPolicy({ ...policy, popupEnabled: v })} />
        {policy.popupEnabled && (
          <div className="rounded-2xl border border-dashed border-border p-4 space-y-3">
            <Field label="Popup title" value="Monsoon Wellness Offer" onChange={() => {}} />
            <Field label="Description" value="10% off all specialized services this July" onChange={() => {}} />
            <Field label="Expiry" value="2026-07-31" onChange={() => {}} />
          </div>
        )}
        <Button className="rounded-full" onClick={() => toast.success("Policies updated")}>Save policies</Button>
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-border p-4">
      <div>
        <div className="font-medium">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
      </div>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 rounded-xl" />
    </div>
  );
}
