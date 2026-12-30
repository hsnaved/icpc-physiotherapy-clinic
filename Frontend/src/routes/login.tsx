import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";
import { z } from "zod";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  component: LoginPage,
  head: () => ({ meta: [{ title: "Login — IndoCanadian Physiotherapy" }] }),
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const u = await login(email, password);

      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);

      if (u.role === "admin") {
        navigate({ to: "/admin-booking" });
      } else if (redirect && redirect !== "/admin-booking") {
        navigate({ to: redirect });
      } else {
        navigate({ to: "/" });
}
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again."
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
            Welcome back to your <span className="italic text-primary">recovery journey.</span>
          </div>
          <p className="mt-4 max-w-md text-muted-foreground">
            Access your bookings, therapy plans and progress in one place.
          </p>
        </div>
        <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} IndoCanadian Physiotherapy</div>
      </aside>

      <main className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
          <h1 className="mt-6 text-3xl font-display">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Hey <span className="font-medium text-foreground">User</span> Sign in to access your account and manage your appointments.
          </p>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 rounded-xl" placeholder="you@email.com" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-xs text-primary hover:underline">Forgot?</a>
              </div>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 rounded-xl" placeholder="••••••••" />
            </div>
            <Button type="submit" disabled={loading} className="w-full rounded-full h-11">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <div className="my-6 relative"><div className="absolute inset-x-0 top-1/2 h-px bg-border" /><span className="relative bg-background px-3 text-xs text-muted-foreground mx-auto block w-fit">or</span></div>
          <Button variant="outline" className="w-full rounded-full h-11" onClick={() => toast.info("Google sign-in coming soon")}>
            Continue with Google
          </Button>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here? <Link to="/signup" className="text-primary font-medium hover:underline">Create an account</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
