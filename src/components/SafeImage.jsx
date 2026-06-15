import { useState, useEffect, useRef } from 'react';
import { PLACEHOLDER_IMAGE, PLACEHOLDER_NEWS } from '../utils/image';

export default function SafeImage({
  src,
  fallback,
  fallbacks = [],
  alt = '',
  variant = 'product',
  className = '',
  ...rest
}) {
  const placeholder = variant === 'news' ? PLACEHOLDER_NEWS : PLACEHOLDER_IMAGE;
  const allFallbacks = [fallback, ...fallbacks].filter(Boolean);

  const [currentSrc, setCurrentSrc] = useState(src);
  const [usedFallbacks, setUsedFallbacks] = useState(() => new Set());
  const srcRef = useRef(src);

  useEffect(() => {
    if (srcRef.current !== src) {
      srcRef.current = src;
      setCurrentSrc(src);
      setUsedFallbacks(new Set());
    }
  }, [src]);

  const handleError = () => {
    const next = allFallbacks.find(f => !usedFallbacks.has(f));
    if (next) {
      setUsedFallbacks(prev => new Set(prev).add(next));
      setCurrentSrc(next);
    } else {
      setCurrentSrc(placeholder);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      onError={handleError}
      loading={rest.loading ?? 'lazy'}
      decoding="async"
      className={className}
      {...rest}
    />
  );
}
