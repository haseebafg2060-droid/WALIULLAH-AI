import {useEffect, useState} from 'react';
import {WaliullahLogo} from './WaliullahLogo';

interface SplashScreenProps {
  brandName: string;
  tagline: string;
  onFinish: () => void;
}

export function SplashScreen({brandName, tagline, onFinish}: SplashScreenProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onFinish();
      return;
    }

    const fadeTimer = window.setTimeout(() => setFading(true), 480);
    const doneTimer = window.setTimeout(() => onFinish(), 720);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#080B10] px-6 text-center transition-opacity duration-200 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label={brandName}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="rounded-2xl shadow-lg shadow-emerald-950/15 dark:shadow-emerald-950/40">
          <WaliullahLogo size={64} />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {brandName}
        </h1>
        <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">
          {tagline}
        </p>
      </div>
    </div>
  );
}
