"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PasswordInput } from "@/components/auth/password-input";
import { Logo } from "@/components/logo";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, getErrorMessage } from "@/lib/api";
import { toSlug } from "@/lib/slug";
import { cn } from "@/lib/utils";

const TABS = [
  { mode: "login", label: "Log in" },
  { mode: "signup", label: "Create account" },
];

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setError("");
    setLoading(true);
    try {
      await api.post(`/auth/${mode}`, values);
      router.push("/work");
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl sm:p-9">
      <Logo />
      <h1 className="mt-7 text-3xl font-semibold tracking-tight">
        {isSignup ? "Start your team" : "Back to the loom"}
      </h1>

      <nav className="mt-5 flex gap-6 border-b">
        {TABS.map((tab) => (
          <Link
            key={tab.mode}
            href={`/${tab.mode}`}
            aria-current={tab.mode === mode ? "page" : undefined}
            className={cn(
              "-mb-px border-b-3 border-transparent py-2.5 font-medium text-muted-foreground hover:text-foreground",
              tab.mode === mode && "border-primary text-foreground"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <form method="post" onSubmit={handleSubmit} className="mt-6 space-y-5">
        {isSignup ? (
          <>
            <Field
              label="Your name"
              htmlFor="name"
              hint={name && `Your username will be like @${toSlug(name) || "user"}`}
            >
              <Input
                id="name"
                name="name"
                className="h-12"
                autoComplete="name"
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                name="email"
                type="email"
                className="h-12"
                autoComplete="email"
                required
              />
            </Field>
          </>
        ) : (
          <Field label="Email or username" htmlFor="login">
            <Input
              id="login"
              name="login"
              className="h-12"
              autoComplete="username"
              autoCapitalize="none"
              required
            />
          </Field>
        )}
        <Field
          label="Password"
          htmlFor="password"
          hint={isSignup && "At least 8 characters"}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={isSignup ? 8 : undefined}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading} className="h-12 w-full text-base">
          {loading ? "One moment..." : isSignup ? "Create account" : "Log in"}
        </Button>
      </form>
    </div>
  );
}
