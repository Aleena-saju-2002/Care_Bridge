import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFetch } from '../../hooks/useFetch';

// Shows an image file. The temporary URL is made and freed in the same effect,
// so it also works in React StrictMode (which runs effects twice in development).
function BlobImage({ blob, alt, className }: { blob: Blob; alt: string; className?: string }) {
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    if (imageRef.current) imageRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return <img ref={imageRef} alt={alt} className={className} />;
}

interface AuthImageProps {
  load: () => Promise<Blob>; // downloads the image through axios (so the login token is sent)
  cacheKey: string;
  alt: string;
  className?: string;
  fallback: ReactNode; // shown while loading or if the image cannot be loaded
}

// An image from a protected API route (a normal <img src> cannot send the login token)
export default function AuthImage({ load, cacheKey, alt, className, fallback }: AuthImageProps) {
  const image = useFetch(load, cacheKey);
  if (!image.data) return <>{fallback}</>;
  return <BlobImage blob={image.data} alt={alt} className={className} />;
}