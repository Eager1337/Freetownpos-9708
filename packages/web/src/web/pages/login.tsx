import * as React from "react";
import { ArrowRight } from "lucide-react";
import { Link, Redirect } from "wouter";
import { useLogin, useMe, useSetupStatus } from "../queries/auth";
import { Button, Field, inputClass, ErrorText, Spinner } from "../components/ui/kit";
import AuthShell from "../components/auth-shell";
import { getToken } from "../lib/session";

export default function LoginPage() {
  const me = useMe();
  const status = useSetupStatus();
  if (getToken() && me.data) return <Redirect to="/sales" />;
  return (
    <AuthShell title="Sign in" description="Use your shop username and password.">
      <SignInForm />
      {status.data?.needsSetup ? (
        <p className="mt-5 text-center text-sm text-muted-foreground">
          Setting up this shop? <Link to="/signup" className="font-bold text-foreground underline underline-offset-4">Sign up as owner</Link>
        </p>
      ) : (
        <div className="mt-5 space-y-2 text-center text-sm text-muted-foreground">
          <p><Link to="/signup" className="font-bold text-foreground underline underline-offset-4">View owner sign-up</Link></p>
          <p>Staff should get their username from the shop owner.</p>
        </div>
      )}
    </AuthShell>
  );
}

function SignInForm() {
  const login = useLogin();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const busy = login.isPending;

  return (
    <form
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]"
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || !username.trim() || !password) return;
        login.mutate({ username, password });
      }}
    >
      <Field label="Username">
        <input aria-label="Username" className={inputClass} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
      </Field>
      <Field label="Password">
        <input
          aria-label="Password"
          className={inputClass}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <ErrorText error={login.error} />
      <Button type="submit" size="lg" className="mt-1 w-full" disabled={busy || !username.trim() || !password}>
        {busy ? (
          <>
            <Spinner /> Signing in
          </>
        ) : (
          <>
            Sign in <ArrowRight className="size-4" />
          </>
        )}
      </Button>
    </form>
  );
}
