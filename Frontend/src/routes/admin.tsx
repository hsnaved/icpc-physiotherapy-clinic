import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/lib/auth";
import { useEffect, useMemo, useState } from "react";
import {
  customersSeed, doctors as docSeed, services as svcSeed,
  availability, clinic,
} from "@/lib/mock-data";
import type { Booking, Doctor, Service, Customer } from "@/lib/mock-data";
import { useBookings, updateBookingStatus } from "@/lib/bookings-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  LayoutDashboard, Users, Stethoscope, Sparkles, CalendarCheck,
  ClipboardList, Settings2, CheckCircle2, XCircle, Search, Download, Plus, Pencil,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "./dashboard";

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

  const { bookings } = useBookings();
  const [customers, setCustomers] = useState<Customer[]>(customersSeed);
  const [doctors, setDoctors] = useState<Doctor[]>(docSeed);
  const [services, setServices] = useState<Service[]>(svcSeed);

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
            <TT value="settings" icon={Settings2}>Settings</TT>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <Overview bookings={bookings} customers={customers} doctors={doctors} services={services} />
          </TabsContent>
          <TabsContent value="bookings" className="mt-6">
            <BookingsPanel bookings={bookings} />
          </TabsContent>
          <TabsContent value="customers" className="mt-6">
            <CustomersPanel customers={customers} setCustomers={setCustomers} bookings={bookings} />
          </TabsContent>
          <TabsContent value="doctors" className="mt-6">
            <DoctorsPanel doctors={doctors} setDoctors={setDoctors} />
          </TabsContent>
          <TabsContent value="services" className="mt-6">
            <ServicesPanel services={services} setServices={setServices} doctors={doctors} />
          </TabsContent>
          <TabsContent value="availability" className="mt-6">
            <AvailabilityPanel />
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

/* ---------- OVERVIEW ---------- */
function Overview({ bookings, customers, doctors, services }: { bookings: Booking[]; customers: Customer[]; doctors: Doctor[]; services: Service[] }) {
  const today = new Date().toISOString().slice(0, 10);
  const stats = [
    { label: "Today's Appointments", value: bookings.filter((b) => b.date === today).length, tint: "bg-primary-soft text-primary" },
    { label: "Pending Bookings", value: bookings.filter((b) => b.status === "Pending").length, tint: "bg-amber-100 text-amber-800" },
    { label: "Approved Bookings", value: bookings.filter((b) => b.status === "Approved").length, tint: "bg-mint text-mint-foreground" },
    { label: "Completed", value: bookings.filter((b) => b.status === "Completed").length, tint: "bg-secondary text-foreground" },
    { label: "Cancelled", value: bookings.filter((b) => b.status === "Cancelled").length, tint: "bg-secondary text-muted-foreground" },
    { label: "Total Customers", value: customers.length, tint: "bg-primary-soft text-primary" },
    { label: "Total Doctors", value: doctors.filter((d) => d.active).length, tint: "bg-mint text-mint-foreground" },
    { label: "Total Services", value: services.filter((s) => s.active).length, tint: "bg-primary-soft text-primary" },
  ];
  const recent = [...bookings].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
            <div className={`inline-grid size-10 place-items-center rounded-xl ${s.tint}`}>
              <TrendingUp className="size-5" />
            </div>
            <div className="mt-5 text-3xl font-display">{s.value}</div>
            <div className="mt-1 text-xs text-muted-foreground uppercase tracking-widest">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <h3 className="text-lg font-semibold">Recent bookings</h3>
        <div className="mt-4 divide-y divide-border">
          {recent.map((b) => {
            const c = customersSeed.find((x) => x.id === b.customerId);
            return (
              <div key={b.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{b.customerName ?? c?.name} — {b.condition === "Others" ? b.otherCondition || "Others" : b.condition ?? "Consultation"}</div>
                  <div className="text-xs text-muted-foreground">{b.date} • {b.time}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- BOOKINGS ---------- */
function BookingsPanel({ bookings }: { bookings: Booking[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Booking["status"] | "All">("All");
  const filtered = bookings.filter((b) => {
    const c = customersSeed.find((x) => x.id === b.customerId);
    const hit = !q || [b.customerName, c?.name, b.condition, b.date].join(" ").toLowerCase().includes(q.toLowerCase());
    const fit = filter === "All" || b.status === filter;
    return hit && fit;
  });
  const update = (id: string, status: Booking["status"]) => {
    updateBookingStatus(id, status);
    toast.success(status === "Approved" ? "Booking approved — now Booked" : `Booking ${status.toLowerCase()}`);
  };
  const stats = ["Pending", "Approved", "Completed", "Cancelled", "No Show"] as const;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatChip label="Total" value={bookings.length} active={filter === "All"} onClick={() => setFilter("All")} />
        {stats.map((s) => (
          <StatChip key={s} label={s} value={bookings.filter((b) => b.status === s).length} active={filter === s} onClick={() => setFilter(s)} />
        ))}
      </div>

      <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Search by name, service, date" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 rounded-full" />
          </div>
          <Button variant="outline" className="rounded-full" onClick={() => toast.info("Excel export coming soon")}>
            <Download className="size-4" /> Export
          </Button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="text-left px-2 py-3">Customer</th>
                <th className="text-left px-2 py-3">Condition</th>
                <th className="text-left px-2 py-3">Referral / Notes</th>
                <th className="text-left px-2 py-3">Date</th>
                <th className="text-left px-2 py-3">Status</th>
                <th className="text-right px-2 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const c = customersSeed.find((x) => x.id === b.customerId);
                return (
                  <tr key={b.id} className="border-t border-border">
                    <td className="px-2 py-3 font-medium">{b.customerName ?? c?.name}</td>
                    <td className="px-2 py-3">{b.condition === "Others" ? b.otherCondition || "Others" : b.condition ?? "—"}</td>
                    <td className="px-2 py-3 text-muted-foreground max-w-xs truncate">
                      {[b.referral, b.notes].filter(Boolean).join(" • ") || "—"}
                    </td>
                    <td className="px-2 py-3 text-muted-foreground">{b.date} • {b.time}</td>
                    <td className="px-2 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-2 py-3 text-right space-x-1">
                      {b.status === "Pending" && (
                        <>
                          <Button size="sm" variant="ghost" className="rounded-full text-primary" onClick={() => update(b.id, "Approved")}><CheckCircle2 className="size-4" /></Button>
                          <Button size="sm" variant="ghost" className="rounded-full text-destructive" onClick={() => update(b.id, "Cancelled")}><XCircle className="size-4" /></Button>
                        </>
                      )}
                      {b.status === "Approved" && (
                        <>
                          <Button size="sm" variant="ghost" className="rounded-full" onClick={() => update(b.id, "Completed")}>Complete</Button>
                          <Button size="sm" variant="ghost" className="rounded-full" onClick={() => update(b.id, "No Show")}>No show</Button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatChip({ label, value, active, onClick }: { label: string; value: number; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`text-left rounded-2xl border p-4 transition ${active ? "border-primary bg-card shadow-soft" : "border-border bg-card hover:border-primary/40"}`}>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-display">{value}</div>
    </button>
  );
}

/* ---------- CUSTOMERS ---------- */
function CustomersPanel({ customers, setCustomers, bookings }: { customers: Customer[]; setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>; bookings: Booking[] }) {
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
                <td className="px-2 py-3">{bookings.filter((b) => b.customerId === c.id).length}</td>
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
function DoctorsPanel({ doctors, setDoctors }: { doctors: Doctor[]; setDoctors: React.Dispatch<React.SetStateAction<Doctor[]>> }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState<Partial<Doctor>>({});

  const openNew = () => { setEditing(null); setForm({ active: true, image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400" }); setOpen(true); };
  const openEdit = (d: Doctor) => { setEditing(d); setForm(d); setOpen(true); };

  const save = () => {
    if (!form.name) { toast.error("Name required"); return; }
    if (editing) {
      setDoctors((prev) => prev.map((d) => (d.id === editing.id ? { ...d, ...form } as Doctor : d)));
      toast.success("Doctor updated");
    } else {
      const nd: Doctor = { id: crypto.randomUUID(), active: true, image: "", name: "", qualification: "", experience: "", specialization: "", ...form } as Doctor;
      setDoctors((prev) => [nd, ...prev]);
      toast.success("Doctor added");
    }
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="rounded-full" onClick={openNew}><Plus className="size-4" /> Add doctor</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.map((d) => (
          <div key={d.id} className="rounded-3xl border border-border bg-card p-5 shadow-soft flex gap-4">
            <img src={d.image} alt={d.name} className="size-20 rounded-2xl object-cover" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="font-semibold">{d.name}</div>
                <Badge className={d.active ? "bg-mint text-mint-foreground" : "bg-secondary text-muted-foreground"}>{d.active ? "Active" : "Off"}</Badge>
              </div>
              <div className="text-xs text-primary mt-1">{d.specialization}</div>
              <div className="text-xs text-muted-foreground mt-1">{d.qualification}</div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => openEdit(d)}><Pencil className="size-3.5" /> Edit</Button>
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => {
                  setDoctors((prev) => prev.map((x) => (x.id === d.id ? { ...x, active: !x.active } : x)));
                  toast.success(d.active ? "Deactivated" : "Activated");
                }}>{d.active ? "Deactivate" : "Activate"}</Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit doctor" : "Add doctor"}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <Field label="Name" value={form.name ?? ""} onChange={(v) => setForm({ ...form, name: v })} />
            <Field label="Qualification" value={form.qualification ?? ""} onChange={(v) => setForm({ ...form, qualification: v })} />
            <Field label="Experience" value={form.experience ?? ""} onChange={(v) => setForm({ ...form, experience: v })} />
            <Field label="Specialization" value={form.specialization ?? ""} onChange={(v) => setForm({ ...form, specialization: v })} />
            <Field label="Image URL" value={form.image ?? ""} onChange={(v) => setForm({ ...form, image: v })} />
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="rounded-full" onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- SERVICES ---------- */
function ServicesPanel({ services, setServices, doctors }: { services: Service[]; setServices: React.Dispatch<React.SetStateAction<Service[]>>; doctors: Doctor[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<Partial<Service>>({});

  const openNew = () => { setEditing(null); setForm({ active: true, type: "General", price: 500, duration: "30 min", doctorId: doctors[0]?.id, image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600" }); setOpen(true); };
  const openEdit = (s: Service) => { setEditing(s); setForm(s); setOpen(true); };

  const save = () => {
    if (!form.name) { toast.error("Name required"); return; }
    if (editing) {
      setServices((prev) => prev.map((s) => (s.id === editing.id ? { ...s, ...form } as Service : s)));
      toast.success("Service updated");
    } else {
      const nd: Service = {
        id: crypto.randomUUID(), slug: (form.name ?? "svc").toLowerCase().replace(/\s+/g, "-"),
        name: "", type: "General", shortDescription: "", description: "", benefits: [],
        duration: "30 min", price: 500, doctorId: doctors[0].id, image: "", active: true, icon: "Activity",
        ...form,
      } as Service;
      setServices((prev) => [nd, ...prev]);
      toast.success("Service added");
    }
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="rounded-full" onClick={openNew}><Plus className="size-4" /> Add service</Button>
      </div>
      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-soft">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-widest text-muted-foreground bg-secondary/50">
            <tr>
              <th className="text-left px-4 py-3">Service</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Doctor</th>
              <th className="text-left px-4 py-3">Duration</th>
              <th className="text-left px-4 py-3">Price</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-right px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium">{s.name}</td>
                <td className="px-4 py-3">
                  <Badge className={s.type === "Specialized" ? "bg-primary text-primary-foreground" : "bg-mint text-mint-foreground"}>{s.type}</Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{doctors.find((d) => d.id === s.doctorId)?.name}</td>
                <td className="px-4 py-3">{s.duration}</td>
                <td className="px-4 py-3">₹{s.price}</td>
                <td className="px-4 py-3">
                  <Switch checked={s.active} onCheckedChange={(v) => {
                    setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, active: v } : x)));
                  }} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="ghost" className="rounded-full" onClick={() => openEdit(s)}><Pencil className="size-3.5" /> Edit</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit service" : "Add service"}</DialogTitle></DialogHeader>
          <div className="grid gap-3 max-h-[60vh] overflow-y-auto pr-1">
            <Field label="Name" value={form.name ?? ""} onChange={(v) => setForm({ ...form, name: v })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Service["type"] })} className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                  <option>General</option>
                  <option>Specialized</option>
                </select>
              </div>
              <div>
                <Label>Doctor</Label>
                <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <Field label="Short description" value={form.shortDescription ?? ""} onChange={(v) => setForm({ ...form, shortDescription: v })} />
            <div>
              <Label>Description</Label>
              <textarea value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2 min-h-24 w-full rounded-xl border border-input bg-background p-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Duration" value={form.duration ?? ""} onChange={(v) => setForm({ ...form, duration: v })} />
              <div>
                <Label>Price (₹)</Label>
                <Input type="number" value={form.price ?? 0} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="mt-2 rounded-xl" />
              </div>
            </div>
            <Field label="Image URL" value={form.image ?? ""} onChange={(v) => setForm({ ...form, image: v })} />
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="rounded-full" onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- AVAILABILITY ---------- */
function AvailabilityPanel() {
  const [days, setDays] = useState(availability.workingDays);
  const [start, setStart] = useState(availability.startTime);
  const [end, setEnd] = useState(availability.endTime);
  const [dur, setDur] = useState(availability.slotDuration);
  const [lunchStart, setLunchStart] = useState(availability.lunch.start);
  const [lunchEnd, setLunchEnd] = useState(availability.lunch.end);

  const allDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <h3 className="text-lg font-semibold">Working days</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {allDays.map((d) => {
            const on = days.includes(d);
            return (
              <button
                key={d}
                onClick={() => setDays((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
                className={`rounded-full px-4 py-2 text-sm border transition ${on ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border"}`}
              >{d}</button>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-4">
          <h3 className="text-lg font-semibold">Hours & slots</h3>
          <div className="grid grid-cols-2 gap-3">
            <TimeField label="Start" value={start} onChange={setStart} />
            <TimeField label="End" value={end} onChange={setEnd} />
            <TimeField label="Lunch start" value={lunchStart} onChange={setLunchStart} />
            <TimeField label="Lunch end" value={lunchEnd} onChange={setLunchEnd} />
          </div>
          <div>
            <Label>Slot duration (minutes)</Label>
            <Input type="number" value={dur} onChange={(e) => setDur(Number(e.target.value))} className="mt-2 rounded-xl" />
          </div>
          <Button className="rounded-full" onClick={() => toast.success("Availability saved")}>Save availability</Button>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h3 className="text-lg font-semibold">Block holidays</h3>
          <p className="mt-1 text-sm text-muted-foreground">Add dates when the clinic is closed.</p>
          <div className="mt-4 flex gap-2">
            <Input type="date" className="rounded-xl" />
            <Button variant="outline" className="rounded-full" onClick={() => toast.success("Holiday blocked")}>Add</Button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge className="bg-secondary text-muted-foreground">15 Aug 2026 — Independence Day</Badge>
            <Badge className="bg-secondary text-muted-foreground">2 Oct 2026 — Gandhi Jayanti</Badge>
          </div>
        </div>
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
