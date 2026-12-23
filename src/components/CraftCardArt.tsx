import { ASSETS } from '../assets';
import { REGIONS } from '../regions';
import { CraftVillageId, RegionId } from '../types';

interface CraftCardArtProps {
  craftId: CraftVillageId;
  regionId?: RegionId;
  compact?: boolean;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  actionLabel?: string;
}

export function CraftCardArt({
  craftId,
  regionId = 'bac',
  compact = false,
  selected = false,
  disabled = false,
  onClick,
  actionLabel,
}: CraftCardArtProps) {
  const craft = REGIONS[regionId].crafts[craftId];
  const imgUrl = ASSETS[craft.cropStyle.imageKey];

  const interactive = Boolean(onClick) && !disabled;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      className={`group relative text-left overflow-hidden rounded-lg border transition-all duration-200 ${
        compact ? 'w-[104px] h-[64px]' : 'w-full h-[112px]'
      } ${
        selected
          ? 'border-[#DFB659] ring-2 ring-[#DFB659]/75 shadow-lg -translate-y-0.5'
          : 'border-[#DFB659]/35 shadow-sm'
      } ${
        interactive
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md hover:border-[#DFB659]'
          : 'cursor-default'
      } ${disabled ? 'opacity-65' : ''}`}
    >
      <img
        src={imgUrl}
        alt={craft.productName}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        style={{ objectPosition: craft.cropStyle.objectPosition }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(13,24,39,0.14) 0%, rgba(13,24,39,0.52) 55%, rgba(10,19,32,0.90) 100%)',
        }}
      />
      <div
        className="absolute top-0 left-0 right-0 h-[3px]"
        style={{ backgroundColor: craft.color }}
      />
      <div className={`relative z-10 h-full flex flex-col justify-end ${compact ? 'p-1.5' : 'p-2.5'}`}>
        <div
          className={`text-[#F4EFE4] font-semibold leading-tight truncate ${
            compact ? 'text-[10px]' : 'text-[13px]'
          }`}
        >
          {craft.productName}
        </div>
        {!compact && (
          <div className="text-[#CBD5E2] text-[11px] leading-snug truncate mt-0.5">
            {craft.name}
          </div>
        )}
        {actionLabel && !compact && (
          <div className="mt-1.5 text-[11px] font-medium text-[#F3DC99]">
            {actionLabel}
          </div>
        )}
      </div>
    </button>
  );
}
