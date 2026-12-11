import React, { useState } from 'react';

interface AvatarProps {
  src?: string | null;
  name: string;
  sizeClass?: string;
  className?: string;
}

const PALETTES = [
  'from-purple-600 to-indigo-600',
  'from-pink-600 to-rose-600',
  'from-emerald-600 to-teal-600',
  'from-cyan-600 to-blue-600',
  'from-amber-500 to-orange-600',
  'from-fuchsia-600 to-purple-600',
];

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  sizeClass = 'w-9 h-9',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  const initials = (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || '?';

  const paletteIndex =
    (name || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PALETTES.length;

  if (!src || failed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br ${PALETTES[paletteIndex]} text-white font-extrabold text-xs flex items-center justify-center flex-shrink-0 select-none ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full bg-[#181F38] object-cover flex-shrink-0 ${className}`}
    />
  );
};
