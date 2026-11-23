import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Profile — IndoCanadian Physiotherapy" }, { name: "robots", content: "noindex" }] }),
});

function ProfilePage() {
  const { user, updateProfile, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", age: 30, gender: "Female" as "Male" | "Female" | "Other" });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
    if (user) setForm({
      name: user.name,
      email: user.email,
      phone: user.phone ?? "",
      age: user.age ?? 30,
      gender: user.gender ?? "Female",
    });
  }, [user, loading, navigate]);

  if (!user) return null;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    toast.success("Profile updated");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 md:px-8 py-12">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link> / Profile
        </div>
        <h1 className="mt-3 text-4xl font-display">Profile settings</h1>
        <p className="mt-2 text-muted-foreground">Keep your details up to date for smoother booking.</p>

        <form onSubmit={save} className="mt-10 grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <div>
            <Label>Full name</Label>
            <Input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-2 rounded-xl" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="mt-2 rounded-xl" />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="mt-2 rounded-xl" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Age</Label>
              <Input type="number" value={form.age} onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) }))} className="mt-2 rounded-xl" />
            </div>
            <div>
              <Label>Gender</Label>
              <select
                value={form.gender}
                onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value as typeof f.gender }))}
                className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
          </div>
          <div className="pt-2 flex gap-3">
            <Button type="submit" className="rounded-full">Save changes</Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => toast.info("Password reset link sent (demo)")}>
              Change password
            </Button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
