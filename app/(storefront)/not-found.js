import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-luxe py-32 text-center">
      <p className="eyebrow mb-4">404</p>
      <h1 className="text-6xl">Page not found</h1>
      <p className="mx-auto mt-5 max-w-md text-taupe">The page you are looking for may have moved or no longer exists.</p>
      <Link href="/shop" className="btn btn-primary mt-10">Continue shopping</Link>
    </div>
  );
}
