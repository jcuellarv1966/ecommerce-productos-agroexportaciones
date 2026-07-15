import { useState } from 'react';

export default function BuyerAvatar({ avatarUrl, name, className = 'w-10 h-10 rounded-lg text-sm' }) {
  const [errored, setErrored] = useState(false);
  const initial = (name || '?').trim().charAt(0).toUpperCase();

  if (avatarUrl && !errored) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setErrored(true)}
        className={`${className} object-cover shrink-0`}
      />
    );
  }

  return (
    <div className={`${className} bg-primary-100 text-primary flex items-center justify-center font-display font-bold shrink-0`}>
      {initial}
    </div>
  );
}
