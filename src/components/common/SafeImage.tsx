import React, { useState } from 'react';
import { Eye } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={`w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400 p-4 ${className}`}>
        <Eye className="w-6 h-6 mb-1.5 text-slate-300" />
        <span className="text-[11px] font-medium text-slate-500 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
