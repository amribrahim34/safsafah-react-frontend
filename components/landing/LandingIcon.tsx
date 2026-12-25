import React from 'react';
import {
  Ban, Bandage, Calendar, CalendarCheck, CalendarDays, CircleDot, Clock, Droplet, Droplets, Feather, Flame,
  FlaskConical, Heart, HeartPulse, Layers, Leaf, Scale, ScanFace, ShieldCheck, ShowerHead, Smile, Snowflake,
  Sparkles, Sprout, Stethoscope, Sun, Timer, TriangleAlert, Waves, Wind,
} from 'lucide-react';

/** Named so data files (server side) can choose an icon and pass it to client sections. */
const ICONS = {
  allergy: TriangleAlert, barrier: ShieldCheck, breakout: CircleDot, calm: Snowflake, calendar: Calendar,
  calendarCheck: CalendarCheck, calendarDays: CalendarDays, clock: Clock, comfort: Heart, damaged: Bandage,
  doctor: Stethoscope, drop: Droplet, drops: Droplets, face: ScanFace, feather: Feather, flare: Flame,
  foam: Waves, fragranceFree: Ban, glow: Sparkles, leaf: Leaf, pregnancy: HeartPulse, balance: Scale,
  layers: Layers, lab: FlaskConical, rinse: ShowerHead, smile: Smile, sprout: Sprout, sun: Sun,
  timer: Timer, air: Wind,
} as const;

export type LandingIconName = keyof typeof ICONS;

/** Decorative: the words beside it carry the meaning. */
export function LandingIcon({ name, className }: { name: LandingIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
