import Image from "next/image";

// Renders a real image when available, otherwise a tonal editorial placeholder
// (so listings never show broken images before photography is uploaded).
export default function ProductImage({ src, alt = "", sizes = "(min-width:1024px) 25vw, 50vw", priority = false, className = "", fill = true, objectFit = "cover", ...rest }) {
  const fitClass = objectFit === "contain" ? "object-contain" : "object-cover";
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt || "Image coming soon"}
        className={`absolute inset-0 flex items-center justify-center bg-cream ${className}`}
      >
        <span className="font-serif text-2xl italic tracking-wide text-champagne">Maison</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill={fill} sizes={sizes} priority={priority} className={`${fitClass} ${className}`} {...rest} />;
}
