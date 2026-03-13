import { Package } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useBlobStorage } from "../hooks/useBlobStorage";

interface ProductImageProps {
  imageId?: string;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function ProductImage({
  imageId,
  alt,
  className = "",
  size = "md",
}: ProductImageProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const { getBlobUrl } = useBlobStorage();

  const fetchUrl = useCallback(
    (id: string) => {
      let cancelled = false;
      getBlobUrl(id)
        .then((u) => {
          if (!cancelled) setUrl(u);
        })
        .catch(() => {
          if (!cancelled) setError(true);
        });
      return () => {
        cancelled = true;
      };
    },
    [getBlobUrl],
  );

  useEffect(() => {
    if (!imageId) return;
    return fetchUrl(imageId);
  }, [imageId, fetchUrl]);

  const iconSizes = { sm: "h-8 w-8", md: "h-12 w-12", lg: "h-16 w-16" };

  if (!imageId || error || !url) {
    return (
      <div className={`flex items-center justify-center bg-muted ${className}`}>
        <Package className={`${iconSizes[size]} text-muted-foreground/40`} />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      className={`object-cover ${className}`}
      onError={() => setError(true)}
    />
  );
}
