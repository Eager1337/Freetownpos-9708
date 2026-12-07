import type { ReactNode } from "react";
import { Link } from "wouter";
import { ThemeToggleCompact } from "./theme-toggle";

export default function AuthShell({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex items-center justify-between p-5">
        <Link to="/" className="text-sm font-bold underline underline-offset-4">← About FreetownPOS</Link>
        <ThemeToggleCompact />
      </div>
      <main className="fp-reveal flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-[380px]">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 grid size-11 place-items-center rounded-xl bg-accent text-base font-bold text-accent-foreground">F</div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">FreetownPOS</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
