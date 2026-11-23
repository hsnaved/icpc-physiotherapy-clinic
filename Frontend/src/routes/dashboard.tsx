import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuth } from "@/lib/auth";
import { useEffect, useMemo, useState } from "react";
import { useBookings, updateBookingStatus } from "@/lib/bookings-store";
import type { Booking } from "@/lib/mock-data";
import { CalendarClock, CheckCircle2, XCircle, ArrowRight, Sparkles } from "lucide-react";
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

function DashboardPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("Upcoming");
  const { bookings: allBookings } = useBookings();
  const bookings = useMemo(
    () => allBookings.filter((b) => b.customerId === user?.id),
    [allBookings, user?.id],
  );

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  const buckets = useMemo(() => ({
    Upcoming: bookings.filter((b) => ["Pending", "Approved"].includes(b.status)),
    Completed: bookings.filter((b) => b.status === "Completed"),
    Cancelled: bookings.filter((b) => b.status === "Cancelled" || b.status === "No Show"),
  }), [bookings]);

  const cancel = (id: string) => {
    updateBookingStatus(id, "Cancelled");
    toast.success("Appointment cancelled");
  };

  if (!user) return null;

  const cards: { label: Tab; count: number; icon: React.ComponentType<{ className?: string }>; tint: string }[] = [
    { label: "Upcoming", count: buckets.Upcoming.length, icon: CalendarClock, tint: "bg-primary-soft text-primary" },
    { label: "Completed", count: buckets.Completed.length, icon: CheckCircle2, tint: "bg-mint text-mint-foreground" },
    { label: "Cancelled", count: buckets.Cancelled.length, icon: XCircle, tint: "bg-secondary text-muted-foreground" },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 md:px-8 py-12">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary font-semibold">Patient Dashboard</div>
            <h1 className="mt-2 text-4xl md:text-5xl font-display">
              Hello, <span className="italic text-primary">{user.name.split(" ")[0]}</span>
            </h1>
            <p className="mt-2 text-muted-foreground">Manage your appointments and recovery in one place.</p>
          </div>
          <Button asChild size="lg" className="rounded-full">
            <Link to="/book"><Sparkles className="size-4" /> Book new appointment</Link>
          </Button>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <button
              key={c.label}
              onClick={() => setTab(c.label)}
              className={`text-left rounded-3xl border p-6 shadow-soft transition hover:-translate-y-1 ${
                tab === c.label ? "border-primary bg-card" : "border-border bg-card"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`grid size-11 place-items-center rounded-2xl ${c.tint}`}>
                  <c.icon className="size-5" />
                </div>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
              <div className="mt-6 text-4xl font-display">{c.count}</div>
              <div className="mt-1 text-sm text-muted-foreground">{c.label} appointments</div>
            </button>
          ))}
        </div>

        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{tab} appointments</h2>
            <div className="text-sm text-muted-foreground">{buckets[tab].length} total</div>
          </div>
          {buckets[tab].length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-12 text-center">
              <div className="text-muted-foreground">No {tab.toLowerCase()} appointments.</div>
            </div>
          ) : (
            <div className="rounded-3xl border border-border overflow-hidden bg-card">
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="text-left px-5 py-3">Condition</th>
                    <th className="text-left px-5 py-3">Notes</th>
                    <th className="text-left px-5 py-3">Date & time</th>
                    <th className="text-left px-5 py-3">Status</th>
                    <th className="text-right px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {buckets[tab].map((b) => {
                    return (
                      <tr key={b.id} className="border-t border-border">
                        <td className="px-5 py-4 font-medium">
                          {b.condition === "Others" ? b.otherCondition || "Others" : b.condition ?? "—"}
                        </td>
                        <td className="px-5 py-4 text-muted-foreground max-w-xs truncate">{b.notes || "—"}</td>
                        <td className="px-5 py-4 text-muted-foreground">{b.date} • {b.time}</td>
                        <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                        <td className="px-5 py-4 text-right">
                          {tab === "Upcoming" ? (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="rounded-full">Cancel</Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Cancel appointment?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Cancellations within 4 hours of the appointment may incur a fee per our policy.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => cancel(b.id)}>Yes, cancel</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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

export function StatusBadge({ status }: { status: Booking["status"] }) {
  const map: Record<Booking["status"], string> = {
    Pending: "bg-amber-100 text-amber-800 border-amber-200",
    Approved: "bg-primary-soft text-primary border-primary/20",
    Completed: "bg-mint text-mint-foreground border-transparent",
    Cancelled: "bg-secondary text-muted-foreground border-border",
    "No Show": "bg-secondary text-muted-foreground border-border",
  };
  return <Badge className={`rounded-full border ${map[status]}`}>{status}</Badge>;
}
