'use client';

import Image, { ImageProps } from 'next/image';
import { useEffect, useState } from 'react';

const DEFAULT_FALLBACK = '/cover.png';

/**
 * next/image wrapper that swaps to a local placeholder when the source fails
 * to load. Used for Payload-uploaded media (/media/...), whose files may be
 * missing locally so the UI shows a placeholder instead of a broken image.
 */
const ImageWithFallback = ({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK,
  ...props
}: ImageProps & { fallbackSrc?: string }) => {
  const [errored, setErrored] = useState(false);

  // Reset when the source changes (e.g. list item re-rendered with a new url).
  useEffect(() => setErrored(false), [src]);

  return (
    <Image
      {...props}
      src={errored ? fallbackSrc : src}
      alt={alt}
      onError={() => setErrored(true)}
    />
  );
};

export default ImageWithFallback;
