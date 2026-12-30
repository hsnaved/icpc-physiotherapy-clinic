import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  head: () => ({ meta: [{ title: "Create account — IndoCanadian Physiotherapy" }] }),
});

function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    age: 30,
    gender: "Female" as "Male" | "Female" | "Other",
  });
  const [loading, setLoading] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    const result = await signup(form);

    if (result.verification_email_sent) {
      toast.success("Account created. Check your email for the verification code.");
    } else {
      toast.warning(
        "Account created, but the verification email could not be sent. Please try resending the code."
      );
    }

    navigate({
          to: "/verify-email",
          search: { email: result.email },
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to create your account."
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <div className="min-h-screen bg-hero-gradient grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between p-10">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </div>
          <span className="font-semibold">IndoCanadian Physiotherapy</span>
        </Link>
        <div>
          <div className="text-5xl font-display leading-tight max-w-md">
            Start your <span className="italic text-primary">healing journey</span> today.
          </div>
          <p className="mt-4 max-w-md text-muted-foreground">
            Create an account to book appointments, track sessions and manage everything in one place.
          </p>
        </div>
        <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} IndoCanadian Physiotherapy</div>
      </aside>

      <main className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Back
          </Link>
          <h1 className="mt-6 text-3xl font-display">Create account</h1>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" required value={form.name} onChange={(e) => set("name", e.target.value)} className="mt-2 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className="mt-2 rounded-xl" />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" required value={form.phone} onChange={(e) => set("phone", e.target.value)} className="mt-2 rounded-xl" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input id="age" type="number" min={1} max={120} required value={form.age} onChange={(e) => set("age", Number(e.target.value))} className="mt-2 rounded-xl" />
              </div>
              <div>
                <Label>Gender</Label>
                <RadioGroup value={form.gender} onValueChange={(v) => set("gender", v as "Male" | "Female" | "Other")} className="mt-3 flex gap-3 text-sm">
                  {(["Female", "Male", "Other"] as const).map((g) => (
                    <label key={g} className="flex items-center gap-1.5 cursor-pointer">
                      <RadioGroupItem value={g} /> {g}
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={8} maxLength={128} value={form.password} onChange={(e) => set("password", e.target.value)} className="mt-2 rounded-xl" />
            </div>
            <Button type="submit" disabled={loading} className="w-full rounded-full h-11">
              {loading ? "Creating..." : "Create account"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
