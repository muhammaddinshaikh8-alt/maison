"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { Spinner } from "@/components/ui/Primitives";

export default function NewsletterForm({ tone = "dark" }) {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Could not subscribe.");
      setDone(true);
      setEmail("");
      notify(data.message || "Welcome to the list");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) return <p className={tone === "dark" ? "text-ivory" : "text-charcoal"}>Thank you — you’re on the list.</p>;

  const dark = tone === "dark";
  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-md">
      <div className={`flex items-center border-b ${dark ? "border-ivory/40 focus-within:border-ivory" : "border-espresso/40 focus-within:border-espresso"} transition-colors`}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={`h-12 w-full bg-transparent outline-none ${dark ? "text-ivory placeholder:text-ivory/50" : "placeholder:text-taupe"}`}
        />
        <button type="submit" disabled={loading} aria-label="Subscribe" className="p-2 disabled:opacity-50">
          {loading ? <Spinner /> : <ArrowRight size={20} strokeWidth={1.4} />}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-champagne" role="alert">{error}</p>}
    </form>
  );
}
