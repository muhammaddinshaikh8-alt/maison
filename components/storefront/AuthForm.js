"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Spinner } from "@/components/ui/Primitives";

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password must include a letter")
  .regex(/\d/, "Password must include a number");
const email = z.string().trim().email("Enter a valid email address");

const MODES = {
  login: {
    title: "Welcome back",
    cta: "Sign in",
    endpoint: "/api/auth/login",
    schema: z.object({ email, password: z.string().min(1, "Enter your password") }),
  },
  register: {
    title: "Create your account",
    cta: "Create account",
    endpoint: "/api/auth/register",
    schema: z
      .object({ name: z.string().trim().min(2, "Enter your name"), email, password, confirm: z.string() })
      .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" }),
  },
  forgot: {
    title: "Reset your password",
    cta: "Send reset link",
    endpoint: "/api/auth/forgot-password",
    schema: z.object({ email }),
  },
  reset: {
    title: "Choose a new password",
    cta: "Update password",
    endpoint: "/api/auth/reset-password",
    schema: z
      .object({ password, confirm: z.string() })
      .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" }),
  },
};

// Only same-site relative paths are allowed as post-login redirects (prevents open redirects).
function safeNext(next) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;
}

export default function AuthForm({ mode, next, token }) {
  const router = useRouter();
  const cfg = MODES[mode];
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(cfg.schema) });

  async function onSubmit(values) {
    setServerError("");
    setMessage("");
    try {
      const body = { ...values };
      delete body.confirm;
      if (mode === "reset") body.token = token;
      const res = await fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!data.success) {
        setServerError(data.error || "Something went wrong.");
        return;
      }
      if (mode === "login" || mode === "register") {
        const dest = safeNext(next) || (data.user?.role === "admin" ? "/admin" : "/account");
        router.push(dest);
        router.refresh();
      } else {
        setMessage(data.message);
      }
    } catch {
      setServerError("Network error. Please try again.");
    }
  }

  const Field = ({ name, label, type = "text", autoComplete }) => (
    <div>
      <label htmlFor={`a-${name}`} className="label">{label}</label>
      <input id={`a-${name}`} type={type} autoComplete={autoComplete} className="input" aria-invalid={!!errors[name]} {...register(name)} />
      {errors[name] && <p className="field-error" role="alert">{errors[name].message}</p>}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="mb-8 text-center text-5xl">{cfg.title}</h1>

      {message ? (
        <div className="border border-beige bg-cream p-6 text-center">
          <p>{message}</p>
          {mode === "reset" && <Link href="/login" className="btn btn-primary mt-6">Sign in</Link>}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {mode === "register" && <Field name="name" label="Full name" autoComplete="name" />}
          {mode !== "reset" && <Field name="email" label="Email" type="email" autoComplete="email" />}
          {(mode === "login" || mode === "register" || mode === "reset") && (
            <Field name="password" label={mode === "reset" ? "New password" : "Password"} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} />
          )}
          {(mode === "register" || mode === "reset") && <Field name="confirm" label="Confirm password" type="password" autoComplete="new-password" />}
          {mode === "register" && <p className="text-xs text-taupe">At least 8 characters, including a letter and a number.</p>}

          {serverError && <p className="border border-danger/30 bg-danger/5 p-3 text-sm text-danger" role="alert">{serverError}</p>}

          <button className="btn btn-primary w-full" disabled={isSubmitting || (mode === "reset" && !token)}>
            {isSubmitting ? <Spinner /> : cfg.cta}
          </button>
          {mode === "reset" && !token && <p className="field-error text-center">This reset link is incomplete. Please request a new one.</p>}
        </form>
      )}

      <div className="mt-8 space-y-2 text-center text-sm text-taupe">
        {mode === "login" && (
          <>
            <p><Link href="/forgot-password" className="link-underline">Forgot your password?</Link></p>
            <p>New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link-underline text-charcoal">Create an account</Link></p>
          </>
        )}
        {mode === "register" && <p>Already have an account? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link-underline text-charcoal">Sign in</Link></p>}
        {(mode === "forgot" || mode === "reset") && <p><Link href="/login" className="link-underline">Back to sign in</Link></p>}
      </div>
    </div>
  );
}
