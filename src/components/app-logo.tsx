'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';

type AppLogoProps = {
  className?: string;
  /** Path to logo image (e.g. "/logo.svg" for public/logo.svg). */
  src?: string;
  /** Or pass your logo SVG as children. */
  children?: React.ReactNode;
};

/**
 * Company logo for the sidebar. Use src for a file in public/ (e.g. src="/logo.svg")
 * or pass custom SVG as children.
 */
export function AppLogo({ className, src, children }: AppLogoProps) {
  if (src) {
    return (
      <div
        className={cn(
          'relative h-full min-h-10 w-28 shrink-0 sm:w-32',
          className
        )}
      >
        <Image
          src={src}
          alt=""
          fill
          className="object-contain object-left"
          sizes="8rem"
          aria-hidden
        />
      </div>
    );
  }

  if (children) {
    return (
      <div className={cn('flex shrink-0 items-center justify-center', className)}>
        {children}
      </div>
    );
  }

  // Placeholder when no logo is provided
  return (
    <div
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground text-sm font-semibold',
        className
      )}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden
      >
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.18l6.9 3.45v6.74L12 18.82l-6.9-3.45V7.63L12 4.18z" />
      </svg>
    </div>
  );
}
