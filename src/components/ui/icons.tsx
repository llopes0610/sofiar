import {
  AirVent,
  BadgeCheck,
  Building2,
  CalendarClock,
  Droplets,
  Handshake,
  Headset,
  House,
  LayoutGrid,
  Settings2,
  ShieldCheck,
  Snowflake,
  SprayCan,
  ThermometerSun,
  Timer,
  Volume2,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { ServiceIcon } from '@/config/services';

export const serviceIcons: Record<ServiceIcon, LucideIcon> = {
  install: AirVent,
  preventive: ShieldCheck,
  corrective: Wrench,
  cleaning: SprayCan,
  climate: Snowflake,
  support: Headset,
};

export const signIcons: Record<string, LucideIcon> = {
  thermo: ThermometerSun,
  smell: Wind,
  noise: Volume2,
  leak: Droplets,
  energy: Zap,
  calendar: CalendarClock,
};

export const differentialIcons: Record<string, LucideIcon> = {
  quality: BadgeCheck,
  personal: Handshake,
  agility: Timer,
  support: Settings2,
  spaces: LayoutGrid,
  buildings: Building2,
};

export { House };
