import { useId } from 'react';

interface ChibiPawn3DProps {
  characterId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  active?: boolean;
  walking?: boolean;
  className?: string;
}

export interface ChibiLook {
  robeTop: string;
  robeBottom: string;
  sash: string;
  hair: string;
  hat: 'non_la' | 'khan_dong' | 'hair_bun' | 'beret' | 'headband' | 'straw_hat' | 'ribbon' | 'cap';
  hatColor: string;
  baseRim: string;
  glowColor: string;
  skin: string;
  prop:
    | 'vase'
    | 'silk'
    | 'non_la_prop'
    | 'scroll_brush'
    | 'bronze_urn'
    | 'bamboo_basket'
    | 'lantern'
    | 'mallet_chisel'
    | 'gem_ring'
    | 'tea_set'
    | 'lacquer_box'
    | 'woven_mat'
    | 'embroidery_hoop'
    | 'cake_tray'
    | 'festival_drum';
}

export function getChibiLook(characterId: string): ChibiLook {
  return CHIBI_LOOKS[characterId] || CHIBI_LOOKS.tho_gom;
}

// High-saturation jewel-tone palette so every 3D artisan pops brightly off the painted map
export const CHIBI_ACCENT_MAP: Record<string, string> = {
  tho_gom: '#2AA3FF',
  nghe_nhan_lua: '#FF4174',
  tho_non: '#00E096',
  hoa_si_tranh: '#FFD43B',
  tho_duc_dong: '#FF922B',
  tho_may_tre: '#A9E34B',
  tho_den_long: '#FF4E3D',
  tho_moc: '#B16CFF',
  tho_kim_hoan: '#FFE047',
  tho_tra: '#2EE6A6',
  tho_son_mai: '#FF5C8D',
  tho_det_chieu: '#F59F00',
  tho_theu: '#DA77F2',
  tho_banh: '#69DB7C',
  tho_trong: '#FF6B4A',
};

const CHIBI_LOOKS: Record<string, ChibiLook> = {
  tho_gom: {
    robeTop: '#2AA3FF',
    robeBottom: '#0A4B9C',
    sash: '#FFF3B0',
    hair: '#1A1F2E',
    hat: 'headband',
    hatColor: '#FFE066',
    baseRim: '#38B6FF',
    glowColor: '#66D0FF',
    skin: '#FFE0C7',
    prop: 'vase',
  },
  nghe_nhan_lua: {
    robeTop: '#FF4174',
    robeBottom: '#A60E3C',
    sash: '#FFF0A8',
    hair: '#1F1420',
    hat: 'hair_bun',
    hatColor: '#FFD43B',
    baseRim: '#FF6B98',
    glowColor: '#FF99B8',
    skin: '#FFE4D0',
    prop: 'silk',
  },
  tho_non: {
    robeTop: '#00D68F',
    robeBottom: '#007554',
    sash: '#FFF6CC',
    hair: '#1F1B22',
    hat: 'non_la',
    hatColor: '#FFF0B8',
    baseRim: '#3DF5B8',
    glowColor: '#7EFFD2',
    skin: '#FFE2CA',
    prop: 'non_la_prop',
  },
  hoa_si_tranh: {
    robeTop: '#FFD43B',
    robeBottom: '#B87200',
    sash: '#FF3B30',
    hair: '#1C1D2A',
    hat: 'beret',
    hatColor: '#253852',
    baseRim: '#FFE066',
    glowColor: '#FFF099',
    skin: '#FFDEC4',
    prop: 'scroll_brush',
  },
  tho_duc_dong: {
    robeTop: '#FF922B',
    robeBottom: '#A63D00',
    sash: '#FFF3A8',
    hair: '#1A151A',
    hat: 'khan_dong',
    hatColor: '#D9480F',
    baseRim: '#FFA94D',
    glowColor: '#FFC985',
    skin: '#FCD5B5',
    prop: 'bronze_urn',
  },
  tho_may_tre: {
    robeTop: '#A9E34B',
    robeBottom: '#4B8200',
    sash: '#FFF5B8',
    hair: '#1B1C19',
    hat: 'straw_hat',
    hatColor: '#FFE07A',
    baseRim: '#C0EB75',
    glowColor: '#D8F5A2',
    skin: '#FFE0C2',
    prop: 'bamboo_basket',
  },
  tho_den_long: {
    robeTop: '#FF4E3D',
    robeBottom: '#9E1111',
    sash: '#FFF099',
    hair: '#1E1520',
    hat: 'ribbon',
    hatColor: '#FFD43B',
    baseRim: '#FF7D6B',
    glowColor: '#FFB0A3',
    skin: '#FFE4CE',
    prop: 'lantern',
  },
  tho_moc: {
    robeTop: '#B16CFF',
    robeBottom: '#5B1BB8',
    sash: '#FFE89A',
    hair: '#191426',
    hat: 'cap',
    hatColor: '#3A1C71',
    baseRim: '#C996FF',
    glowColor: '#E1C4FF',
    skin: '#FFE0C6',
    prop: 'mallet_chisel',
  },
  tho_kim_hoan: {
    robeTop: '#FFE047',
    robeBottom: '#9E6200',
    sash: '#FFFDF0',
    hair: '#1F1812',
    hat: 'khan_dong',
    hatColor: '#8C5800',
    baseRim: '#FFE866',
    glowColor: '#FFF399',
    skin: '#FFE3CC',
    prop: 'gem_ring',
  },
  tho_tra: {
    robeTop: '#2EE6A6',
    robeBottom: '#0A6E54',
    sash: '#FFF3C4',
    hair: '#12211C',
    hat: 'non_la',
    hatColor: '#E8F7DC',
    baseRim: '#48F5BA',
    glowColor: '#94FFD9',
    skin: '#FFE2C8',
    prop: 'tea_set',
  },
  tho_son_mai: {
    robeTop: '#FF5C8D',
    robeBottom: '#780E34',
    sash: '#FFE066',
    hair: '#221118',
    hat: 'hair_bun',
    hatColor: '#FFE066',
    baseRim: '#FF7FA6',
    glowColor: '#FFB3CA',
    skin: '#FFE4D0',
    prop: 'lacquer_box',
  },
  tho_det_chieu: {
    robeTop: '#F59F00',
    robeBottom: '#8C4400',
    sash: '#FFF8D6',
    hair: '#1D1814',
    hat: 'straw_hat',
    hatColor: '#FFD966',
    baseRim: '#FFC04D',
    glowColor: '#FFDB8F',
    skin: '#FDDBBC',
    prop: 'woven_mat',
  },
  tho_theu: {
    robeTop: '#DA77F2',
    robeBottom: '#70208C',
    sash: '#FFF5B8',
    hair: '#201424',
    hat: 'ribbon',
    hatColor: '#FF85C0',
    baseRim: '#E599F7',
    glowColor: '#F2C2FC',
    skin: '#FFE5D2',
    prop: 'embroidery_hoop',
  },
  tho_banh: {
    robeTop: '#69DB7C',
    robeBottom: '#1F7A36',
    sash: '#FFF3B0',
    hair: '#162018',
    hat: 'headband',
    hatColor: '#FF6B6B',
    baseRim: '#8CE99A',
    glowColor: '#B8F5C2',
    skin: '#FFE2C8',
    prop: 'cake_tray',
  },
  tho_trong: {
    robeTop: '#FF6B4A',
    robeBottom: '#8F1900',
    sash: '#FFE066',
    hair: '#211412',
    hat: 'cap',
    hatColor: '#9E1A1A',
    baseRim: '#FF8F70',
    glowColor: '#FFBCA8',
    skin: '#FCE0C4',
    prop: 'festival_drum',
  },
};

const SCALE_MAP = {
  xs: 'w-9 h-11',
  sm: 'w-12 h-14',
  md: 'w-14 h-16',
  lg: 'w-20 h-24',
  xl: 'w-24 h-28',
};

/**
 * High-contrast, jewel-tone bling 3D-shaded Chibi Vietnamese craft artisan figurines
 * with crisp white silhouette edges, glowing pedestals, and animated sparkle gleams.
 */
export function ChibiPawn3D({
  characterId,
  size = 'md',
  active = false,
  walking = false,
  className = '',
}: ChibiPawn3DProps) {
  const uid = useId().replace(/:/g, '');
  const look = CHIBI_LOOKS[characterId] || CHIBI_LOOKS.tho_gom;
  const gradId = `cp_${uid}`;

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none ${SCALE_MAP[size]} ${
        walking ? 'chibi-hop' : active ? 'chibi-idle' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 96 102"
        className="w-full h-full overflow-visible"
        style={{
          filter: active
            ? `drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 11px ${look.glowColor}) drop-shadow(0 6px 10px rgba(0,0,0,0.62))`
            : `drop-shadow(0 0 1.4px rgba(255,255,255,0.92)) drop-shadow(0 0 6px ${look.baseRim}AA) drop-shadow(0 4px 7px rgba(0,0,0,0.55))`,
        }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${gradId}_skin`} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFF7EE" />
            <stop offset="65%" stopColor={look.skin} />
            <stop offset="100%" stopColor="#E6AE84" />
          </radialGradient>
          <linearGradient id={`${gradId}_robe`} x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <stop offset="18%" stopColor={look.robeTop} />
            <stop offset="100%" stopColor={look.robeBottom} />
          </linearGradient>
          <linearGradient id={`${gradId}_hat`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor={look.hatColor} />
            <stop offset="100%" stopColor="#CFA042" />
          </linearGradient>
          <radialGradient id={`${gradId}_base`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor={look.glowColor} />
            <stop offset="82%" stopColor={look.baseRim} />
            <stop offset="100%" stopColor="#142336" />
          </radialGradient>
          <radialGradient id={`${gradId}_vase`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#DCEEFF" />
            <stop offset="100%" stopColor="#5C94D4" />
          </radialGradient>
          <radialGradient id={`${gradId}_bronze`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFF7C2" />
            <stop offset="55%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#7A3E00" />
          </radialGradient>
        </defs>

        {/* Ground glowing aura ring */}
        <ellipse
          cx="46"
          cy="94"
          rx={active ? 30 : 25}
          ry={active ? 8.5 : 7}
          fill={look.glowColor}
          opacity={active ? 0.55 : 0.34}
        />

        {/* 3D Bling Pedestal Disk */}
        <path
          d="M22 88 C22 95, 70 95, 70 88 L70 92 C70 99, 22 99, 22 92 Z"
          fill="#0B1626"
        />
        <ellipse
          cx="46"
          cy="88"
          rx="24"
          ry="6.6"
          fill={`url(#${gradId}_base)`}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />

        {/* Chibi Tunic / Body */}
        <path
          d="M31 58 C31 50, 61 50, 61 58 L67 83 C67 88.5, 25 88.5, 25 83 Z"
          fill={`url(#${gradId}_robe)`}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        {/* Collar & Sash */}
        <path
          d="M37 54 Q46 61 55 54"
          fill="none"
          stroke={look.sash}
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M31 71 Q46 75.5 61 71"
          fill="none"
          stroke={look.sash}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        {/* Glossy specular sheen */}
        <path
          d="M36 60 Q34 70 35 79"
          fill="none"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        {/* Back hair volume */}
        <ellipse cx="46" cy="40" rx="21" ry="19" fill={look.hair} stroke="#FFFFFF" strokeWidth="1.2" />

        {/* Glossy 3D Chibi Head */}
        <circle
          cx="46"
          cy="39"
          r="17.8"
          fill={`url(#${gradId}_skin)`}
          stroke="#FFFFFF"
          strokeWidth="1.1"
        />

        {/* Hair bangs */}
        <path
          d="M28.5 37 C30 23, 62 23, 63.5 37 C57 31, 50 30, 45 33 C40 30, 34 32, 28.5 37 Z"
          fill={look.hair}
        />

        {/* Sparkling Eyes & bright smile */}
        <circle cx="39.5" cy="41" r="2.9" fill="#182032" />
        <circle cx="38.5" cy="39.9" r="1.25" fill="#FFFFFF" />
        <circle cx="52.5" cy="41" r="2.9" fill="#182032" />
        <circle cx="51.5" cy="39.9" r="1.25" fill="#FFFFFF" />
        <ellipse cx="34.2" cy="45.2" rx="3.4" ry="1.9" fill="#FF7A9A" opacity="0.72" />
        <ellipse cx="57.8" cy="45.2" rx="3.4" ry="1.9" fill="#FF7A9A" opacity="0.72" />
        <path
          d="M42.5 46.2 Q46 49.5 49.5 46.2"
          fill="none"
          stroke="#8C3330"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Headgear per artisan */}
        {look.hat === 'non_la' && (
          <g>
            <path
              d="M14 29 L46 7 L78 29 Q46 36 14 29 Z"
              fill={`url(#${gradId}_hat)`}
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            <path d="M25 25 Q46 30 67 25" fill="none" stroke="#BA8D2C" strokeWidth="1.1" />
            <path d="M34 19 Q46 22 58 19" fill="none" stroke="#BA8D2C" strokeWidth="1.1" />
          </g>
        )}
        {look.hat === 'straw_hat' && (
          <g>
            <ellipse cx="46" cy="27" rx="26.5" ry="6.8" fill={look.hatColor} stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M30 26 C30 14, 62 14, 62 26 Z" fill="#FFF2A8" stroke="#9A7835" strokeWidth="1" />
            <path d="M31 23 Q46 26 61 23" fill="none" stroke="#397D00" strokeWidth="2.8" />
          </g>
        )}
        {look.hat === 'beret' && (
          <g>
            <ellipse
              cx="47"
              cy="22"
              rx="19"
              ry="7.8"
              fill={look.hatColor}
              stroke="#FFE066"
              strokeWidth="1.4"
              transform="rotate(-8 47 22)"
            />
            <circle cx="49" cy="14" r="2.6" fill="#FFE066" stroke="#FFFFFF" strokeWidth="0.7" />
          </g>
        )}
        {look.hat === 'khan_dong' && (
          <g>
            <path d="M25 29 C25 15, 67 15, 67 29 Q46 33 25 29 Z" fill={look.hatColor} stroke="#FFF0A8" strokeWidth="1.3" />
            <path d="M27 24 Q46 28 65 24" fill="none" stroke="#FFE066" strokeWidth="1.9" />
            <path d="M30 20 Q46 24 62 20" fill="none" stroke="#FFF8D6" strokeWidth="1.4" />
          </g>
        )}
        {look.hat === 'hair_bun' && (
          <g>
            <circle cx="46" cy="17" r="7.8" fill={look.hair} stroke="#FFFFFF" strokeWidth="1" />
            <path d="M34 16 L60 19" stroke="#FFE066" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="61" cy="19" r="3" fill="#FF4174" stroke="#FFFFFF" strokeWidth="0.9" />
          </g>
        )}
        {look.hat === 'headband' && (
          <g>
            <path d="M28 28 Q46 22 64 28" fill="none" stroke={look.hatColor} strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="62" cy="27" r="3" fill="#2AA3FF" stroke="#FFFFFF" strokeWidth="1" />
          </g>
        )}
        {look.hat === 'ribbon' && (
          <g>
            <path d="M27 29 C32 20, 60 20, 65 29" fill="none" stroke={look.hatColor} strokeWidth="3.8" />
            <circle cx="33" cy="23" r="3.4" fill="#FF2D20" stroke="#FFF8D6" strokeWidth="1" />
            <circle cx="59" cy="23" r="3.4" fill="#FF2D20" stroke="#FFF8D6" strokeWidth="1" />
          </g>
        )}
        {look.hat === 'cap' && (
          <g>
            <path d="M26 28 C26 14, 66 14, 66 28 Z" fill={look.hatColor} stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M23 27 Q46 31 70 27" fill="none" stroke="#FFE066" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {/* Hands */}
        <circle cx="66" cy="70" r="4.8" fill={`url(#${gradId}_skin)`} stroke="#FFFFFF" strokeWidth="0.9" />
        <circle cx="26" cy="70" r="4.6" fill={`url(#${gradId}_skin)`} stroke="#FFFFFF" strokeWidth="0.9" />

        {/* Signature craft props */}
        {look.prop === 'vase' && (
          <g transform="translate(65, 49)">
            <ellipse cx="9" cy="18" rx="9.5" ry="11.5" fill={`url(#${gradId}_vase)`} stroke="#0B4696" strokeWidth="1.4" />
            <rect x="5" y="1" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#0B4696" strokeWidth="1.2" />
            <ellipse cx="9" cy="1.5" rx="5.8" ry="2.2" fill="#FFFFFF" stroke="#0B4696" strokeWidth="1" />
            <path d="M3 16 Q9 22 15 16" fill="none" stroke="#1E78FF" strokeWidth="2.1" />
            <circle cx="9" cy="13" r="2.5" fill="#1E78FF" />
          </g>
        )}
        {look.prop === 'silk' && (
          <g>
            <path
              d="M66 64 C78 57, 87 68, 76 78 C69 85, 81 90, 89 86"
              fill="none"
              stroke="#FF2E63"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M66 64 C78 57, 87 68, 76 78 C69 85, 81 90, 89 86"
              fill="none"
              stroke="#FFF3A8"
              strokeWidth="1.9"
              strokeDasharray="4 4"
            />
            <ellipse cx="22" cy="69" rx="7.2" ry="3.4" fill="#FF922B" stroke="#FFFFFF" strokeWidth="0.9" transform="rotate(-20 22 69)" />
          </g>
        )}
        {look.prop === 'non_la_prop' && (
          <g transform="translate(64, 57)">
            <path d="M0 16 L13 1 L26 16 Q13 21 0 16 Z" fill="#FFF8DC" stroke="#00A870" strokeWidth="1.3" />
            <path d="M5 13 Q13 16 21 13" fill="none" stroke="#00A870" strokeWidth="1" />
          </g>
        )}
        {look.prop === 'scroll_brush' && (
          <g>
            <g transform="translate(64, 50)">
              <rect x="0" y="3" width="18" height="23" rx="2" fill="#FFF9DC" stroke="#9A5C00" strokeWidth="1.4" />
              <rect x="-2" y="1" width="22" height="3.8" rx="1.5" fill="#B84A00" />
              <rect x="-2" y="25" width="22" height="3.8" rx="1.5" fill="#B84A00" />
              <circle cx="9" cy="12" r="4.5" fill="#FF3B30" />
              <path d="M4 20 Q9 15 14 20" fill="#00C875" />
            </g>
            <g transform="translate(14, 48) rotate(-22)">
              <rect x="3" y="4" width="3.8" height="24" rx="1.5" fill="#B86B14" stroke="#FFFFFF" strokeWidth="0.7" />
              <path d="M1 5 L8.5 5 L4.7 -3 Z" fill="#1C2838" />
            </g>
          </g>
        )}
        {look.prop === 'bronze_urn' && (
          <g>
            <g transform="translate(64, 55)">
              <line x1="6" y1="20" x2="4" y2="27" stroke="#A64E00" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="16" y1="20" x2="18" y2="27" stroke="#A64E00" strokeWidth="2.6" strokeLinecap="round" />
              <ellipse cx="11" cy="14" rx="10" ry="7.8" fill={`url(#${gradId}_bronze)`} stroke="#FFFFFF" strokeWidth="1" />
              <rect x="3" y="5" width="16" height="4.2" rx="2" fill="#FFD43B" stroke="#7A3E00" strokeWidth="0.9" />
              <circle cx="11" cy="3" r="2.4" fill="#FFF7B0" stroke="#7A3E00" strokeWidth="0.8" />
            </g>
            <g transform="translate(12, 54) rotate(-28)">
              <rect x="4" y="6" width="3.2" height="20" rx="1" fill="#8C4B12" />
              <rect x="0" y="2" width="11" height="6.2" rx="1.5" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="0.8" />
            </g>
          </g>
        )}
        {look.prop === 'bamboo_basket' && (
          <g transform="translate(63, 56)">
            <path d="M2 10 Q12 -3 22 10" fill="none" stroke="#FFF0A8" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M1 10 L23 10 L19 24 L5 24 Z" fill="#FFE066" stroke="#397D00" strokeWidth="1.4" />
            <line x1="3" y1="15" x2="21" y2="15" stroke="#5C9400" strokeWidth="1.1" />
            <line x1="4" y1="20" x2="20" y2="20" stroke="#5C9400" strokeWidth="1.1" />
          </g>
        )}
        {look.prop === 'lantern' && (
          <g>
            <line x1="66" y1="70" x2="77" y2="48" stroke="#FFE066" strokeWidth="2.2" strokeLinecap="round" />
            <g transform="translate(69, 49)">
              <circle cx="8.5" cy="11" r="13" fill="#FFD43B" opacity="0.48" />
              <ellipse cx="8.5" cy="11" rx="9" ry="10.5" fill="#FF2D20" stroke="#FFF6B8" strokeWidth="1.4" />
              <path d="M8.5 1 Q3 11 8.5 21" fill="none" stroke="#FFE066" strokeWidth="1" />
              <path d="M8.5 1 Q14 11 8.5 21" fill="none" stroke="#FFE066" strokeWidth="1" />
              <rect x="5" y="0" width="7" height="2.4" rx="1" fill="#FFD43B" />
              <rect x="5" y="19.5" width="7" height="2.4" rx="1" fill="#FFD43B" />
              <line x1="8.5" y1="22" x2="8.5" y2="29" stroke="#FFE066" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>
        )}
        {look.prop === 'mallet_chisel' && (
          <g>
            <g transform="translate(66, 51) rotate(16)">
              <rect x="4" y="6" width="3.8" height="22" rx="1.2" fill="#FFE082" stroke="#4B2F12" strokeWidth="0.8" />
              <rect x="0" y="1" width="12.5" height="8.5" rx="2" fill="#FFA94D" stroke="#FFFFFF" strokeWidth="1.1" />
            </g>
            <g transform="translate(14, 52) rotate(-25)">
              <rect x="3" y="8" width="4.2" height="16" rx="1" fill="#FFE082" />
              <path d="M3 8 L7 8 L6 1 L4 1 Z" fill="#FFFFFF" stroke="#5B1BB8" strokeWidth="0.9" />
            </g>
          </g>
        )}
        {look.prop === 'gem_ring' && (
          <g transform="translate(64, 52)">
            <circle cx="11" cy="17" r="8.5" fill="none" stroke="#FFE047" strokeWidth="4" />
            <circle cx="11" cy="17" r="8.5" fill="none" stroke="#FFF9C4" strokeWidth="1.2" />
            <polygon points="11,1 18,8 11,14 4,8" fill="#00E5FF" stroke="#FFFFFF" strokeWidth="1.1" />
          </g>
        )}
        {look.prop === 'tea_set' && (
          <g transform="translate(62, 54)">
            <ellipse cx="12" cy="16" rx="9.5" ry="7.5" fill="#2EE6A6" stroke="#FFFFFF" strokeWidth="1.2" />
            <path d="M21 15 Q27 11 23 20" fill="none" stroke="#0A6E54" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M3 16 Q-2 10 3 9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="12" cy="9" rx="5.5" ry="2.2" fill="#FFE066" stroke="#0A6E54" strokeWidth="0.9" />
            <path d="M9 5 Q11 2 10 0" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.85" />
          </g>
        )}
        {look.prop === 'lacquer_box' && (
          <g transform="translate(63, 55)">
            <rect x="0" y="6" width="21" height="16" rx="3" fill="#8C1030" stroke="#FFE066" strokeWidth="1.6" />
            <rect x="0" y="3" width="21" height="6" rx="2" fill="#C21844" stroke="#FFF6C4" strokeWidth="1.2" />
            <circle cx="10.5" cy="14" r="3.2" fill="#FFE066" />
            <circle cx="5" cy="16" r="1.4" fill="#FFFFFF" />
            <circle cx="16" cy="12" r="1.4" fill="#FFFFFF" />
          </g>
        )}
        {look.prop === 'woven_mat' && (
          <g transform="translate(64, 48) rotate(12)">
            <rect x="2" y="2" width="12" height="28" rx="4" fill="#FFE066" stroke="#B84A00" strokeWidth="1.3" />
            <line x1="2" y1="9" x2="14" y2="9" stroke="#D92B2B" strokeWidth="2.5" />
            <line x1="2" y1="16" x2="14" y2="16" stroke="#0A8754" strokeWidth="2.5" />
            <line x1="2" y1="23" x2="14" y2="23" stroke="#D92B2B" strokeWidth="2.5" />
          </g>
        )}
        {look.prop === 'embroidery_hoop' && (
          <g transform="translate(62, 51)">
            <circle cx="12" cy="13" r="11" fill="#FFF8EE" stroke="#A65E18" strokeWidth="3.2" />
            <path d="M12 6 Q17 13 12 19 Q7 13 12 6 Z" fill="#FF4174" />
            <path d="M6 15 Q12 10 18 15" fill="none" stroke="#00A870" strokeWidth="1.8" />
          </g>
        )}
        {look.prop === 'cake_tray' && (
          <g transform="translate(62, 55)">
            <ellipse cx="12" cy="18" rx="12" ry="5" fill="#FFE066" stroke="#9A5C00" strokeWidth="1.1" />
            <rect x="3" y="6" width="18" height="13" rx="2.5" fill="#2B8A3E" stroke="#FFF9DB" strokeWidth="1.2" />
            <line x1="3" y1="12.5" x2="21" y2="12.5" stroke="#FFE066" strokeWidth="1.8" />
            <line x1="12" y1="6" x2="12" y2="19" stroke="#FFE066" strokeWidth="1.8" />
          </g>
        )}
        {look.prop === 'festival_drum' && (
          <g>
            <g transform="translate(62, 54)">
              <ellipse cx="12" cy="12" rx="11" ry="10.5" fill="#B81D1D" stroke="#FFE066" strokeWidth="1.5" />
              <ellipse cx="12" cy="12" rx="8" ry="7.6" fill="#FFF6DC" stroke="#8C4B12" strokeWidth="1.2" />
              <circle cx="12" cy="12" r="2.8" fill="#D92B2B" />
            </g>
            <g transform="translate(13, 52) rotate(-25)">
              <rect x="3" y="5" width="3" height="20" rx="1" fill="#FFE082" />
              <circle cx="4.5" cy="4" r="3.6" fill="#FF3B30" stroke="#FFF6C4" strokeWidth="0.9" />
            </g>
          </g>
        )}

        {/* Twinkling BLING 4-point star sparkles! */}
        <g className="bling-twinkle" transform="translate(18, 22)">
          <path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#FFFFFF" />
        </g>
        <g className="bling-twinkle-delay" transform="translate(80, 26)">
          <path d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4 Z" fill="#FFF3A8" />
        </g>
        {active && (
          <g className="bling-twinkle" transform="translate(76, 84)">
            <path d="M0 -5.5 L1.5 -1.5 L5.5 0 L1.5 1.5 L0 5.5 L-1.5 1.5 L-5.5 0 L-1.5 -1.5 Z" fill="#FFFFFF" />
          </g>
        )}
      </svg>
    </div>
  );
}
