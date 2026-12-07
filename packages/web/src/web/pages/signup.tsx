import * as React from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useSetupOwner, useSetupStatus } from "../queries/auth";
import { Button, Field, inputClass, ErrorText, Spinner, Skeleton } from "../components/ui/kit";
import AuthShell from "../components/auth-shell";

export default function SignupPage() {
  const status = useSetupStatus();
  const canCreateOwner = status.data?.needsSetup === true;
  const signIn = <Link to="/login" className="font-bold text-foreground underline underline-offset-4">Back to sign in</Link>;
  return (
    <AuthShell title="Owner sign up" description="First-time setup for a local FreetownPOS installation.">
      {status.isPending ? (
        <output aria-label="Checking setup availability" className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
          <Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" />
        </output>
      ) : status.isError ? (
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
          <p className="text-sm">Could not check whether owner setup is available.</p>
          <Button variant="outline" onClick={() => status.refetch()}>Try again</Button>
        </div>
      ) : (
        <SetupForm canCreateOwner={canCreateOwner} />
      )}
      <p className="mt-5 text-center text-sm">{signIn}</p>
    </AuthShell>
  );
}

function SetupForm({ canCreateOwner }: { canCreateOwner: boolean }) {
  const setup = useSetupOwner();
  const [, navigate] = useLocation();
  const [fullName, setFullName] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const busy = setup.isPending;
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = fullName.trim().length >= 2 && username.trim().length >= 3 && username.trim().length <= 32 && password.length >= 8 && password === confirm;

  return (
    <form
      className="rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canCreateOwner || busy || !valid) return;
        setup.mutate({ fullName: fullName.trim(), username: username.trim(), password }, {
          onSuccess: () => navigate("/sales", { replace: true }),
        });
      }}
    >
      {!canCreateOwner && (
        <div id="signup-preview-note" className="mb-4 rounded-lg border border-border bg-background px-4 py-3 text-sm">
          <p className="font-bold">Preview only</p>
          <p className="mt-1 text-muted-foreground">You can create an owner account only on a new local installation that doesn’t already have an owner.</p>
        </div>
      )}
      <fieldset disabled={!canCreateOwner} aria-describedby={canCreateOwner ? undefined : "signup-preview-note"} className="flex min-w-0 flex-col gap-4">
        <Field label="Full name">
          <input aria-label="Full name" className={inputClass} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </Field>
        <Field label="Username" hint="3–32 characters.">
          <input aria-label="Username" className={inputClass} autoComplete="username" maxLength={32} value={username} onChange={(e) => setUsername(e.target.value)} />
        </Field>
        <Field label="Password" hint="At least 8 characters.">
          <input
            aria-label="Password"
            className={inputClass}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Field label="Confirm password">
          <input
            aria-label="Confirm password"
            className={inputClass}
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </Field>
        {mismatch && <p className="text-[13px] text-danger">The passwords do not match.</p>}
        <ErrorText error={setup.error} />
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={!canCreateOwner || busy || !valid}>
          {busy ? (
            <>
              <Spinner /> Creating account
            </>
          ) : (
            <>
              Create owner account <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </fieldset>
    </form>
  );
}
