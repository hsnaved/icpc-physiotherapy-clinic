import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  cancelMyBooking,
  getMyBookings,
  getMyBookingSummary,
  type BookingStatus,
  type BookingSummary,
  type CustomerBooking,
} from "@/lib/customer-booking-api";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CalendarClock, CheckCircle2, XCircle, ArrowRight, Sparkles, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({ meta: [{ title: "My Dashboard — IndoCanadian Physiotherapy" }, { name: "robots", content: "noindex" }] }),
});

type Tab = "Upcoming" | "Completed" | "Cancelled";

const formatAppointment = (value: string) => {
  const date = new Date(value);
  return `${date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · ${date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}`;
};

function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("Upcoming");
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [summary, setSummary] = useState<BookingSummary>({ upcoming: 0, completed: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/login" });
  }, [user, authLoading, navigate]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingResponse, summaryResponse] = await Promise.all([
        getMyBookings("all"),
        getMyBookingSummary(),
      ]);
      setBookings(bookingResponse.items);
      setSummary(summaryResponse);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load your appointments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) void loadDashboard();
  }, [user, loadDashboard]);

  const buckets = useMemo(() => {
    const now = Date.now();
    return {
      Upcoming: bookings.filter((booking) =>
        ["PENDING", "BOOKED"].includes(booking.status) && new Date(booking.appointment_start).getTime() >= now,
      ),
      Completed: bookings.filter((booking) => booking.status === "COMPLETED"),
      Cancelled: bookings.filter((booking) => ["CANCELLED", "REJECTED", "NO_SHOW"].includes(booking.status)),
    } satisfies Record<Tab, CustomerBooking[]>;
  }, [bookings]);

  const cancel = async (bookingId: number) => {
    setCancellingId(bookingId);
    try {
      await cancelMyBooking(bookingId, "Cancelled by patient");
      toast.success("Appointment cancellation requested successfully");
      await loadDashboard();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to cancel this appointment");
    } finally {
      setCancellingId(null);
    }
  };

  if (authLoading || !user) return null;

  const cards = [
    { label: "Upcoming" as const, count: summary.upcoming, icon: CalendarClock, tint: "bg-primary-soft text-primary" },
    { label: "Completed" as const, count: summary.completed, icon: CheckCircle2, tint: "bg-mint text-mint-foreground" },
    { label: "Cancelled" as const, count: summary.cancelled, icon: XCircle, tint: "bg-secondary text-muted-foreground" },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 md:px-8 py-12">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary font-semibold">Patient Dashboard</div>
            <h1 className="mt-2 text-4xl md:text-5xl font-display">Hello, <span className="italic text-primary">{user.name.split(" ")[0]}</span></h1>
            <p className="mt-2 text-muted-foreground">Manage your appointments and recovery in one place.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="lg" className="rounded-full" onClick={() => void loadDashboard()} disabled={loading}><RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
            <Button asChild size="lg" className="rounded-full"><Link to="/book"><Sparkles className="size-4" /> Book new appointment</Link></Button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <button key={card.label} onClick={() => setTab(card.label)} className={`text-left rounded-3xl border p-6 shadow-soft transition hover:-translate-y-1 ${tab === card.label ? "border-primary bg-card" : "border-border bg-card"}`}>
              <div className="flex items-center justify-between"><div className={`grid size-11 place-items-center rounded-2xl ${card.tint}`}><card.icon className="size-5" /></div><ArrowRight className="size-4 text-muted-foreground" /></div>
              <div className="mt-6 text-4xl font-display">{loading ? "—" : card.count}</div>
              <div className="mt-1 text-sm text-muted-foreground">{card.label} appointments</div>
            </button>
          ))}
        </div>

        <div className="mt-10">
          <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">{tab} appointments</h2><div className="text-sm text-muted-foreground">{loading ? "Loading…" : `${buckets[tab].length} shown`}</div></div>
          {loading ? (
            <div className="rounded-3xl border border-border p-12 text-center text-muted-foreground"><Loader2 className="mx-auto mb-3 size-6 animate-spin" />Loading your appointments…</div>
          ) : buckets[tab].length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center"><div className="text-muted-foreground">No {tab.toLowerCase()} appointments.</div>{tab === "Upcoming" && <Button asChild className="mt-4 rounded-full"><Link to="/book">Book an appointment</Link></Button>}</div>
          ) : (
            <div className="rounded-3xl border border-border overflow-x-auto bg-card">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-widest text-muted-foreground"><tr><th className="text-left px-5 py-3">Condition</th><th className="text-left px-5 py-3">Notes</th><th className="text-left px-5 py-3">Date & time</th><th className="text-left px-5 py-3">Status</th><th className="text-right px-5 py-3">Action</th></tr></thead>
                <tbody>
                  {buckets[tab].map((booking) => (
                    <tr key={booking.id} className="border-t border-border">
                      <td className="px-5 py-4 font-medium">{booking.pain_condition_name.toLowerCase() === "others" ? booking.other_pain_description || "Others" : booking.pain_condition_name}</td>
                      <td className="px-5 py-4 text-muted-foreground max-w-xs truncate">{booking.notes || "—"}</td>
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">{formatAppointment(booking.appointment_start)}</td>
                      <td className="px-5 py-4"><StatusBadge status={booking.status} /></td>
                      <td className="px-5 py-4 text-right">
                        {tab === "Upcoming" && ["PENDING", "BOOKED"].includes(booking.status) ? (
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="sm" className="rounded-full" disabled={cancellingId === booking.id}>{cancellingId === booking.id ? <Loader2 className="size-4 animate-spin" /> : "Cancel"}</Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Cancel appointment?</AlertDialogTitle><AlertDialogDescription>This will send a cancellation request to the clinic. Cancellation rules configured by the clinic may apply.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Keep it</AlertDialogCancel><AlertDialogAction onClick={() => void cancel(booking.id)}>Yes, cancel</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        ) : <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const labels: Record<BookingStatus, string> = {
    PENDING: "Pending approval",
    BOOKED: "Confirmed",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed",
    NO_SHOW: "No show",
  };
  const styles: Record<BookingStatus, string> = {
    PENDING: "bg-amber-100 text-amber-800 border-amber-200",
    BOOKED: "bg-primary-soft text-primary border-primary/20",
    REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
    CANCELLED: "bg-secondary text-muted-foreground border-border",
    COMPLETED: "bg-mint text-mint-foreground border-transparent",
    NO_SHOW: "bg-secondary text-muted-foreground border-border",
  };
  return <Badge className={`rounded-full border ${styles[status]}`}>{labels[status]}</Badge>;
}
