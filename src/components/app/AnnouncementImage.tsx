import { useState } from "react";
import { Sprout } from "lucide-react";

export function AnnouncementImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState("");

  if (!src || failedSrc === src) {
    return (
      <div className={`announcement-image-placeholder ${className}`} role="img" aria-label={alt}>
        <Sprout size={38} />
      </div>
    );
  }

  return (
    <img
      className={`announcement-image ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}
