"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, BadgeCheck } from "lucide-react";
import { useStore } from "./StoreProvider";
import { Stars, Spinner } from "@/components/ui/Primitives";
import { formatDate } from "@/lib/utils";

export default function Reviews({ product, reviews }) {
  const { user, notify } = useStore();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product._id, rating, title, comment }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      notify(data.message);
      setRating(0);
      setTitle("");
      setComment("");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="reviews" className="container-luxe scroll-mt-28 pt-24">
      <div className="mb-10 flex flex-col items-center text-center">
        <p className="eyebrow mb-4">Reviews</p>
        <h2 className="text-4xl md:text-5xl">What our clients say</h2>
        {product.ratingCount > 0 && (
          <div className="mt-5 flex items-center gap-3">
            <Stars value={product.ratingAvg} size={18} />
            <span className="text-taupe">{product.ratingAvg.toFixed(1)} from {product.ratingCount} {product.ratingCount === 1 ? "review" : "reviews"}</span>
          </div>
        )}
      </div>

      <div className="mx-auto grid max-w-5xl gap-14 lg:grid-cols-[1.3fr_1fr]">
        <div>
          {reviews.length === 0 ? (
            <p className="border border-beige p-10 text-center text-taupe">No reviews yet — be the first to share your thoughts.</p>
          ) : (
            <ul className="divide-y divide-beige">
              {reviews.map((r) => (
                <li key={r._id} className="py-7 first:pt-0">
                  <div className="flex items-center justify-between gap-4">
                    <Stars value={r.rating} />
                    <span className="text-xs text-taupe">{formatDate(r.createdAt)}</span>
                  </div>
                  {r.title && <p className="mt-3 font-serif text-xl">{r.title}</p>}
                  <p className="mt-2 whitespace-pre-line text-charcoal/85">{r.comment}</p>
                  <p className="mt-3 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-taupe">
                    {r.userName}
                    {r.verifiedPurchase && <span className="inline-flex items-center gap-1 text-success normal-case tracking-normal"><BadgeCheck size={14} /> Verified purchase</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="h-fit border border-beige p-7">
          <h3 className="text-2xl">Write a review</h3>
          {!user ? (
            <p className="mt-4 text-taupe">
              Please <Link href={`/login?next=/product/${product.slug}`} className="link-underline text-charcoal">sign in</Link> to share your experience.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-5 space-y-4">
              <div>
                <p className="label">Rating</p>
                <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} className="p-0.5">
                      <Star size={26} strokeWidth={1.4} className={n <= (hover || rating) ? "fill-champagne text-champagne" : "text-beige"} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="rv-title" className="label">Title (optional)</label>
                <input id="rv-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="input" />
              </div>
              <div>
                <label htmlFor="rv-body" className="label">Your review</label>
                <textarea id="rv-body" rows={5} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} required className="input" />
              </div>
              {error && <p className="field-error" role="alert">{error}</p>}
              <button className="btn btn-primary w-full" disabled={busy || !rating}>{busy ? <Spinner /> : "Submit review"}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
