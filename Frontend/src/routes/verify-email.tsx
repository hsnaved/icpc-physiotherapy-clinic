
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api";

type VerificationResponse = {
  message: string;
};

export const Route = createFileRoute("/verify-email")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: typeof search.email === "string" ? search.email : "",
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { email } = Route.useSearch();
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email address is missing. Please sign up again.");
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      toast.error("Please enter the 6-digit verification code.");
      return;
    }

    setVerifying(true);

    try {
      const result = await apiRequest<VerificationResponse>(
        "/auth/verify-email",
        {
          method: "POST",
          body: JSON.stringify({
            email,
            code,
          }),
        }
      );

      toast.success(result.message || "Email verified successfully!");

      navigate({ to: "/login" });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Email verification failed."
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error("Email address is missing.");
      return;
    }

    setResending(true);

    try {
      const result = await apiRequest<VerificationResponse>(
        "/auth/resend-verification",
        {
          method: "POST",
          body: JSON.stringify({ email }),
        }
      );

      toast.success(
        result.message || "If eligible, a new verification code has been sent."
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to resend verification code."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link
          to="/signup"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to signup
        </Link>

        <div className="mt-8 rounded-2xl border bg-card p-8 shadow-sm">
          <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-primary/10">
            <Mail className="size-7 text-primary" />
          </div>

          <h1 className="text-center text-2xl font-display">
            Verify your email
          </h1>

          <p className="mt-3 text-center text-sm text-muted-foreground">
            We've sent a 6-digit verification code to:
          </p>

          <p className="mt-1 text-center text-sm font-semibold break-all">
            {email || "Email not provided"}
          </p>

          <form onSubmit={handleVerify} className="mt-8 space-y-5">
            <div>
              <Label htmlFor="verification-code">
                Verification code
              </Label>

              <Input
                id="verification-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter 6-digit code"
                required
                maxLength={6}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="mt-2 rounded-xl text-center text-xl tracking-[0.4em]"
              />
            </div>

            <Button
              type="submit"
              disabled={verifying || code.length !== 6 || !email}
              className="h-11 w-full rounded-full"
            >
              {verifying ? "Verifying..." : "Verify email"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Didn't receive the code?
            </p>

            <Button
              type="button"
              variant="link"
              disabled={resending || !email}
              onClick={handleResend}
              className="mt-1"
            >
              {resending ? "Sending..." : "Resend verification code"}
            </Button>
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            The verification code expires after 10 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
