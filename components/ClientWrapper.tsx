'use client';

import { BRAND } from '../content/brand';

import HeroSlider from './home/hero/HeroSlider';
import FloatingCart from './appchrome/FloatingCart';

interface ClientWrapperProps {
  lang?: 'en' | 'ar';
  className?: string;
  /** Shown above the hero slider. */
  top?: React.ReactNode;
  children: React.ReactNode;
}

export default function ClientWrapper({ children, className, top }: ClientWrapperProps) {
  return (
    <main id="home" className={`min-h-screen bg-white text-neutral-900${className ? ` ${className}` : ''}`}>
      {top}
      <HeroSlider />
      
      {/* Server-rendered content passed as children */}
      {children}
      
      <FloatingCart brand={BRAND} />
    </main>
  );
}
