import { ASSETS } from '../assets';

interface LotusLogoProps {
  className?: string;
}

/**
 * Photorealistic macro pink lotus photo badge used on Sự Kiện tiles
 * (replaces flat vector lotus logo for an authentic cinematic look).
 */
export function LotusLogo({ className = 'w-5 h-5' }: LotusLogoProps) {
  return (
    <img
      src={ASSETS.lotusReal}
      alt="Hoa sen sự kiện"
      referrerPolicy="no-referrer"
      className={`${className} rounded-full object-cover select-none pointer-events-none`}
    />
  );
}
