import { getCharacterById } from '../gameData';
import { ChibiPawn3D } from './ChibiPawn3D';

interface AvatarPortraitProps {
  characterId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  ring?: boolean;
}

const CONTAINER_MAP = {
  xs: 'w-8 h-8',
  sm: 'w-10 h-10',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-full aspect-square',
};

const PAWN_SIZE_MAP = {
  xs: 'xs',
  sm: 'xs',
  md: 'sm',
  lg: 'md',
  xl: 'xl',
} as const;

/**
 * Displays the player's refined 3D chibi traveler inside a clean deep-navy medallion.
 */
export function AvatarPortrait({
  characterId,
  size = 'md',
  className = '',
  ring = true,
}: AvatarPortraitProps) {
  const char = getCharacterById(characterId);
  return (
    <div
      className={`${CONTAINER_MAP[size]} rounded-full shrink-0 flex items-center justify-center relative overflow-hidden bg-gradient-to-b from-[#233B59] to-[#101C2C] ${
        ring ? 'ring-1 ring-[#DFB659]/65' : ''
      } ${className}`}
      style={
        ring
          ? {
              boxShadow: `0 3px 10px rgba(0,0,0,0.40), inset 0 1px 2px rgba(255,255,255,0.12)`,
            }
          : undefined
      }
      aria-label={char.name}
      role="img"
    >
      <div className="translate-y-0.5 scale-[0.9]">
        <ChibiPawn3D characterId={characterId} size={PAWN_SIZE_MAP[size]} />
      </div>
    </div>
  );
}

interface PortraitCardImageProps {
  characterId: string;
  className?: string;
}

export function PortraitCardImage({ characterId, className = '' }: PortraitCardImageProps) {
  const char = getCharacterById(characterId);
  return (
    <div
      className={`relative w-full aspect-square flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#264161] via-[#182B42] to-[#0E1928] ${className}`}
      aria-label={char.name}
      role="img"
    >
      <div
        className="w-24 h-24 rounded-full blur-2xl opacity-35 absolute top-3"
        style={{ backgroundColor: char.accentColor }}
      />
      <ChibiPawn3D
        characterId={characterId}
        size="lg"
        className="relative z-10 transition-transform duration-200 group-hover:scale-110"
      />
    </div>
  );
}
