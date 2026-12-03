import { FullHero } from '@/components/FullHero';

// Minden aloldal ugyanazt a teljes képernyős herót használja, mint a főoldal.
export function PageHero({
  id = 'nyito',
  eyebrow,
  title,
  lead,
  image = '/assets/images/hero-gabi-main.jpg',
  position = 'center center',
  align = 'left'
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  image?: string;
  position?: string;
  align?: 'left' | 'right';
}) {
  return <FullHero id={id} eyebrow={eyebrow} title={title} lead={lead} image={image} position={position} align={align} />;
}
