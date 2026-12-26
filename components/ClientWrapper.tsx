'use client';

import { BRAND } from '../content/brand';

import HeroSlider from './home/hero/HeroSlider';
import FloatingCart from './appchrome/FloatingCart';

interface ClientWrapperProps {
  lang?: 'en' | 'ar';
  className?: string;
  /** A seasonal banner that takes the hero slider's place. */
  hero?: React.ReactNode;
  children: React.ReactNode;
}

export default function ClientWrapper({ children, className, hero }: ClientWrapperProps) {
  return (
    <main id="home" className={`min-h-screen bg-white text-neutral-900${className ? ` ${className}` : ''}`}>
      {hero || <HeroSlider />}
      
      {/* Server-rendered content passed as children */}
      {children}
      
      <FloatingCart brand={BRAND} />
    </main>
  );
}
