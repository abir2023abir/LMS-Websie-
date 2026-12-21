import Image from 'next/image';
import {
  Briefcase,
  Coffee,
  Droplets,
  Flower2,
  Home,
  Palette,
  Scale,
  Scissors,
  Shirt,
  ShoppingCart,
  Stethoscope,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';

export const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  'creative-agencies': Palette,
  'law-firms': Scale,
  salons: Scissors,
  'real-estate': Home,
  healthcare: Stethoscope,
  restaurants: UtensilsCrossed,
  'dry-cleaners': Shirt,
  spas: Flower2,
  plumbers: Droplets,
  ecommerce: ShoppingCart,
  'coffee-shops': Coffee,
  'other-industries': Briefcase,
};

/**
 * The picture slot of the client's layout. Shows the photo when one is set; otherwise an icon panel stands in.
 * The note says what the photo shows and is read out by screen readers.
 */
export default function PicturePanel({ slug, note, image, sizes = '(min-width: 768px) 33vw, 50vw', priority = false, className = '' }: { slug: string; note: string; image?: string; sizes?: string; priority?: boolean; className?: string }) {
  const Icon = INDUSTRY_ICONS[slug] || Briefcase;
  if (image) {
    return (
      <div className={`relative overflow-hidden bg-[#111827] ${className}`}>
        <Image src={image} alt={note} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div role="img" aria-label={note} className={`relative flex items-center justify-center overflow-hidden bg-[#111827] ${className}`}>
      <span aria-hidden="true" className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#FACC15]/20 sm:h-56 sm:w-56" />
      <span aria-hidden="true" className="absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-white/10 sm:h-64 sm:w-64" />
      <span aria-hidden="true" className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FACC15] text-[#111827] shadow-xl sm:h-24 sm:w-24 sm:rounded-3xl">
        <Icon className="h-6 w-6 sm:h-12 sm:w-12" />
      </span>
    </div>
  );
}
