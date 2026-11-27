import { BarChart3, Calculator, FileText, LineChart, UserRoundCheck, Wallet, type LucideIcon } from 'lucide-react';
import type { ServiceIcon } from '@/lib/bookkeeping-types';

const ICONS: Record<ServiceIcon, LucideIcon> = {
  chart: BarChart3,
  trend: LineChart,
  calculator: Calculator,
  person: UserRoundCheck,
  document: FileText,
  wallet: Wallet,
};

export default function ServiceIconView({ icon, image, className }: { icon: ServiceIcon; image?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (image) return <img src={image} alt="" className={`object-contain ${className || ''}`} />;
  const Icon = ICONS[icon] || BarChart3;
  return <Icon className={className} aria-hidden="true" />;
}
