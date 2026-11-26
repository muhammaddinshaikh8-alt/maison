"use client";

export default function GlobalError({ error, reset }) {
  return (
    <div className="container-luxe py-32 text-center">
      <p className="eyebrow mb-4">Something went wrong</p>
      <h1 className="text-5xl">We couldn’t load this page</h1>
      <p className="mx-auto mt-5 max-w-md text-taupe">{process.env.NODE_ENV !== "production" ? error?.message : "Please try again in a moment."}</p>
      <button onClick={reset} className="btn btn-primary mt-10">Try again</button>
    </div>
  );
}
